function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const arr = Array.from(items || []);
    if (arr.length === 0) {
      resolve([]);
      return;
    }
    const results = new Array(arr.length);
    let remaining = arr.length;
    for (let i = 0; i < arr.length; i += 1) {
      Promise.resolve(arr[i]).then((val) => {
        results[i] = val;
        remaining -= 1;
        if (remaining === 0) resolve(results);
      }, reject);
    }
  });
}

function createEventEmitter() {
  const map = new Map();

  function on(event, fn) {
    if (!map.has(event)) map.set(event, new Set());
    map.get(event).add(fn);
  }

  function off(event, fn) {
    const set = map.get(event);
    if (set) set.delete(fn);
  }

  function once(event, fn) {
    const wrapper = (...args) => {
      off(event, wrapper);
      fn(...args);
    };
    on(event, wrapper);
  }

  function emit(event, ...args) {
    const set = map.get(event);
    if (!set) return;
    for (const fn of Array.from(set)) {
      fn(...args);
    }
  }

  return { on, off, once, emit };
}

function pipeAsync(...fns) {
  return async (input) => {
    let val = input;
    for (const fn of fns) {
      val = await fn(val);
    }
    return val;
  };
}

module.exports = { promiseAll, createEventEmitter, pipeAsync };
