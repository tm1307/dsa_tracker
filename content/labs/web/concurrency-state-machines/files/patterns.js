function createDebounce(fn, waitMs) {
  // TODO: delay fn until waitMs after the last call
  return (...args) => fn(...args);
}

function createTaskQueue(concurrency) {
  // TODO: run at most `concurrency` async tasks at a time in FIFO order
  return {
    add(taskFn) {
      return Promise.resolve().then(taskFn);
    },
  };
}

function createStateMachine(config) {
  // TODO: manage explicit state transitions
  return {
    state: () => config.initial,
    send: () => false,
  };
}

module.exports = { createDebounce, createTaskQueue, createStateMachine };
