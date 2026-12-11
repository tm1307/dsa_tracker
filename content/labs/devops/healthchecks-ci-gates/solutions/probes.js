exports.buildProbesServer = function buildProbesServer(deps = {}) {
  const app = createApp();
  let draining = false;
  let requests = 0;

  app.use((req, res, next) => {
    requests += 1;
    next();
  });

  app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'alive' });
  });

  app.get('/readyz', (req, res) => {
    const ready = deps.dbOk !== false && !draining;
    res.status(ready ? 200 : 503).json({ ready });
  });

  app.get('/metrics', (req, res) => {
    res.status(200).json({ requests, draining });
  });

  app.post('/drain', (req, res) => {
    draining = true;
    res.status(200).json({ draining: true });
  });

  return app;
}
