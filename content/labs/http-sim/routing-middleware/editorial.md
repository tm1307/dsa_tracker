## What you will learn

- Chain `app.use((req, res, next) => ...)` middleware for headers and authentication.
- Short-circuit protected paths (`/admin/*`) cleanly with `401 Unauthorized`.
- Read dynamic URL segments through `req.params`.
- Reason about **order**: which code runs first, and why a missing `next()` stops everything.

---

## Chapter 1 — What middleware is

Most requests need the same chores: stamp an id, log, check credentials, parse a body. Copy-pasting those into every route is error-prone: forget one `if` and you have a security hole. **Middleware** puts each chore in one place that every request passes through.

A middleware is a function with three parameters:

```js
(req, res, next) => {
  // look at / modify req and res
  next();            // hand over to the next function in the chain
}
```

Think of it as a pipeline (an assembly line):

```
request ─► [ request-id ] ─► [ auth guard ] ─► route handler ─► response
              next()            next()
                                 │
                                 └─ OR respond 401 and STOP (no next())
```

Every middleware makes one of three choices:

1. **Pass on**: do work, then call `next()`.
2. **Respond**: send a response and *don't* call `next()`. The chain ends here (short-circuit).
3. **Fail**: call `next(err)` (or throw) so error-handling middleware takes over.

If a middleware does none of these (neither responds nor calls `next()`), the request **hangs**. In this simulator the chain simply stops with the default response, but a real server would leave the client waiting until it times out.

---

## Chapter 2 — Routing and path parameters

A route binds *method + path pattern* to a handler:

```js
app.get('/topics/:topic', (req, res) => {
  res.status(200).json({ topic: req.params.topic });
});
```

`:topic` is a **named parameter**. The router converts the pattern into a regular expression that captures one path segment (anything except `/`), then exposes the captured value as `req.params.topic`. So `GET /topics/graphs` gives `req.params.topic === 'graphs'`.

Things to know:

- Parameters are **always strings**, so `/users/42` gives `'42'`. Parse numbers yourself and validate them.
- The value is URL-decoded (`/topics/a%20b` becomes `'a b'`).
- A parameter matches **one segment only**: `/topics/graphs/extra` does not match `/topics/:topic`.
- Requests that match no route get a `404 { error: 'Not found' }` from the simulator, just like Express's default.
- Distinguish `req.params` (path), `req.query` (after `?`), `req.body` (payload) and `req.headers`.

<details>
<summary>Task walkthrough: <code>route-params</code> (spoiler)</summary>

**Goal:** `GET /topics/:topic` returns `200 { topic: <value> }`.

**Approach**

1. Register the route with the `:topic` placeholder.
2. Read `req.params.topic` and echo it in JSON.
3. Make sure earlier middleware calls `next()`, otherwise the route is never reached.

**Test mentally:** `/topics/graphs` → `{ topic: 'graphs' }`; `/topics/` (no segment) → 404, because the pattern requires at least one character.

</details>

---

## Chapter 3 — Cross-cutting concern #1: request ids

A **request id** lets you correlate a user's report ("it failed at 10:42") with logs across many services. Honour an id supplied by an upstream proxy, otherwise make one:

```js
app.use((req, res, next) => {
  res.set('x-request-id', (req.headers && req.headers['x-request-id']) || 'req-1');
  next();
});
```

Details:

- **Header names are case-insensitive** in HTTP. The simulator lower-cases incoming names, so read `req.headers['x-request-id']`, not `X-Request-Id`.
- `||` means "use the incoming id if present, else the default". Real code generates a unique id (`crypto.randomUUID()`) instead of a constant.
- **Always call `next()`.** This middleware only *decorates* the response; forgetting `next()` would make *every* route unreachable. That is the number-one middleware bug.
- Because it runs for *every* request it also decorates `401` and `404` responses, which is exactly what you want when debugging failures.

