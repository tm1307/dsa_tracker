function buildApiPatternsApp({ validTokens = {}, webhookSecret = '' } = {}) {
  const app = createApp();

  app.get('/me', (req, res) => {
    const auth = String(req.headers.authorization || '');
    if (!auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'unauthorized' });
    }
    const token = auth.slice(7).trim();
    const user = validTokens[token];
    if (!user) {
      return res.status(401).json({ error: 'unauthorized' });
    }
    return res.status(200).json({ user });
  });

  app.post('/webhooks', (req, res) => {
    const sig = req.headers['x-webhook-signature'];
    if (!webhookSecret || sig !== webhookSecret) {
      return res.status(401).json({ error: 'invalid_signature' });
    }
    return res.status(202).json({ received: true, event: req.body?.event });
  });

  app.get('/events', (req, res) => {
    res.set('content-type', 'text/event-stream');
    return res.status(200).send('data: {"status":"connected"}\n\n');
  });

  return app;
}

module.exports = { buildApiPatternsApp };
