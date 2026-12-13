function pickDockerCommand(scenario) {
  // TODO: return exact Docker CLI command for scenario (or null)
  return null;
}

function auditDockerfile(text) {
  // TODO: return array containing 'missing-user' and/or 'cache-bust' when detected
  return [];
}

function findPortConflicts(services = {}) {
  // TODO: return sorted host ports bound by more than one service
  return [];
}

module.exports = { pickDockerCommand, auditDockerfile, findPortConflicts };
