function curry(fn) {
  // TODO: return curried function using fn.length
  return fn;
}

function deepClone(val, seen = new Map()) {
  // TODO: clone nested arrays/objects safely including circular refs
  return val;
}

function flattenArray(arr, depth = 1) {
  // TODO: flatten nested arrays up to depth levels
  return arr;
}

module.exports = { curry, deepClone, flattenArray };
