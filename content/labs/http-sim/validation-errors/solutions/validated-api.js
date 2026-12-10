function createValidatedApi() {
  const app = createApp();

  app.post('/tasks', (req, res) => {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON payload' });
      }
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    if (typeof body.title !== 'string' || !body.title.trim()) {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes <= 0) {
      return res.status(400).json({ error: 'minutes must be a positive number' });
    }
    return res.status(201).json({ title: body.title.trim(), minutes: body.minutes });
  });

  app.get('/boom', () => {
    const err = new Error('Unprocessable');
    err.status = 422;
    throw err;
  });

  app.use((err, _req, res, _next) => {
    res.status(err.status || 500).json({ error: err.message || 'Internal error' });
  });

  return app;
}

module.exports = { createValidatedApi };
