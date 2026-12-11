## What you will learn

- Treat every request body as **untrusted** and validate type, range and shape before use.
- Return clear, consistent `400` errors for bad input, including **malformed JSON**.
- Centralise failures with an **error-handling middleware** (four parameters).

---

## Chapter 1 — Never trust the client

Anything arriving over the network is attacker-controlled: wrong types, missing fields, huge numbers, `null`, arrays where you expected objects, or a body that isn't JSON at all. If you skip validation, one of two things happens: your server crashes with a confusing `500`, or worse it silently stores garbage that breaks something else later.

A good API answers bad input with a **specific `4xx` and a message the developer can act on**:

| Situation | Status | Example body |
| --- | --- | --- |
| Body isn't valid JSON | `400` | `{ error: 'Invalid JSON payload' }` |
| Field missing / wrong type | `400` | `{ error: 'title must be a non-empty string' }` |
| Valid shape, forbidden by business rules | `422` | `{ error: 'Unprocessable' }` |
| Your own bug | `500` | `{ error: 'Internal error' }` |

Validation answers "is this *well-formed*?". It is not a substitute for authorisation ("may you do this?") or business rules ("is this allowed given current state?").

---

## Chapter 2 — Malformed payloads

JSON arrives as **text**. In real Express a body-parser middleware turns it into an object and rejects bad syntax before your handler runs. In this lab the handler may receive a **string** instead, so it must parse it itself, and must not crash if the text is broken:

```js
let body = req.body;
if (typeof body === 'string') {
  try {
    body = JSON.parse(body);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
}
if (!body || typeof body !== 'object' || Array.isArray(body)) {
  return res.status(400).json({ error: 'Invalid JSON payload' });
}
```

Why the second `if` exists: **valid JSON isn't necessarily a valid payload.** `JSON.parse` happily returns `null`, `42`, `"hello"`, or `[1,2]`. All of those pass the `try/catch`, and then `body.title` would throw or silently produce `undefined`. Note also the classic JavaScript trap: `typeof null === 'object'` and `typeof [] === 'object'`, so you need explicit `!body` and `Array.isArray` checks.

<details>
<summary>Task walkthrough: <code>malformed-payload</code> (spoiler)</summary>

**Goal:** broken or wrongly-shaped bodies on `POST /tasks` yield `400 { error: 'Invalid JSON payload' }`.

**Approach**

1. If the body is a string, `JSON.parse` it inside `try/catch`; on failure return `400`.
2. After parsing, reject `null`, non-objects and arrays with the same `400`.
3. Only then continue to field validation.

**Inputs to test mentally:** `'{"title":'` (syntax error), `'null'`, `'[1,2]'`, `'"text"'`, `undefined`.

</details>

---

## Chapter 3 — Field validation

Validate **each field against exactly what you need**, and make each message name the field:

```js
if (typeof body.title !== 'string' || !body.title.trim()) {
  return res.status(400).json({ error: 'title must be a non-empty string' });
}
if (typeof body.minutes !== 'number' ||
    !Number.isFinite(body.minutes) ||
    body.minutes <= 0) {
  return res.status(400).json({ error: 'minutes must be a positive number' });
}
return res.status(201).json({ title: body.title.trim(), minutes: body.minutes });
```

Notes on the number check, a favourite interview topic:

- `typeof NaN === 'number'` and `typeof Infinity === 'number'`. A `typeof` check alone lets both through, so `Number.isFinite` is required.
- Compare *after* confirming it's a number; `'5' > 0` is `true` because of coercion, which is why the type check goes first.
- Decide whether integers are required (`Number.isInteger`) and set sensible upper bounds. An attacker can send `1e308`.
- The reference reports the **first** problem it finds. Many real APIs collect all errors into an array (`{ errors: [...] }`) so clients can fix everything in one round-trip; either is valid if consistent.
- **Trim before storing.** `'  Study  '` becomes `'Study'`, and a whitespace-only title is correctly rejected.
- Return only the fields you validated (an *allow-list*). Echoing `req.body` back wholesale can leak or persist unexpected properties (mass-assignment bugs).

