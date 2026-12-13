# Idempotency Keys, Token Bucket & Circuit Breaker

Three patterns that keep distributed backends resilient under retries and partial outages:

1. **Idempotency-Key (`Map`)**: Caches the result of mutating `POST` requests so client retries never double-charge.
2. **Token Bucket**: Refills tokens continuously based on elapsed time, allowing bursts up to `capacity` while capping average QPS.
3. **Circuit Breaker**: Finite state machine (`closed` → `open` → `half-open`) that short-circuits calls when an upstream dependency is failing.
