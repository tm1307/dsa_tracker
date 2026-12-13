function createFormState(initialValues = {}, validate = () => ({})) {
  // TODO: implement getState, handleChange, handleSubmit
  return {
    getState: () => ({ values: { ...initialValues }, errors: {}, touched: {} }),
    handleChange: () => {},
    handleSubmit: () => false,
  };
}

function createTabsState(tabIds = [], initialId = tabIds[0]) {
  // TODO: implement activeId, select, onKeyDown
  return {
    activeId: () => initialId,
    select: () => {},
    onKeyDown: () => {},
  };
}

function createActionDelegator(handlers = {}) {
  // TODO: dispatch event.action to handlers
  return () => false;
}

module.exports = { createFormState, createTabsState, createActionDelegator };
