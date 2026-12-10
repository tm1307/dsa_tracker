function buildServer() {
  const app = createApp();

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.get('/greet', (req, res) => {
    const name = (req.query && req.query.name) || 'world';
    res.status(200).json({ message: `Hello, ${name}` });
  });

  app.post('/notes', (req, res) => {
    const title = req.body && req.body.title;
    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }
    res.set('Location', '/notes/1').status(201).json({ id: 1, title });
  });

  return app;
}

module.exports = { buildServer };