<details>
<summary>Task walkthrough: <code>validate-fields</code> (spoiler)</summary>

**Goal:** `POST /tasks` accepts `{ title, minutes }` only when `title` is a non-empty string and `minutes` is a positive finite number; otherwise `400` with a helpful message. Success returns `201`.

**Approach**

1. After the payload-shape guard, check `title` (type, then non-empty after trim).
2. Check `minutes` (type, finite, `> 0`).
3. On success respond `201` with a **new object** built from the validated fields.

**Boundary tests:** `minutes: 0` → 400, `-5` → 400, `'30'` → 400 (string), `NaN` can't appear in real JSON but can appear if a caller builds the object in code, so it is still worth rejecting.

</details>

---

## Chapter 4 — Centralised error handling

Handlers can fail in ways you didn't plan for: a thrown exception, a database error, a deliberate `throw` for a business rule. Instead of wrapping every handler in `try/catch`, register **one error middleware** at the end. Express identifies it by its **four** parameters:

```js
app.get('/boom', () => {
  const err = new Error('Unprocessable');
  err.status = 422;
  throw err;
});

app.use((err, _req, res, _next) => {
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
});
```

Flow: a handler throws → the framework skips the normal chain → the 4-argument middleware receives `err` and writes the response.

Important details:

- **The arity is the signature.** Express (and this simulator, via `fn.length === 4`) treats a function as an error handler *only if it declares four parameters*, even if you never use `_next`. Dropping it to three makes it an ordinary middleware that will never receive errors.
- **Carry intent on the error.** Setting `err.status` lets business code choose the HTTP status (`422` here), while unknown errors default to `500`.
- **Don't leak internals.** Returning `err.message` for your own deliberate errors is fine; for unexpected ones (database failures) log the details server-side and send a generic message. Never send stack traces to clients.
- **Why one place?** The error format (`{ error: … }`), logging and status mapping stay consistent everywhere.
- In this simulator the error handler is triggered by **thrown** errors (and `next(err)` from middleware); the first registered error handler is used.

Real-world note: in Express 4, errors thrown inside *async* handlers need `next(err)` or a wrapper; Express 5 forwards rejected promises automatically.

<details>
<summary>Task walkthrough: <code>error-middleware</code> (spoiler)</summary>

**Goal:** `GET /boom` throws an error carrying `status = 422`, and the client receives `422 { error: 'Unprocessable' }`.

**Approach**

1. Create the route that builds an `Error`, sets `err.status = 422`, and throws it.
2. Register `app.use((err, req, res, next) => ...)` with all four parameters.
3. Respond with `err.status || 500` and a JSON `{ error: message }`.

**Verify the fallback:** an error with no `status` should come back as `500`, so test both.

</details>

---

## Chapter 5 — Putting it together

```
POST /tasks ──► parse body (string?) ──► shape check ──► field checks ──► 201
                   │ bad JSON              │ null/array     │ wrong type/range
                   └──────────────────────┴────────────────┴──► 400 { error }

any handler throws ──► error middleware ──► err.status || 500 → { error }
```

Two layers, two jobs: **validation** returns expected `4xx` results for *client* mistakes; **error middleware** is the safety net for everything unexpected.

In real projects, hand-written `if` chains are often replaced by schema libraries (Zod, Joi, Ajv) that declare the shape once and generate consistent error messages. The reasoning you practised here is what those libraries automate.

## Chapter 6 — Pitfalls and self-check

- Trusting `typeof x === 'object'` (true for `null` and arrays).
- Accepting `NaN`/`Infinity` as numbers.
- Coercion surprises (`'5' > 0`).
- Error handler with three parameters (never invoked).
- Returning `200` with an error message.
- Revealing stack traces or database errors to clients.
- Validating only on the client side. The server must always re-validate.

Questions:

1. Why does `JSON.parse('null')` need special handling after a successful `try`?
2. When would you return `422` instead of `400`?
3. What goes wrong if your error middleware declares only `(req, res, next)`?

---

## What this simulation does NOT cover

- Schema validation libraries, OpenAPI/JSON Schema, and request size limits.
- Async error propagation differences between Express versions.
- Structured logging, alerting, and error-tracking services.
