function validatePayload(payload = {}, schema = {}) {
  const errors = [];
  for (const [field, rule] of Object.entries(schema || {})) {
    const val = payload ? payload[field] : undefined;
    const missing = val === undefined || val === null || val === '';
    if (rule.required && missing) {
      errors.push(field);
      continue;
    }
    if (missing) continue;
    if (rule.type && typeof val !== rule.type) {
      errors.push(field);
      continue;
    }
    if (rule.minLength !== undefined && typeof val === 'string' && val.length < rule.minLength) {
      errors.push(field);
    }
  }
  return { ok: errors.length === 0, errors };
}

function createUserController(service) {
  return {
    async getById(req) {
      const id = req && req.params ? req.params.id : null;
      if (!id) {
        return { status: 400, body: { error: 'bad_id' } };
      }
      const user = await service.findById(id);
      if (!user) {
        return { status: 404, body: { error: 'not_found' } };
      }
      return { status: 200, body: user };
    },
  };
}

function createRoleGuard(allowedRoles = []) {
  return (req, res, next) => {
    if (!req || !req.user) {
      return res.status(401).json({ error: 'unauthenticated' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'forbidden' });
    }
    return next();
  };
}

module.exports = { validatePayload, createUserController, createRoleGuard };
