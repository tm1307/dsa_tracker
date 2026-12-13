function createHookRuntime() {
  const hooks = [];
  let cursor = 0;

  function useState(init) {
    const idx = cursor;
    cursor += 1;
    if (!(idx in hooks)) {
      hooks[idx] = typeof init === 'function' ? init() : init;
    }
    const setState = (nextOrUpdater) => {
      hooks[idx] =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(hooks[idx]) : nextOrUpdater;
    };
    return [hooks[idx], setState];
  }

  function render(component) {
    cursor = 0;
    return component();
  }

  return { useState, render };
}

function createReducerStore(reducer, initialState) {
  let state = initialState;
  return {
    getState() {
      return state;
    },
    dispatch(action) {
      state = reducer(state, action);
      return state;
    },
  };
}

function diffProps(prevProps = {}, nextProps = {}) {
  const set = {};
  const remove = [];

  for (const key of Object.keys(prevProps)) {
    if (!Object.prototype.hasOwnProperty.call(nextProps, key)) {
      remove.push(key);
    }
  }
  for (const key of Object.keys(nextProps)) {
    if (prevProps[key] !== nextProps[key]) {
      set[key] = nextProps[key];
    }
  }
  return { set, remove };
}

module.exports = { createHookRuntime, createReducerStore, diffProps };
