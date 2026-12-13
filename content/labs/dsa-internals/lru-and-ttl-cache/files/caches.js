function createLRUCache(capacity) {
  // TODO: implement get, put, size
  return { get: () => -1, put: () => {}, size: () => 0 };
}

function createTTLCache(nowFn = () => Date.now()) {
  // TODO: implement set, get, prune
  return { set: () => {}, get: () => undefined, prune: () => 0 };
}

function createLFUCache(capacity) {
  // TODO: implement O(1) frequency-bucketed get, put
  return { get: () => -1, put: () => {} };
}

module.exports = { createLRUCache, createTTLCache, createLFUCache };
