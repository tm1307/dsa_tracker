function hashStr(str, seed = 2166136261) {
  let h = seed >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  // Avalanche mix so short keys like "n1#0" distribute uniformly across the ring
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function createHashRing(nodes = [], replicas = 3) {
  const ring = [];

  function addNode(node) {
    for (let i = 0; i < replicas; i += 1) {
      ring.push({ hash: hashStr(`${node}#${i}`), node });
    }
    ring.sort((a, b) => a.hash - b.hash);
  }

  for (const n of nodes) addNode(n);

  return {
    addNode,
    getNode(key) {
      if (ring.length === 0) return null;
      const target = hashStr(key);
      let lo = 0;
      let hi = ring.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (ring[mid].hash < target) lo = mid + 1;
        else hi = mid;
      }
      return ring[lo % ring.length].node;
    },
  };
}

function createBloomFilter(bitSize = 128) {
  const size = Math.max(8, bitSize);
  const bits = new Array(size).fill(0);

  function positions(item) {
    const h1 = hashStr(item, 2166136261);
    const h2 = hashStr(item, 1469598103) | 1;
    return [h1 % size, (h1 + h2) % size, (h1 + 2 * h2) % size];
  }

  return {
    add(item) {
      for (const pos of positions(item)) bits[pos] = 1;
    },
    mightContain(item) {
      return positions(item).every((pos) => bits[pos] === 1);
    },
  };
}

function computeBackoffMs(attempt, baseMs = 100, maxMs = 2000) {
  return Math.min(maxMs, baseMs * 2 ** Math.max(0, attempt));
}

module.exports = { createHashRing, createBloomFilter, computeBackoffMs };
