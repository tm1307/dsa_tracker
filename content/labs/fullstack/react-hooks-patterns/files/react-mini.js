function createHookRuntime() {
  // TODO: implement cursor-indexed useState and render(component)
  return {
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    render: (component) => component(),
  };
}

function createReducerStore(reducer, initialState) {
  // TODO: implement getState and dispatch
  return {
    getState: () => initialState,
    dispatch: () => initialState,
  };
}

function diffProps(prevProps = {}, nextProps = {}) {
  // TODO: return { set, remove }
  return { set: {}, remove: [] };
}

module.exports = { createHookRuntime, createReducerStore, diffProps };
