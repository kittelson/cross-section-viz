import { createDefaultProject } from '@/project';
import {
  buildProjectFileText,
  getProjectFileName,
  parseProjectFile,
} from '@/projectFile';

describe('getProjectFileName', () => {
  it('names the file after the roadway', () => {
    expect(getProjectFileName('Main Street')).toBe(
      'main-street-cross-section.json',
    );
    expect(getProjectFileName('  Route 9 / Main St.  ')).toBe(
      'route-9-main-st-cross-section.json',
    );
  });

  it('falls back without a roadway name', () => {
    expect(getProjectFileName('')).toBe('cross-section-analysis.json');
    expect(getProjectFileName(' !! ')).toBe('cross-section-analysis.json');
  });
});

describe('parseProjectFile', () => {
  it('round-trips an exported project', () => {
    const project = createDefaultProject();
    const result = parseProjectFile(buildProjectFileText(project));
    expect(result.project).toEqual(project);
  });

  it('reports invalid JSON', () => {
    expect(parseProjectFile('{nope').errors).toEqual([
      'The file is not valid JSON.',
    ]);
  });

  it('lists every invalid field with its path', () => {
    const project = createDefaultProject();
    const text = JSON.stringify({
      ...project,
      projectDetails: { ...project.projectDetails, postedSpeedLimitMph: 1 },
      alternatives: 'none',
    });
    const { errors } = parseProjectFile(text);
    expect(errors).toHaveLength(2);
    expect(errors?.[0]).toMatch(/^projectDetails\.postedSpeedLimitMph: /);
    expect(errors?.[1]).toMatch(/^alternatives: /);
  });
});
