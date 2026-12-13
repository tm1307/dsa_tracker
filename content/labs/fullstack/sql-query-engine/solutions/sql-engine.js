function innerJoin(left, right, leftKey, rightKey) {
  const index = new Map();
  for (const r of right || []) {
    const key = r[rightKey];
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(r);
  }
  const out = [];
  for (const l of left || []) {
    const matches = index.get(l[leftKey]);
    if (!matches) continue;
    for (const r of matches) {
      out.push({ ...l, ...r });
    }
  }
  return out;
}

function groupAndAggregate(rows, groupKey, valueKey) {
  const out = {};
  for (const row of rows || []) {
    const key = row[groupKey];
    if (!out[key]) out[key] = { count: 0, sum: 0, avg: 0 };
    out[key].count += 1;
    out[key].sum += Number(row[valueKey]) || 0;
  }
  for (const key of Object.keys(out)) {
    out[key].avg = out[key].sum / out[key].count;
  }
  return out;
}

function windowRowNumber(rows, partitionKey, orderKey) {
  const partitions = new Map();
  for (const row of rows || []) {
    const key = row[partitionKey];
    if (!partitions.has(key)) partitions.set(key, []);
    partitions.get(key).push(row);
  }
  const out = [];
  for (const group of partitions.values()) {
    const sorted = group.slice().sort((a, b) => b[orderKey] - a[orderKey]);
    for (let i = 0; i < sorted.length; i += 1) {
      out.push({ ...sorted[i], rowNum: i + 1 });
    }
  }
  return out;
}

module.exports = { innerJoin, groupAndAggregate, windowRowNumber };
