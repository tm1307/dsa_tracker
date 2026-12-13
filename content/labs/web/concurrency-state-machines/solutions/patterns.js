function createDebounce(fn, waitMs) {
  let timer = null;
  return (...args) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  };
}

function createTaskQueue(concurrency) {
  const limit = Math.max(1, concurrency || 1);
  const queue = [];
  let active = 0;

  function drain() {
    while (active < limit && queue.length > 0) {
      const { taskFn, resolve, reject } = queue.shift();
      active += 1;
      Promise.resolve()
        .then(taskFn)
        .then(resolve, reject)
        .finally(() => {
          active -= 1;
          drain();
        });
    }
  }

  return {
    add(taskFn) {
      return new Promise((resolve, reject) => {
        queue.push({ taskFn, resolve, reject });
        drain();
      });
    },
  };
}

function createStateMachine(config) {
  let current = config.initial;
  const states = config.states || {};
  return {
    state() {
      return current;
    },
    send(event) {
      const next = states[current] && states[current].on && states[current].on[event];
      if (next === undefined) return false;
      current = next;
      return true;
    },
  };
}

module.exports = { createDebounce, createTaskQueue, createStateMachine };
