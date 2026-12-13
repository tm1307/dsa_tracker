function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

function buildNotesApp() {
  const app = createApp();
  const sessions = new Map();
  const notes = [];
  let sidSeq = 0;
  let noteSeq = 0;

  function getUser(req) {
    const cookies = parseCookies(req.headers.cookie);
    return cookies.sid ? sessions.get(cookies.sid) || null : null;
  }

  app.post('/signup', (req, res) => {
    const username = String(req.body?.username || '').trim();
    if (!username) return res.status(400).json({ error: 'username_required' });
    sidSeq += 1;
    const sid = 'ns_' + sidSeq;
    sessions.set(sid, username);
    res.set('set-cookie', `sid=${sid}; HttpOnly; SameSite=Lax; Path=/`);
    return res.status(201).json({ username });
  });

  app.post('/notes', (req, res) => {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'unauthorized' });
    const title = String(req.body?.title || '').trim();
    if (!title) return res.status(400).json({ error: 'title_required' });
    noteSeq += 1;
    const note = {
      id: 'n_' + noteSeq,
      owner: user,
      title,
      body: String(req.body?.body || ''),
    };
    notes.push(note);
    return res.status(201).json(note);
  });

  app.get('/notes', (req, res) => {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'unauthorized' });
    let items = notes.filter((n) => n.owner === user);
    const q = String(req.query.q || '')
      .trim()
      .toLowerCase();
    if (q) {
      items = items.filter(
        (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
      );
    }
    return res.status(200).json({ items });
  });

  app.delete('/notes/:id', (req, res) => {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'unauthorized' });
    const idx = notes.findIndex((n) => String(n.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'not_found' });
    if (notes[idx].owner !== user) return res.status(403).json({ error: 'forbidden' });
    notes.splice(idx, 1);
    return res.status(200).json({ deleted: true });
  });

  return app;
}

module.exports = { buildNotesApp };
