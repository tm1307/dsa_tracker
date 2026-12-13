function createLRUCache(capacity) {
  const cap = Math.max(0, capacity);
  const map = new Map();

  return {
    get(key) {
      if (!map.has(key)) return -1;
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    },
    put(key, val) {
      if (cap === 0) return;
      if (map.has(key)) map.delete(key);
      map.set(key, val);
      if (map.size > cap) {
        map.delete(map.keys().next().value);
      }
    },
    size() {
      return map.size;
    },
  };
}

function createTTLCache(nowFn = () => Date.now()) {
  const map = new Map();

  return {
    set(key, value, ttlMs) {
      map.set(key, { value, expiresAt: nowFn() + ttlMs });
    },
    get(key) {
      const entry = map.get(key);
      if (!entry) return undefined;
      if (nowFn() >= entry.expiresAt) {
        map.delete(key);
        return undefined;
      }
      return entry.value;
    },
    prune() {
      const now = nowFn();
      let removed = 0;
      for (const [key, entry] of map.entries()) {
        if (now >= entry.expiresAt) {
          map.delete(key);
          removed += 1;
        }
      }
      return removed;
    },
  };
}

function createLFUCache(capacity) {
  const keyToVal = new Map();
  const keyToFreq = new Map();
  const freqToKeys = new Map();
  let minFreq = 0;

  function bump(key) {
    const freq = keyToFreq.get(key);
    const set = freqToKeys.get(freq);
    set.delete(key);
    if (set.size === 0) {
      freqToKeys.delete(freq);
      if (minFreq === freq) minFreq += 1;
    }
    const nextFreq = freq + 1;
    keyToFreq.set(key, nextFreq);
    if (!freqToKeys.has(nextFreq)) freqToKeys.set(nextFreq, new Set());
    freqToKeys.get(nextFreq).add(key);
  }

  return {
    get(key) {
      if (!keyToVal.has(key)) return -1;
      bump(key);
      return keyToVal.get(key);
    },
    put(key, val) {
      if (capacity <= 0) return;
      if (keyToVal.has(key)) {
        keyToVal.set(key, val);
        bump(key);
        return;
      }
      if (keyToVal.size >= capacity) {
        const bucket = freqToKeys.get(minFreq);
        const victim = bucket.values().next().value;
        bucket.delete(victim);
        if (bucket.size === 0) freqToKeys.delete(minFreq);
        keyToVal.delete(victim);
        keyToFreq.delete(victim);
      }
      keyToVal.set(key, val);
      keyToFreq.set(key, 1);
      if (!freqToKeys.has(1)) freqToKeys.set(1, new Set());
      freqToKeys.get(1).add(key);
      minFreq = 1;
    },
  };
}

module.exports = { createLRUCache, createTTLCache, createLFUCache };
