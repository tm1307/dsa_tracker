import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Validate content/labs/index.json and registered labs.
 * In P0 the tracks list is empty; P4+ expands this to validate lab.json and run checks.
 * @param {string} [contentDir]
 * @returns {{ ok: boolean, errors: string[], trackCount: number }}
 */
export function validateContent(contentDir = resolve(process.cwd(), 'content')) {
  const errors = [];
  const indexPath = resolve(contentDir, 'labs', 'index.json');
  if (!existsSync(indexPath)) {
    errors.push('Missing content/labs/index.json');
    return { ok: false, errors, trackCount: 0 };
  }

  let parsed;
  try {
    parsed = JSON.parse(readFileSync(indexPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in content/labs/index.json: ${err.message}`);
    return { ok: false, errors, trackCount: 0 };
  }

  if (!parsed || !Array.isArray(parsed.tracks)) {
    errors.push('content/labs/index.json must contain a "tracks" array');
    return { ok: false, errors, trackCount: 0 };
  }

  return { ok: errors.length === 0, errors, trackCount: parsed.tracks.length };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const result = validateContent();
  if (!result.ok) {
    console.error('Content validation failed:');
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
  console.log(`Content validation passed (${result.trackCount} tracks).`);
}
