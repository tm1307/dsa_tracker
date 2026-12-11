## What you will learn

- Read an HTTP exchange as **method + path → status + headers + body**.
- Pick the correct status code for success, creation, and bad input.
- Handle query strings, JSON bodies and response headers in an Express-style handler.

---

## Chapter 1 — Anatomy of an HTTP exchange

HTTP is request/response. The client sends:

```
POST /notes?draft=1 HTTP/1.1
Content-Type: application/json

{"title":"Buy milk"}
```

and the server answers:

```
HTTP/1.1 201 Created
Location: /notes/1
Content-Type: application/json

{"id":1,"title":"Buy milk"}
```

Mapping those parts to what you write in the lab:

| Piece | In the simulator |
| --- | --- |
| Method (`GET`, `POST`…) | which registration function you call: `app.get`, `app.post` |
| Path (`/notes`) | first argument to the registration function |
| Query string (`?name=Ada`) | `req.query.name` |
| Request headers | `req.headers['content-type']` (names are lower-cased) |
| Request body | `req.body` |
| Status code | `res.status(201)` |
| Response header | `res.set('Location', '/notes/1')` |
| Response body | `res.json({...})` |

The simulator mimics the Express API shape, so everything you learn transfers to real Express and to similar frameworks (Fastify, Koa, Hono).

A handler can respond **only once**. `res.json()` ends the exchange; running more code afterwards is allowed but any second send is a bug.

---

## Chapter 2 — Methods and what they promise

| Method | Meaning | Safe? | Idempotent? |
| --- | --- | --- | --- |
| `GET` | read a resource | yes | yes |
| `POST` | create / run an action | no | **no** |
| `PUT` | replace a resource | no | yes |
| `PATCH` | partially update | no | not guaranteed |
| `DELETE` | remove | no | yes |

**Safe** means "does not change server state", so crawlers and prefetchers may call it freely. **Idempotent** means "calling it N times has the same effect as once"; this is what makes automatic retries safe. These are *promises* your handlers must honour: a `GET` that deletes data is a real-world disaster (a link-prefetching browser extension will trigger it).

---

## Chapter 3 — Status codes you must know

Group by first digit: **2xx** success, **3xx** redirect, **4xx** the client erred, **5xx** the server erred.

| Code | Name | Use it when |
| --- | --- | --- |
| 200 | OK | Successful read or update |
| 201 | Created | A new resource was made (include `Location`) |
| 204 | No Content | Success with intentionally empty body |
| 400 | Bad Request | Malformed or invalid input |
| 401 | Unauthorized | Missing or invalid credentials (it means *unauthenticated*) |
| 403 | Forbidden | Authenticated but not allowed |
| 404 | Not Found | Resource or route doesn't exist |
| 409 | Conflict | Request clashes with current state (duplicates) |
| 422 | Unprocessable Entity | Well-formed but semantically invalid |
| 500 | Internal Server Error | Your bug |

The client's next action depends on the class: a `4xx` tells it "fix your request, don't blindly retry"; a `5xx` says "may work later". Returning `200` with `{ "error": … }` hides failure from every tool that understands HTTP (caches, monitors, retry logic), so use real codes.

---

## Chapter 4 — Task walkthroughs

### 4.1 Health check — `health-route`

`GET /health` → `200 { ok: true }`. Health endpoints are what load balancers and uptime monitors poll. They should be cheap and unauthenticated.

<details>
<summary>Walkthrough (spoiler)</summary>

```js
app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});
```

The underscore prefix on `_req` signals "intentionally unused". Setting `.status(200)` is technically the default but writing it makes intent explicit.

</details>

### 4.2 Query parameters — `query-greeting`

`GET /greet?name=Ada` → `{ message: "Hello, Ada" }`, and without the parameter the name falls back to `world`.

<details>
<summary>Walkthrough (spoiler)</summary>

```js
app.get('/greet', (req, res) => {
  const name = (req.query && req.query.name) || 'world';
  res.status(200).json({ message: `Hello, ${name}` });
});
```

- Query values are **strings** (and in real Express can also be arrays if the key repeats), so don't assume numbers.
- `||` supplies the default. This also replaces an *empty* string (`?name=`) with `world`, which is usually what you want here. (`??` would keep the empty string.)
- Guarding with `req.query &&` prevents a crash if the framework passes no query object.

When echoing user input into HTML you must escape it. Echoing into **JSON** as here is safe, since JSON encoding handles quoting.

</details>

### 4.3 Creating a resource — `created-header`

`POST /notes` with `{ "title": "…" }`:

- missing/empty `title` → `400 { error: 'title is required' }`
- otherwise → `201` with a `Location: /notes/1` header and the created note in the body.

<details>
<summary>Walkthrough (spoiler)</summary>

```js
app.post('/notes', (req, res) => {
  const title = req.body && req.body.title;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }
  res.set('Location', '/notes/1').status(201).json({ id: 1, title });
});
```

Three habits to notice:

1. **Validate first, act second.** Reject bad input before doing any work.
2. **`return` after sending the error.** Without it the function keeps running and would try to send a second (success) response. The most frequent beginner bug in Express code.
3. **Chaining** `set(...).status(...).json(...)` works because each method returns `res`.

`201` + `Location` tells the client *where the new resource lives*, so it can fetch it without guessing. In a real app the id would come from a database, not a constant.

</details>

---

## Chapter 5 — Design notes

- **Be consistent.** Use one error shape (`{ error: '…' }`) across the API so clients write one error handler.
- **Name resources with nouns** (`/notes`) and let the HTTP method be the verb. Avoid `/createNote`.
- **Choose precise codes.** `400` for malformed, `404` for missing, `409` for conflicts, `500` only for genuine server faults.
- **Never leak internals** (stack traces, SQL) in error bodies.

## Chapter 6 — Pitfalls and self-check

- Forgetting `return` after an early response.
- Sending `200` for errors.
- Treating query values as numbers without parsing.
- Reading `req.body` without checking it exists.
- Using `GET` for actions that change state.

Questions:

1. Which status code means "you aren't logged in", and which means "you're logged in but not allowed"?
2. Why is `PUT` idempotent but `POST` not?
3. What does the `Location` header tell the client after a `201`?

---

## What this simulation does NOT cover

- Real sockets, HTTP/2 and HTTP/3, TLS, cookies, caching headers, and CORS.
- Body parsing, streaming, content negotiation, and file uploads.
- Production concerns such as persistence, authentication, and observability.
