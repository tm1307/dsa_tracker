function buildShortenerApp() {
  const app = createApp();
  const store = new Map();
  let seq = 100;

  app.post('/shorten', (req, res) => {
    const url = req.body?.url;
    if (typeof url !== 'string' || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      return res.status(400).json({ error: 'invalid_url' });
    }
    seq += 1;
    const code = 'c' + seq.toString(36);
    store.set(code, { url, clicks: 0 });
    return res.status(201).json({ code, shortUrl: '/' + code });
  });

  app.get('/stats/:code', (req, res) => {
    const entry = store.get(req.params.code);
    if (!entry) return res.status(404).json({ error: 'not_found' });
    return res.status(200).json({ url: entry.url, clicks: entry.clicks });
  });

  app.get('/:code', (req, res) => {
    const entry = store.get(req.params.code);
    if (!entry) return res.status(404).json({ error: 'not_found' });
    entry.clicks += 1;
    res.set('location', entry.url);
    return res.status(302).send('');
  });

  return app;
}

module.exports = { buildShortenerApp };
