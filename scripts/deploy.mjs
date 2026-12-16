// Mirrors dist/ to the web server's cross-section folder. Picks the copy tool
// for the machine: robocopy on Windows, rsync on macOS (mounting the share
// first if needed). Run `npm run build` first. Pass --dry-run to list the
// changes without copying.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distDir = path.join(root, 'dist');
const isDryRun = process.argv.includes('--dry-run');

const WINDOWS_TARGET = '\\\\web02.kittelson.com\\web\\cross-section\\';
const MAC_SHARE_URL = 'smb://web02.kittelson.com/web';
const MAC_SHARE_MOUNT = '/Volumes/web';
const MAC_TARGET = path.join(MAC_SHARE_MOUNT, 'cross-section');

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

function deployFromWindows() {
  const args = [distDir, WINDOWS_TARGET, '/mir', '/mt', '/z'];
  if (isDryRun) args.push('/l');
  const status = run('robocopy', args);
  // robocopy exit codes 0-7 mean success; 8 and above mean a copy failed.
  if (status >= 8) fail(`robocopy failed with exit code ${status}`);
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

function deployFromMac() {
  mountMacShare();
  const args = ['-av', '--delete'];
  if (isDryRun) args.push('--dry-run');
  // The trailing slash copies dist's contents, not the dist folder itself.
  args.push(`${distDir}/`, `${MAC_TARGET}/`);
  const status = run('rsync', args);
  if (status !== 0) fail(`rsync failed with exit code ${status}`);
}

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  fail('dist/index.html not found. Run `npm run build` first.');
}

if (process.platform === 'win32') {
  deployFromWindows();
} else if (process.platform === 'darwin') {
  deployFromMac();
} else {
  fail(
    `unsupported platform ${process.platform}; deploy from Windows or macOS.`,
  );
}

console.log(isDryRun ? 'deploy: dry run done' : 'deploy: done');
