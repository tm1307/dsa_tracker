function createItemsApi() {
  const app = createApp();
  const items = [];

  app.get('/items', (_req, res) => {
    res.status(200).json({ items: [...items] });
  });

  app.post('/items', (req, res) => {
    const body = req.body || {};
    if (typeof body.id !== 'string' || !body.id.trim() || typeof body.name !== 'string' || !body.name.trim()) {
      return res.status(400).json({ error: 'id and name are required strings' });
    }
    if (items.some((x) => x.id === body.id)) {
      return res.status(409).json({ error: 'Duplicate id' });
    }
    const item = { id: body.id.trim(), name: body.name.trim() };
    items.push(item);
    return res.status(201).json(item);
  });

  app.put('/items/:id', (req, res) => {
    const idx = items.findIndex((x) => x.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const name = req.body && req.body.name;
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    items[idx] = { ...items[idx], name: name.trim() };
    return res.status(200).json(items[idx]);
  });

  app.delete('/items/:id', (req, res) => {
    const idx = items.findIndex((x) => x.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    items.splice(idx, 1);
    return res.status(200).json({ deleted: true });
  });

  return app;
}

module.exports = { createItemsApi };
