// Deploys dist/ to the web server's cross-section folder without breaking
// pages that are already open:
//   1. Copy every file except index.html, deleting nothing, so the new build's
//      assets are in place before anything points at them.
//   2. Copy index.html, which switches new page loads to the new build.
//   3. Delete files that belong to neither this build nor the previous one.
//      Open pages from the previous build can still load their lazy chunks.
// Copies with robocopy on Windows and rsync on macOS (mounting the share first
// if needed). Run `npm run build` first. Pass --dry-run to list the changes
// without making them.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const isDryRun = process.argv.includes('--dry-run');

const WINDOWS_TARGET = '\\\\web02.kittelson.com\\web\\cross-section';
const MAC_SHARE_URL = 'smb://web02.kittelson.com/web';
const MAC_SHARE_MOUNT = '/Volumes/web';
const MAC_TARGET = path.join(MAC_SHARE_MOUNT, 'cross-section');
const ENTRY_FILE = 'index.html';
// Lists the files of the last deploy, so the next one keeps them.
const MANIFEST_FILE = '.deploy-manifest.json';

function fail(message) {
  console.error(`deploy: ${message}`);
  process.exit(1);
}

function run(command, args) {
  console.log(`deploy: ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) {
    fail(`could not run ${command}: ${result.error.message}`);
  }
  return result.status ?? 1;
}

function runRobocopy(args) {
  const status = run('robocopy', isDryRun ? [...args, '/l'] : args);
  // robocopy exit codes 0-7 mean success; 8 and above mean a copy failed.
  if (status >= 8) fail(`robocopy failed with exit code ${status}`);
}

function runRsync(args) {
  const status = run('rsync', isDryRun ? [...args, '--dry-run'] : args);
  if (status !== 0) fail(`rsync failed with exit code ${status}`);
}

function copyFromWindows(target) {
  runRobocopy([distDir, target, '/e', '/xf', ENTRY_FILE, '/mt', '/z']);
  runRobocopy([distDir, target, ENTRY_FILE, '/z']);
}

// Mounts the share through Finder's connect dialog, which asks for network
// credentials or reads them from the keychain.
function mountMacShare() {
  if (fs.existsSync(MAC_TARGET)) return;
  console.log(`deploy: mounting ${MAC_SHARE_URL}`);
  run('osascript', ['-e', `mount volume "${MAC_SHARE_URL}"`]);
  if (!fs.existsSync(MAC_TARGET)) {
    fail(
      `${MAC_TARGET} not found. Check you are on the office network or VPN, ` +
        `then mount the share and run deploy again:\n` +
        `  osascript -e 'mount volume "${MAC_SHARE_URL}"'\n` +
        `or in Finder: Go > Connect to Server (Cmd+K) > ${MAC_SHARE_URL}`,
    );
  }
}

function copyFromMac(target) {
  // The trailing slash copies dist's contents, not the dist folder itself.
  runRsync(['-av', `--exclude=/${ENTRY_FILE}`, `${distDir}/`, `${target}/`]);
  runRsync(['-av', path.join(distDir, ENTRY_FILE), `${target}/`]);
}

/** Paths of every file under `dir`, relative to it, with `/` separators. */
function listFiles(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path
        .relative(dir, path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join('/'),
    );
}

function readManifest(target) {
  const manifestPath = path.join(target, MANIFEST_FILE);
  if (!fs.existsSync(manifestPath)) return [];
  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

function removeEmptyDirs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const child = path.join(dir, entry.name);
    removeEmptyDirs(child);
    if (fs.readdirSync(child).length === 0) fs.rmdirSync(child);
  }
}

function pruneOldFiles(target) {
  const currentFiles = listFiles(distDir);
  const keep = new Set([
    ...currentFiles,
    ...readManifest(target),
    MANIFEST_FILE,
  ]);
  const stale = listFiles(target).filter((file) => !keep.has(file));
  for (const file of stale) {
    console.log(`deploy: ${isDryRun ? 'would delete' : 'deleting'} ${file}`);
    if (!isDryRun) fs.rmSync(path.join(target, file));
  }
  if (isDryRun) return;
  removeEmptyDirs(target);
  fs.writeFileSync(
    path.join(target, MANIFEST_FILE),
    `${JSON.stringify(currentFiles, null, 2)}\n`,
  );
}

if (!fs.existsSync(path.join(distDir, ENTRY_FILE))) {
  fail(`dist/${ENTRY_FILE} not found. Run \`npm run build\` first.`);
}

let target;
if (process.platform === 'win32') {
  target = WINDOWS_TARGET;
  copyFromWindows(target);
} else if (process.platform === 'darwin') {
  mountMacShare();
  target = MAC_TARGET;
  copyFromMac(target);
} else {
  fail(
    `unsupported platform ${process.platform}; deploy from Windows or macOS.`,
  );
}
pruneOldFiles(target);

console.log(isDryRun ? 'deploy: dry run done' : 'deploy: done');
