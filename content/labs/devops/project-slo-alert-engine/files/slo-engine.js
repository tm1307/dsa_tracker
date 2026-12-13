function computeErrorRate(total, errors) {
  // TODO: return errors / total (or 0 when total <= 0)
  return 0;
}

function evaluateBurnRate(total, errors, targetAvailability = 0.999) {
  // TODO: return { burnRate, severity }
  return { burnRate: 0, severity: 'ok' };
}

function routeAlert(severity, routes = {}) {
  // TODO: return channel array for severity (or [] for ok/unknown)
  return [];
}

module.exports = { computeErrorRate, evaluateBurnRate, routeAlert };
