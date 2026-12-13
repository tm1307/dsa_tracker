function createHashRing(nodes, replicas = 3) {
  // TODO: implement virtual-node consistent hash ring
  return {
    addNode: () => {},
    getNode: () => null,
  };
}

function createBloomFilter(bitSize = 128) {
  // TODO: implement Bloom filter with 3 hash probes
  return {
    add: () => {},
    mightContain: () => false,
  };
}

function computeBackoffMs(attempt, baseMs = 100, maxMs = 2000) {
  // TODO: return capped exponential backoff in ms
  return 0;
}

module.exports = { createHashRing, createBloomFilter, computeBackoffMs };
