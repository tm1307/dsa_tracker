## What you will learn

- Cancel slow requests with `AbortController` and always clean up the timer.
- Decide **which failures deserve a retry** (and which never will succeed).
- Run a batch of independent calls without one failure sinking the rest.

---

## Chapter 1 — Why networks need defensive code

A `fetch` can fail in four different ways, and they need different responses:

| Failure | Looks like | Retry? |
| --- | --- | --- |
| Never answers (stalled connection) | a promise that never settles | give up after a **timeout** |
| Network error (offline, DNS, reset) | promise **rejects** | yes, often transient |
| Server error | resolves with `status >= 500` | yes, often transient |
| Client error | resolves with `status 400-499` | **no**. The request itself is wrong |

Important: `fetch` only rejects on network-level failure. A `404` or `500` is a *successful* promise with `res.ok === false`. Code that forgets this treats server errors as success.

In this lab `fetcher` is an injected function `(url, options) => Promise<{status, ...}>`. Injecting it (instead of calling the global `fetch`) makes the logic testable with fakes: no real network, deterministic outcomes.

---

## Chapter 2 — Timeouts with `AbortController`

`fetch` has no built-in timeout. The standard pattern:

```js
async function fetchWithTimeout(fetcher, url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error('Request timed out')),
    timeoutMs
  );
  try {
    return await fetcher(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);          // always, success or failure
  }
}
```

Walk through it:

1. Create a controller; its `signal` is passed to the request so the request can be cancelled.
2. Start a timer that calls `abort(reason)`. Passing an `Error` as the reason means the rejected promise carries a readable message (otherwise you get a generic `AbortError`).
3. `await` the call *inside* `try` so `finally` runs after it settles.
4. **`clearTimeout` in `finally`.** If the request finishes early and you leave the timer running, it fires later and aborts a controller nobody cares about. This is harmless for one request but leaks timers and keeps processes alive at scale, and it can mask bugs in tests.

Note `return await` (not just `return`) inside `try`. Without `await`, the function returns the promise immediately and `finally` would clear the timer *before* the request completes, disabling your timeout.

Modern alternative: `AbortSignal.timeout(ms)` creates a signal that aborts itself. It is great for simple cases, but doesn't let you customise the reason or cancel early by hand.

<details>
<summary>Task walkthrough: <code>fetch-timeout</code> (spoiler)</summary>

**Goal:** a hanging fetcher rejects after `timeoutMs`; a fast one resolves normally.

**Approach**

1. Controller + timer as above.
2. Pass `{ signal: controller.signal }` as the second argument to `fetcher`.
3. `try { return await … } finally { clearTimeout(timer) }`.

**How a test fake cooperates:** a well-behaved fetcher listens for `signal.addEventListener('abort', …)` and rejects. Your job is only to *trigger* the abort and clean up.

</details>

---

## Chapter 3 — Retrying correctly

Retries convert transient failures into successes, but a careless retry loop causes harm. Decide three things:

**1. What to retry.** Network errors (thrown) and `5xx` responses. **Return `4xx` immediately.** Sending the same bad request three times just wastes quota and can trip rate limiters.

**2. How many attempts.** `maxRetries = 2` means **1 initial try + 2 retries = 3 attempts**. The loop is `for (attempt = 0; attempt <= maxRetries; attempt++)`. An off-by-one here (`<` instead of `<=`) is the classic bug.

**3. What to throw at the end.** Remember the *last* error and re-throw it, so callers see the real reason instead of a vague "failed".

```js
let lastErr;
for (let attempt = 0; attempt <= maxRetries; attempt++) {
  try {
    const res = await fetcher(url);
    if (res.status < 500) return res;           // success or client error
    lastErr = new Error(`HTTP ${res.status}`);  // 5xx → try again
  } catch (err) {
    lastErr = err;                              // network error → try again
  }
}
throw lastErr;
```

### Backoff (production extension)

The lab's retries fire back-to-back so tests stay fast. Real systems wait between attempts, increasing the delay each time (**exponential backoff**) and adding randomness (**jitter**):

```js
const delay = Math.min(30_000, 2 ** attempt * 250) * (0.5 + Math.random() / 2);
await new Promise(r => setTimeout(r, delay));
```

