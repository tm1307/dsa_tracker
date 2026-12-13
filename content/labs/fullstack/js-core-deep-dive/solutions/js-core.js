function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...next) => curried(...args, ...next);
  };
}

function deepClone(val, seen = new Map()) {
  if (val === null || typeof val !== 'object') return val;
  if (seen.has(val)) return seen.get(val);

  if (Array.isArray(val)) {
    const out = [];
    seen.set(val, out);
    for (let i = 0; i < val.length; i += 1) {
      out[i] = deepClone(val[i], seen);
    }
    return out;
  }

  const out = {};
  seen.set(val, out);
  for (const key of Object.keys(val)) {
    out[key] = deepClone(val[key], seen);
  }
  return out;
}

function flattenArray(arr, depth = 1) {
  if (depth <= 0) return arr.slice();
  const out = [];
  for (const item of arr) {
    if (Array.isArray(item)) {
      out.push(...flattenArray(item, depth - 1));
    } else {
      out.push(item);
    }
  }
  return out;
}

module.exports = { curry, deepClone, flattenArray };
