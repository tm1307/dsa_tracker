# Project: SLO Burn-Rate & Alert Router

Implement a lightweight SRE alerting engine:
- `computeErrorRate(total, errors)` handles zero-traffic windows safely.
- `evaluateBurnRate(total, errors, targetAvailability)` classifies `ok` / `warning` / `critical`.
- `routeAlert(severity, routes)` dispatches alerts to the configured channels.
