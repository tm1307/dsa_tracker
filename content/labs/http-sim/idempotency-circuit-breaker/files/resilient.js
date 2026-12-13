function buildResilientApi(opts = {}) {
  const app = createApp();
  // TODO: implement POST /payments (idempotency), GET /limited (token bucket), GET /upstream (circuit breaker)
  app.get('/health', (req, res) => res.status(200).json({ ok: true }));
  return app;
}

module.exports = { buildResilientApi };
