function createStore(initialState) {
  // TODO: implement getState, setState, and subscribe with unsubscribe
  return {
    getState: () => initialState,
    setState: () => {},
    subscribe: () => () => {},
  };
}

function createMemoSelector(computeFn) {
  // TODO: cache last result when args match by strict ===
  return (...args) => computeFn(...args);
}

function createResponseLRU(capacity) {
  // TODO: implement O(1) Map-based LRU cache
  return {
    get: () => undefined,
    set: () => {},
  };
}

module.exports = { createStore, createMemoSelector, createResponseLRU };
