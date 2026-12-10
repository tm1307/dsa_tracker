function createItemsApi() {
  const app = createApp();
  app.get('/items', (_req, res) => {
    res.status(501).json({ error: 'Not implemented' });
  });
  return app;
}

module.exports = { createItemsApi };
