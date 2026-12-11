exports.buildProbesServer = function buildProbesServer(deps = {}) {
  const app = createApp();
  // TODO: track requests & draining, and implement /healthz, /readyz, /metrics, /drain
  return app;
}
