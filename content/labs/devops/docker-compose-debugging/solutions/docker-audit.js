const DOCKER_COMMANDS = {
  'shell-into-container': 'docker exec -it <id> sh',
  'follow-logs': 'docker logs -f <id>',
  'rebuild-clean': 'docker build --no-cache .',
  'compose-up': 'docker compose up -d --build',
  'compose-down': 'docker compose down',
  'prune-unused': 'docker system prune',
};

function pickDockerCommand(scenario) {
  return Object.prototype.hasOwnProperty.call(DOCKER_COMMANDS, scenario)
    ? DOCKER_COMMANDS[scenario]
    : null;
}

function auditDockerfile(text) {
  const warnings = [];
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim().toUpperCase())
    .filter(Boolean);

  const hasUser = lines.some((l) => l.startsWith('USER '));
  if (!hasUser) warnings.push('missing-user');

  const copyAllIdx = lines.findIndex((l) => l.startsWith('COPY . '));
  const npmIdx = lines.findIndex((l) => l.startsWith('RUN NPM'));
  if (copyAllIdx !== -1 && npmIdx !== -1 && copyAllIdx < npmIdx) {
    warnings.push('cache-bust');
  }

  return warnings;
}

function findPortConflicts(services = {}) {
  const owners = new Map();
  for (const [name, cfg] of Object.entries(services || {})) {
    for (const mapping of cfg?.ports || []) {
      const hostPort = String(mapping).split(':')[0].trim();
      if (!hostPort) continue;
      if (!owners.has(hostPort)) owners.set(hostPort, new Set());
      owners.get(hostPort).add(name);
    }
  }
  const conflicts = [];
  for (const [port, set] of owners.entries()) {
    if (set.size > 1) conflicts.push(port);
  }
  return conflicts.sort();
}

module.exports = { pickDockerCommand, auditDockerfile, findPortConflicts };
