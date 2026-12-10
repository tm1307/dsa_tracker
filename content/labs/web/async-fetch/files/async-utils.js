async function fetchWithTimeout(fetcher, url, _timeoutMs) {
  return fetcher(url, {});
}

async function fetchWithRetry(fetcher, url, _maxRetries = 2) {
  return fetcher(url);
}

async function fetchBatch(_tasks) {
  return { succeeded: [], failed: [] };
}

module.exports = { fetchWithTimeout, fetchWithRetry, fetchBatch };
