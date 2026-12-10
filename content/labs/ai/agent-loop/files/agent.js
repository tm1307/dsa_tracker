function parseAction(_raw) {
  return { action: 'error', message: 'Not implemented' };
}

async function runAgent(_goal, _toolsMap, _maxSteps = 4) {
  return { status: 'max_steps', answer: '', steps: 0 };
}

module.exports = { parseAction, runAgent };
