function buildResilientApi(opts = {}) {
  const app = createApp();
  const nowFn = opts.nowFn || (() => Date.now());
  const bucketCapacity = opts.bucketCapacity ?? 2;
  const refillPerSec = opts.refillPerSec ?? 1;
  const failureThreshold = opts.failureThreshold ?? 2;
  const cooldownMs = opts.cooldownMs ?? 5000;
  const upstreamFn = opts.upstreamFn || (async () => ({ data: 'ok' }));

  const idemStore = new Map();
  let chargeCount = 0;

  app.post('/payments', (req, res) => {
    const key = req.headers['idempotency-key'];
    if (key && idemStore.has(key)) {
      res.set('x-idempotent-replay', 'true');
      return res.status(201).json(idemStore.get(key));
    }
    chargeCount += 1;
    const record = { id: 'pay_' + chargeCount, amount: req.body?.amount ?? 0 };
    if (key) idemStore.set(key, record);
    return res.status(201).json(record);
  });

  const buckets = new Map();
  app.get('/limited', (req, res) => {
    const clientId = req.headers['x-client-id'] || 'anon';
    const now = nowFn();
    let entry = buckets.get(clientId);
    if (!entry) {
      entry = { tokens: bucketCapacity, lastTs: now };
      buckets.set(clientId, entry);
    } else {
      const elapsedSec = Math.max(0, now - entry.lastTs) / 1000;
      entry.tokens = Math.min(bucketCapacity, entry.tokens + elapsedSec * refillPerSec);
      entry.lastTs = now;
    }
    if (entry.tokens < 1) {
      return res.status(429).json({ error: 'rate_limited' });
    }
    entry.tokens -= 1;
    return res.status(200).json({ ok: true, tokens: Math.floor(entry.tokens * 100) / 100 });
  });

  let cbState = 'closed';
  let failures = 0;
  let openedAt = 0;

  app.get('/upstream', async (req, res) => {
    const now = nowFn();
    if (cbState === 'open') {
      if (now - openedAt >= cooldownMs) {
        cbState = 'half-open';
      } else {
        return res.status(503).json({ state: 'open' });
      }
    }
    try {
      const result = await upstreamFn();
      failures = 0;
      cbState = 'closed';
      return res.status(200).json({ state: 'closed', result });
    } catch {
      failures += 1;
      if (cbState === 'half-open' || failures >= failureThreshold) {
        cbState = 'open';
        openedAt = now;
      }
      return res.status(502).json({ error: 'upstream_failed', state: cbState });
    }
  });

  return app;
}

module.exports = { buildResilientApi };
