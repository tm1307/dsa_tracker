function buildBlogApi(seedPosts = []) {
  const app = createApp();
  const posts = seedPosts.slice();

  app.use((req, res, next) => {
    res.set('x-powered-by', 'algonova');
    if (req.method === 'POST' && req.headers['x-api-key'] !== 'dev-key') {
      return res.status(401).json({ error: 'unauthorized' });
    }
    return next();
  });

  app.get('/users/:userId/posts/:postId', (req, res) => {
    const found = posts.find(
      (p) =>
        String(p.authorId) === String(req.params.userId) &&
        String(p.id) === String(req.params.postId)
    );
    if (!found) return res.status(404).json({ error: 'not_found' });
    return res.status(200).json(found);
  });

  app.get('/posts', (req, res) => {
    let list = posts.slice();
    if (req.query.author) {
      list = list.filter((p) => String(p.authorId) === String(req.query.author));
    }
    const total = list.length;
    if (req.query.limit !== undefined) {
      const lim = Math.max(0, Number(req.query.limit) || 0);
      list = list.slice(0, lim);
    }
    return res.status(200).json({ items: list, total });
  });

  app.post('/posts', (req, res) => {
    const nextPost = {
      id: posts.length + 1,
      authorId: req.body?.authorId || 'anon',
      title: req.body?.title || '',
    };
    posts.push(nextPost);
    return res.status(201).json(nextPost);
  });

  return app;
}

module.exports = { buildBlogApi };
