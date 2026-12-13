function promiseAll(items) {
  // TODO: resolve in input order or reject on first error
  return Promise.resolve([]);
}

function createEventEmitter() {
  // TODO: implement on, off, once, emit
  return { on: () => {}, off: () => {}, once: () => {}, emit: () => {} };
}

function pipeAsync(...fns) {
  // TODO: compose sync/async functions left-to-right
  return async (input) => input;
}

module.exports = { promiseAll, createEventEmitter, pipeAsync };
