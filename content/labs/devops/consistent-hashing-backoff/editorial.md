# Consistent Hashing, Bloom Filter & Backoff

Core building blocks behind CDN routing, database engines, and SRE reliability:

- **Consistent Hash Ring**: Virtual nodes + binary search over a sorted ring keep key remapping minimal when nodes join or leave.
- **Bloom Filter**: Fixed bit-array with double hashing gives zero false negatives in O(k) time.
- **Capped Exponential Backoff**: Spaces out retries exponentially without waiting forever.
