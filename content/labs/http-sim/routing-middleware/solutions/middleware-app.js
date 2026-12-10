function createMiddlewareApp() {
  const app = createApp();

  app.use((req, res, next) => {
    res.set('x-request-id', (req.headers && req.headers['x-request-id']) || 'req-1');
    next();
  });

  app.use((req, res, next) => {
    if (req.path.startsWith('/admin') && req.headers['x-api-key'] !== 'secret-key') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    return next();
  });

  app.get('/public', (_req, res) => res.status(200).json({ ok: true }));
  app.get('/admin/stats', (_req, res) => res.status(200).json({ users: 42 }));
  app.get('/topics/:topic', (req, res) => res.status(200).json({ topic: req.params.topic }));

  return app;
}

module.exports = { createMiddlewareApp };
