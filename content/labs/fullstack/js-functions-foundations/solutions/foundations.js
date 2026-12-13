function sumAll(...nums) {
  return nums.reduce((acc, n) => {
    if (typeof n === 'number' && !Number.isNaN(n)) return acc + n;
    return acc;
  }, 0);
}

function partitionBy(items, predicate) {
  const pass = [];
  const fail = [];
  for (const item of items || []) {
    if (predicate(item)) pass.push(item);
    else fail.push(item);
  }
  return [pass, fail];
}

function safeJsonParse(raw, fallback = null) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

module.exports = { sumAll, partitionBy, safeJsonParse };
