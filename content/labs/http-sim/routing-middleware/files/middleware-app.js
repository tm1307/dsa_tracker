function createMiddlewareApp() {
  const app = createApp();
  app.get('/public', (_req, res) => res.status(200).json({ ok: true }));
  return app;
}

module.exports = { createMiddlewareApp };
