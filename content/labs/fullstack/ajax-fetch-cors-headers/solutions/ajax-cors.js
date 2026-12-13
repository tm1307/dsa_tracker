function buildApiUrl(base, params = {}) {
  const parts = [];
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === '') continue;
    parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  }
  return parts.length > 0 ? `${base}?${parts.join('&')}` : base;
}

function createAjaxClient(fetcher, defaultHeaders = {}) {
  async function request(method, url, body, headers = {}) {
    const mergedHeaders = {
      ...defaultHeaders,
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...headers,
    };
    const opts = { method, headers: mergedHeaders };
    if (body !== undefined) {
      opts.body = JSON.stringify(body);
    }
    const res = await fetcher(url, opts);
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  return {
    get: (url, headers) => request('GET', url, undefined, headers),
    post: (url, body, headers) => request('POST', url, body, headers),
  };
}

function getCorsHeaders(origin, allowedOrigins = []) {
  if (!origin || !Array.isArray(allowedOrigins) || !allowedOrigins.includes(origin)) {
    return {};
  }
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-credentials': 'true',
    vary: 'Origin',
  };
}

module.exports = { buildApiUrl, createAjaxClient, getCorsHeaders };
