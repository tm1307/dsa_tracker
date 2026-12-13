function validatePayload(payload = {}, schema = {}) {
  // TODO: validate required, type, and minLength rules
  return { ok: false, errors: [] };
}

function createUserController(service) {
  // TODO: return { getById(req) } mapping service results to HTTP status objects
  return {
    getById: async () => ({ status: 500, body: { error: 'not_implemented' } }),
  };
}

function createRoleGuard(allowedRoles = []) {
  // TODO: return (req, res, next) middleware enforcing 401 and 403
  return (req, res, next) => next();
}

module.exports = { validatePayload, createUserController, createRoleGuard };
