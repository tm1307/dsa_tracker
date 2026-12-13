function computeErrorRate(total, errors) {
  if (!total || total <= 0) return 0;
  return errors / total;
}

function evaluateBurnRate(total, errors, targetAvailability = 0.999) {
  const errorRate = computeErrorRate(total, errors);
  const errorBudget = Math.max(1e-9, 1 - targetAvailability);
  const burnRate = errorRate / errorBudget;
  let severity = 'ok';
  if (burnRate >= 6) severity = 'critical';
  else if (burnRate >= 2) severity = 'warning';
  return { burnRate, severity };
}

function routeAlert(severity, routes = {}) {
  if (!severity || severity === 'ok' || !routes) return [];
  return Array.isArray(routes[severity]) ? routes[severity] : [];
}

module.exports = { computeErrorRate, evaluateBurnRate, routeAlert };
