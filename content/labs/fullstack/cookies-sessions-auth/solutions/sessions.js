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

function buildSessionApp() {
  const app = createApp();
  const sessions = new Map();
  let seq = 0;

  app.post('/login', (req, res) => {
    const username = req.body?.username;
    if (!username) return res.status(400).json({ error: 'username_required' });
    seq += 1;
    const sid = 'sess_' + seq;
    sessions.set(sid, { username });
    res.set('set-cookie', `sid=${sid}; HttpOnly; SameSite=Lax; Path=/`);
    return res.status(200).json({ username });
  });

  app.get('/session', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const sess = cookies.sid ? sessions.get(cookies.sid) : null;
    if (!sess) return res.status(401).json({ error: 'no_session' });
    return res.status(200).json({ username: sess.username });
  });

  app.post('/logout', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.sid) sessions.delete(cookies.sid);
    res.set('set-cookie', 'sid=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/');
    return res.status(200).json({ ok: true });
  });

  return app;
}

module.exports = { buildSessionApp };
