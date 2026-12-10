function buildServer() {
  const app = createApp();
  app.get('/health', (_req, res) => {
    res.status(501).json({ ok: false });
  });
  return app;
}

module.exports = { buildServer };
