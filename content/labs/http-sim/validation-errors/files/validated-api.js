function createValidatedApi() {
  const app = createApp();
  app.post('/tasks', (req, res) => {
    res.status(201).json(req.body);
  });
  return app;
}

module.exports = { createValidatedApi };