<details>
<summary>Task walkthrough: <code>request-id-header</code> (spoiler)</summary>

**Goal:** every response carries `x-request-id` (the caller's, or `req-1`).

**Approach**

1. `app.use` a three-argument function.
2. `res.set('x-request-id', incoming || 'req-1')`.
3. `next()`.

**Check:** the lab's test calls `GET /public` with no headers and expects `x-request-id: req-1` on a `200` response.

</details>

---

## Chapter 4 — Cross-cutting concern #2: an auth guard

```js
app.use((req, res, next) => {
  if (req.path.startsWith('/admin') && req.headers['x-api-key'] !== 'secret-key') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
});
```

Why this design is good:

- **One guard, many routes.** Add `/admin/users` next month and it is protected automatically. A per-route check would need to be remembered every time.
- **Fail closed.** The condition says "protected path *and* key is wrong → deny". Anything unexpected on a protected path (missing key, wrong key) is denied.
- **`return`** on both branches so the function cannot fall through and execute `next()` after sending the 401.
- **`/public` is untouched**: the guard only inspects the `/admin` prefix.

Things a production-grade version would improve:

- Compare secrets with a constant-time function (`crypto.timingSafeEqual`) to avoid leaking information through response timing.
- Load keys from environment variables, **never** hard-code them in source (the lab hard-codes `secret-key` only because it is a simulation).
- Prefix matching: `startsWith('/admin')` also matches `/administrator`. Use `'/admin/'` or an exact-or-slash check if that matters.
- **401 vs 403:** `401` = "I don't know who you are" (missing/invalid credentials); `403` = "I know who you are, and you may not do this".

<details>
<summary>Task walkthrough: <code>auth-guard</code> (spoiler)</summary>

**Goal:** `/admin/*` returns `401` without the right key and is allowed (`200`) with it; `/public` stays open.

**Approach**

1. Add a second `app.use` after the request-id middleware.
2. If the path starts with `/admin` and the header isn't the expected key, respond `401 { error: 'Unauthorized' }` **and return** without calling `next()`.
3. Otherwise `next()`.
4. Register `/admin/stats` returning `200 { users: 42 }` so there's something to protect.

**Verify both directions:** denied without header → `401`; allowed with `x-api-key: secret-key` → `200`. Testing only the happy path would let a guard that always allows pass unnoticed.

</details>

---

## Chapter 5 — Order of execution

Registration order is execution order. In this simulator all middleware registered with `app.use` runs, in registration order, before route matching. So with:

```js
app.use(requestId);   // 1st
app.use(authGuard);   // 2nd
app.get('/admin/stats', handler);
```

a request to `/admin/stats` runs `requestId` → `authGuard` → (if allowed) `handler`.

Consequences:

- Put cheap, universal middleware (request id, logging) first so even rejected requests are logged and stamped.
- Put authentication before anything that does real work.
- Because `requestId` ran first, the `401` response **still has** the `x-request-id` header, since headers set earlier survive the short-circuit.

Real Express is slightly more flexible (middleware can be mounted on a path, e.g. `app.use('/admin', guard)`, and interleaved with routes), but the mental model is identical.

## Chapter 6 — Pitfalls and self-check

- Forgetting `next()` so routes never run.
- Calling `next()` **after** sending a response, which causes double handling (use `return`).
- Putting the guard *after* the routes it should protect.
- Case-sensitive header lookups.
- Matching protected prefixes too loosely or too tightly.
- Trusting client-supplied ids or headers without validation.

Questions:

1. What exactly happens if the auth middleware sends 401 and then also calls `next()`?
2. Why does the 401 response still include `x-request-id`?
3. What is the difference between `req.params.topic` and `req.query.topic`?

---

## What this simulation does NOT cover

- Real Express/Fastify internals, async socket streams, or TLS termination.
- Mounting middleware on sub-paths, routers, and per-route middleware arrays.
- Real authentication schemes (sessions, JWT, OAuth) and secret management.
