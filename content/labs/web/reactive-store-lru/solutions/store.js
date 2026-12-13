function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState() {
      return state;
    },
    setState(nextOrUpdater) {
      state = typeof nextOrUpdater === 'function' ? nextOrUpdater(state) : nextOrUpdater;
      for (const listener of listeners) {
        listener(state);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

function createMemoSelector(computeFn) {
  let hasValue = false;
  let lastArgs = [];
  let lastResult;

  return (...args) => {
    const same =
      hasValue && args.length === lastArgs.length && args.every((arg, i) => arg === lastArgs[i]);
    if (same) return lastResult;
    lastArgs = args;
    lastResult = computeFn(...args);
    hasValue = true;
    return lastResult;
  };
}

function createResponseLRU(capacity) {
  const cap = Math.max(1, capacity || 1);
  const map = new Map();

  return {
    get(key) {
      if (!map.has(key)) return undefined;
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    },
    set(key, value) {
      if (map.has(key)) map.delete(key);
      map.set(key, value);
      if (map.size > cap) {
        const oldest = map.keys().next().value;
        map.delete(oldest);
      }
    },
  };
}

module.exports = { createStore, createMemoSelector, createResponseLRU };
