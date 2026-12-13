# LRU, LFU & TTL Expiration Caches

Caches turn expensive reads into O(1) lookups by pairing hash maps with eviction metadata:

- **LRU**: `Map` insertion order tracks recency in O(1).
- **TTL Cache**: Lazy check on `get()` + eager `prune()` prevents stale data and memory leaks.
- **LFU**: Frequency buckets (`Map<number, Set>`) with `minFreq` give true O(1) least-frequently-used eviction.
