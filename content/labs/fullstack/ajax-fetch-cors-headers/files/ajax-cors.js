function buildApiUrl(base, params = {}) {
  // TODO: encode non-empty params onto base URL
  return base;
}

function createAjaxClient(fetcher, defaultHeaders = {}) {
  // TODO: implement get(url, headers) and post(url, body, headers)
  return {
    get: async () => ({}),
    post: async () => ({}),
  };
}

function getCorsHeaders(origin, allowedOrigins = []) {
  // TODO: return safe CORS headers for allowlisted origins only
  return {};
}

module.exports = { buildApiUrl, createAjaxClient, getCorsHeaders };
