/**
 * Check if a value is a non-null plain object.
 * @param {unknown} v
 * @returns {v is Record<string, unknown>}
 */
export function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Validate an exported JSON backup payload.
 * @param {unknown} payload
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateExportPayload(payload) {
  const errors = [];
  if (!isPlainObject(payload)) {
    return { ok: false, errors: ['Backup must be a JSON object'] };
  }
  if (payload.version !== 1) {
    errors.push('Unsupported backup version (expected 1)');
  }
  if (!Array.isArray(payload.activityLog)) {
    errors.push('activityLog must be an array');
  } else {
    for (let i = 0; i < payload.activityLog.length; i++) {
      const ev = payload.activityLog[i];
      if (
        !isPlainObject(ev) ||
        typeof ev.id !== 'string' ||
        typeof ev.ts !== 'number' ||
        !Number.isFinite(ev.ts) ||
        typeof ev.kind !== 'string' ||
        typeof ev.refId !== 'string'
      ) {
        errors.push(`Invalid activityLog entry at index ${i}`);
        break;
      }
    }
  }
  for (const key of ['problemNotes', 'problemTags', 'planner', 'labProgress', 'notesDrawer']) {
    if (payload[key] !== undefined && !isPlainObject(payload[key])) {
      errors.push(`${key} must be an object`);
    }
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Validate a lab.json manifest structure.
 * @param {unknown} lab
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateLabManifest(lab) {
  const errors = [];
  if (!isPlainObject(lab)) {
    return { ok: false, errors: ['lab.json must be an object'] };
  }
  for (const strField of ['id', 'track', 'title', 'level', 'scenario']) {
    if (typeof lab[strField] !== 'string' || !lab[strField].trim()) {
      errors.push(`Missing or invalid string field "${strField}"`);
    }
  }
  if (typeof lab.estMinutes !== 'number' || lab.estMinutes <= 0) {
    errors.push('estMinutes must be a positive number');
  }
  for (const arrField of ['prerequisites', 'outcomes', 'sources', 'checkpoint', 'files', 'tasks']) {
    if (!Array.isArray(lab[arrField])) {
      errors.push(`"${arrField}" must be an array`);
    }
  }
  if (Array.isArray(lab.files) && lab.files.length === 0) {
    errors.push('Lab must include at least one starter file');
  }
  if (Array.isArray(lab.files)) {
    for (const f of lab.files) {
      if (
        !isPlainObject(f) ||
        typeof f.name !== 'string' ||
        typeof f.language !== 'string' ||
        typeof f.starterPath !== 'string'
      ) {
        errors.push('Each file must define name, language, and starterPath');
        break;
      }
    }
  }
  if (Array.isArray(lab.checkpoint)) {
    for (const q of lab.checkpoint) {
      if (
        !isPlainObject(q) ||
        typeof q.q !== 'string' ||
        !Array.isArray(q.options) ||
        q.options.length < 2 ||
        typeof q.answerIndex !== 'number' ||
        q.answerIndex < 0 ||
        q.answerIndex >= q.options.length ||
        typeof q.explain !== 'string'
      ) {
        errors.push(
          'Each checkpoint item must define q, options[], valid answerIndex, and explain'
        );
        break;
      }
    }
  }
  if (Array.isArray(lab.tasks)) {
    if (lab.tasks.length === 0) errors.push('Lab must include at least one task');
    for (const t of lab.tasks) {
      if (
        !isPlainObject(t) ||
        typeof t.id !== 'string' ||
        typeof t.title !== 'string' ||
        typeof t.type !== 'string' ||
        typeof t.language !== 'string' ||
        typeof t.difficulty !== 'string' ||
        typeof t.xp !== 'number' ||
        typeof t.brief !== 'string' ||
        !Array.isArray(t.hints) ||
        t.hints.length !== 3 ||
        t.hints.some((h) => typeof h !== 'string' || !h.trim()) ||
        typeof t.checker !== 'string' ||
        typeof t.solutionPath !== 'string' ||
        typeof t.explanation !== 'string'
      ) {
        errors.push(
          `Invalid task shape in "${lab.id || 'unknown'}": requires id, title, type, language, difficulty, xp, brief, hints[3], checker, solutionPath, explanation`
        );
        break;
      }
    }
  }
  return { ok: errors.length === 0, errors };
}
