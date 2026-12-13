function createFormState(initialValues = {}, validate = () => ({})) {
  const values = { ...initialValues };
  const touched = {};
  let errors = {};

  return {
    getState() {
      return {
        values: { ...values },
        errors: { ...errors },
        touched: { ...touched },
      };
    },
    handleChange(field, value) {
      values[field] = value;
      touched[field] = true;
      errors = validate(values) || {};
    },
    handleSubmit(onValid) {
      for (const k of Object.keys(values)) touched[k] = true;
      errors = validate(values) || {};
      const valid = Object.keys(errors).length === 0;
      if (valid && typeof onValid === 'function') {
        onValid({ ...values });
      }
      return valid;
    },
  };
}

function createTabsState(tabIds = [], initialId = tabIds[0]) {
  let current = tabIds.includes(initialId) ? initialId : tabIds[0];

  function select(id) {
    if (tabIds.includes(id)) current = id;
  }

  function onKeyDown(key) {
    if (tabIds.length === 0) return;
    const idx = Math.max(0, tabIds.indexOf(current));
    if (key === 'ArrowRight') {
      current = tabIds[(idx + 1) % tabIds.length];
    } else if (key === 'ArrowLeft') {
      current = tabIds[(idx - 1 + tabIds.length) % tabIds.length];
    } else if (key === 'Home') {
      current = tabIds[0];
    } else if (key === 'End') {
      current = tabIds[tabIds.length - 1];
    }
  }

  return {
    activeId: () => current,
    select,
    onKeyDown,
  };
}

function createActionDelegator(handlers = {}) {
  return (event) => {
    if (!event || !event.action) return false;
    if (!Object.prototype.hasOwnProperty.call(handlers, event.action)) return false;
    const fn = handlers[event.action];
    if (typeof fn !== 'function') return false;
    fn(event.payload);
    return true;
  };
}

module.exports = { createFormState, createTabsState, createActionDelegator };
