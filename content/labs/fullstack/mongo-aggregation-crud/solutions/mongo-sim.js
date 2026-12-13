function matchDoc(doc, query = {}) {
  for (const [field, cond] of Object.entries(query || {})) {
    const val = doc[field];
    if (cond !== null && typeof cond === 'object' && !Array.isArray(cond)) {
      for (const [op, target] of Object.entries(cond)) {
        if (op === '$eq' && val !== target) return false;
        if (op === '$gt' && !(val > target)) return false;
        if (op === '$gte' && !(val >= target)) return false;
        if (op === '$lt' && !(val < target)) return false;
        if (op === '$in' && (!Array.isArray(target) || !target.includes(val))) return false;
      }
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

function projectDoc(doc, projection = {}) {
  const entries = Object.entries(projection || {});
  const includeMode = entries.some(([, v]) => v === 1);
  const out = {};
  if (includeMode) {
    for (const [k, v] of entries) {
      if (v === 1 && Object.prototype.hasOwnProperty.call(doc, k)) {
        out[k] = doc[k];
      }
    }
    return out;
  }
  for (const k of Object.keys(doc)) {
    if (projection[k] !== 0) {
      out[k] = doc[k];
    }
  }
  return out;
}

function runPipeline(docs, stages = []) {
  let current = (docs || []).slice();
  for (const stage of stages || []) {
    if (stage.$match) {
      current = current.filter((d) => matchDoc(d, stage.$match));
    } else if (stage.$sort) {
      const [field, dir] = Object.entries(stage.$sort)[0] || [];
      if (field) {
        current = current.slice().sort((a, b) => {
          if (a[field] === b[field]) return 0;
          return (a[field] < b[field] ? -1 : 1) * (dir < 0 ? -1 : 1);
        });
      }
    } else if (stage.$limit !== undefined) {
      current = current.slice(0, Math.max(0, stage.$limit));
    }
  }
  return current;
}

module.exports = { matchDoc, projectDoc, runPipeline };
