async function fetchWithTimeout(fetcher, url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);
  try {
    return await fetcher(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(fetcher, url, maxRetries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetcher(url);
      if (res && res.status >= 400 && res.status < 500) {
        return res;
      }
      if (res && res.status < 500) {
        return res;
      }
      lastErr = new Error(`HTTP ${res ? res.status : 500}`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function fetchBatch(tasks) {
  const settled = await Promise.allSettled(tasks.map((fn) => fn()));
  const succeeded = [];
  const failed = [];
  for (const item of settled) {
    if (item.status === 'fulfilled') succeeded.push(item.value);
    else failed.push(item.reason instanceof Error ? item.reason.message : String(item.reason));
  }
  return { succeeded, failed };
}

module.exports = { fetchWithTimeout, fetchWithRetry, fetchBatch };
