import { z } from 'zod';
import { PROJECT_SCHEMA, type Project } from '@/project';

const DEFAULT_FILE_NAME = 'cross-section-analysis.json';

export type ParsedProjectFile =
  | { project: Project; errors?: undefined }
  | { project?: undefined; errors: string[] };

export function getProjectFileName(roadwayName: string): string {
  const slug = roadwayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `${slug}-cross-section.json` : DEFAULT_FILE_NAME;
}

export function buildProjectFileText(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function parseProjectFile(text: string): ParsedProjectFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { errors: ['The file is not valid JSON.'] };
  }
  const result = PROJECT_SCHEMA.safeParse(data);
  if (result.success) {
    return { project: result.data };
  }
  return { errors: getIssueMessages(result.error) };
}

function getIssueMessages(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.join('.');
    return path ? `${path}: ${issue.message}` : issue.message;
  });
}