Why jitter? If 1,000 clients all fail at the same instant and retry on identical schedules, they hit the recovering server in synchronised waves (a "thundering herd"). Randomness spreads them out. Also honour a `Retry-After` header when the server sends one.

**Only retry idempotent requests.** Retrying `GET`/`PUT`/`DELETE` is safe; blindly retrying a `POST` that may have succeeded could create duplicates unless the API supports idempotency keys.

<details>
<summary>Task walkthrough: <code>retry-backoff</code> (spoiler)</summary>

**Goal:** transient failures succeed on a later attempt; permanent (4xx) ones return immediately; exhausted retries throw.

**Approach**

1. Loop `maxRetries + 1` times.
2. Inside `try`, call the fetcher. If the status is below 500, return the response straight away. That covers 2xx, 3xx and 4xx in one comparison.
3. Otherwise record an error for the 5xx and continue.
4. In `catch`, record the thrown error and continue.
5. After the loop, `throw lastErr`.

**Count the calls:** a fetcher that always returns 503 with `maxRetries = 2` should be invoked exactly 3 times, and a 404 exactly once.

</details>

---

## Chapter 4 — Batches with `Promise.allSettled`

You have N independent calls. Which combinator?

| Combinator | Resolves when | On one failure |
| --- | --- | --- |
| `Promise.all` | all fulfil | **rejects immediately**, losing the other results |
| `Promise.allSettled` | all settle | never rejects; reports each outcome |
| `Promise.race` | first settles | winner takes all |
| `Promise.any` | first *fulfils* | ignores failures until all fail |

For "load everything you can and report what failed", use `allSettled`:

```js
const settled = await Promise.allSettled(tasks.map(fn => fn()));
for (const item of settled) {
  if (item.status === 'fulfilled') succeeded.push(item.value);
  else failed.push(item.reason instanceof Error ? item.reason.message : String(item.reason));
}
```

Points to notice:

- Tasks are passed as **functions** (`() => fetch…`), not promises. A promise starts running the moment it is created; wrapping in a function lets you decide when to start (useful for concurrency limits).
- `tasks.map(fn => fn())` starts **all in parallel**. For hundreds of tasks you would add a concurrency pool.
- Rejection reasons can be anything (a string, an object). Normalise to a message so the result shape is predictable.
- `allSettled` preserves **input order**, so results line up with tasks even though they finish at different times.

<details>
<summary>Task walkthrough: <code>batch-settled</code> (spoiler)</summary>

**Goal:** return `{ succeeded: [...], failed: [...] }` for a mixed batch.

**Approach**

1. Start every task and await `Promise.allSettled`.
2. Partition by `status`.
3. Normalise failure reasons to strings.

**Check:** a batch of `[ok, fail, ok]` must yield 2 succeeded and 1 failed, not a thrown error.

</details>

---

## Chapter 5 — Composing the three

In production you stack them: each *attempt* gets its own timeout, and the retry loop wraps the timed call.

```js
const timed = (u) => fetchWithTimeout(fetcher, u, 3000);
const res = await fetchWithRetry(timed, url, 2);
```

Worst-case latency is roughly `(maxRetries + 1) × timeout + total backoff`. Budget for that, and add an overall deadline if a user is waiting.

## Chapter 6 — Pitfalls and self-check

- Forgetting `fetch` doesn't reject on HTTP errors.
- `return fetcher()` without `await` inside `try/finally`, which clears the timer too early.
- Retrying 4xx responses, or non-idempotent writes.
- Off-by-one in attempt counting.
- Using `Promise.all` where partial success is acceptable.
- Unbounded parallelism against a rate-limited API.

Questions:

1. With `maxRetries = 3`, how many times can the fetcher run?
2. Why add jitter to backoff?
3. When is `Promise.all` the *right* choice over `allSettled`?

---

## What this simulation does NOT cover

- Real sockets, DNS, TLS, HTTP/2 multiplexing, or browser connection limits.
- Circuit breakers, bulkheads, and server-side rate limiting.
- Streaming responses and cancelling request bodies mid-flight.
