import { join, resolve } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import '../public/catalog.js';

const root = resolve('server/dot-curricula');
const tracks = new Set(globalThis.SevenCatalog.paths.map(({ id }) => id));
const studyProfile = (profile) => ['focus', 'practice', 'check'].every((field) => typeof profile?.[field] === 'string' && profile[field].trim());
const readGuide = (file) => {
  const guide = JSON.parse(readFileSync(join(root, file), 'utf8'));
  const { title, track, summary, coaching, example } = guide;
  if (![title, summary, example].every((value) => typeof value === 'string' && value.trim())
    || !tracks.has(track) || !Array.isArray(coaching) || !coaching.length
    || !coaching.every((step) => typeof step === 'string' && step.trim())
    || ![guide.subjects, guide.sections].every((table) => table === undefined
      || (table && typeof table === 'object' && !Array.isArray(table) && Object.values(table).every(studyProfile)))) {
    throw new Error(`Invalid Dot curriculum guide: ${file}`);
  }
  return guide;
};

export const curricula = Object.fromEntries(readdirSync(root).sort()
  .filter((file) => /^[a-z][a-z0-9-]*\.json$/.test(file))
  .map((file) => [file.slice(0, -5), readGuide(file)]));

for (const track of tracks) {
  if (curricula[track]?.track !== track) throw new Error(`Missing Dot curriculum guide: ${track}`);
}
globalThis.SevenDotCurricula = curricula;

// The dashboard shares the student-facing subject breakdowns. System coaching prompts stay on the server.
const brief = Object.fromEntries(Object.entries(curricula).map(([id, guide]) => {
  const { title, track, group, levels, priority, match, summary, summaryEl, subjects, sections } = guide;
  return [id, { title, track, group, levels, priority, match, summary, summaryEl, subjects, sections }];
}));
export const curriculumScript = `globalThis.SevenDotCurricula = ${JSON.stringify(brief)};\n`;
