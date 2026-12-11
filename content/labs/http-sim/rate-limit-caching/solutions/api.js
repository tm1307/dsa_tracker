exports.buildCatalogServer = function buildCatalogServer(items = [], opts = {}) {
  const app = createApp();
  const maxRequests = typeof opts.maxRequests === 'number' ? opts.maxRequests : 100;
  const counts = new Map();

  app.use((req, res, next) => {
    const clientId = (req.headers && req.headers['x-client-id']) || 'anon';
    const nextCount = (counts.get(clientId) || 0) + 1;
    counts.set(clientId, nextCount);
    if (nextCount > maxRequests) {
      res.set('Retry-After', '60');
      res.status(429).json({ error: 'Rate limit exceeded' });
      return;
    }
    next();
  });

  app.get('/items', (req, res) => {
    const etag = '"v1"';
    res.set('Cache-Control', 'public, max-age=60');
    res.set('ETag', etag);

    if (req.headers && req.headers['if-none-match'] === etag) {
      res.status(304).json({});
      return;
    }

    const page = Math.max(1, Number((req.query && req.query.page) || 1));
    const limit = Math.max(1, Number((req.query && req.query.limit) || 10));
    const start = (page - 1) * limit;
    const slice = items.slice(start, start + limit);

    res.status(200).json({
      items: slice,
      page,
      limit,
      total: items.length,
    });
  });

  return app;
}
