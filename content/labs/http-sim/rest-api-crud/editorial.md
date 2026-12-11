## What you will learn

- Model a collection resource (`/items`) with the four CRUD operations.
- Choose between `400`, `404` and `409` and apply checks in the right order.
- Keep internal state private and consistent: copying, trimming, normalising.

---

## Chapter 1 — REST in one page

REST organises an API around **resources** identified by URLs, manipulated with the standard HTTP methods:

| Operation | Request | Success | Typical failures |
| --- | --- | --- | --- |
| List | `GET /items` | `200` + collection | none |
| Create | `POST /items` | `201` + new item | `400` bad input, `409` duplicate |
| Update | `PUT /items/:id` | `200` + updated item | `404` missing, `400` bad input |
| Delete | `DELETE /items/:id` | `200`/`204` | `404` missing |

The lab's `createItemsApi()` keeps data in a plain array inside a closure:

```js
function createItemsApi() {
  const app = createApp();
  const items = [];      // private state: only the handlers can touch it
  …
  return app;
}
```

Because `items` lives in the closure, **each call to `createItemsApi()` gets a fresh, independent store**. That is what lets tests run in isolation without cross-contamination. A module-level array would leak state between tests.

---

## Chapter 2 — The order of checks

Every write handler should follow the same skeleton:

1. **Authenticate/authorise** (not needed here).
2. **Validate the shape** of the input → `400`.
3. **Check the state** (does it exist? does it clash?) → `404` / `409`.
4. **Perform** the change.
5. **Respond** with the right code and the resulting representation.

The order is deliberate. Telling a client "that id already exists" for a payload that was never valid wastes their time; fix the cheap, local problems first.

### 400 vs 404 vs 409

- **400**: the *request itself* is wrong (missing field, wrong type).
- **404**: the *target* doesn't exist.
- **409**: the request is fine but conflicts with *current state* (duplicate id).

---

## Chapter 3 — Task walkthroughs

### 3.1 List and create — `list-create`

`GET /items` returns `{ items: [...] }`; `POST /items` with `{ id, name }` creates an item and returns `201` with the item.

<details>
<summary>Walkthrough (spoiler)</summary>

```js
app.get('/items', (_req, res) => {
  res.status(200).json({ items: [...items] });   // copy!
});

app.post('/items', (req, res) => {
  const body = req.body || {};
  if (typeof body.id !== 'string' || !body.id.trim() ||
      typeof body.name !== 'string' || !body.name.trim()) {
    return res.status(400).json({ error: 'id and name are required strings' });
  }
  …
  const item = { id: body.id.trim(), name: body.name.trim() };
  items.push(item);
  return res.status(201).json(item);
});
```

Why each detail matters:

- **`[...items]` returns a copy.** If you send the live array, anything holding the response could mutate your internal store. Defensive copying is cheap insurance. (Objects inside are still shared; deep-copy if they can be changed by callers.)
- **`typeof … !== 'string'`** rejects numbers, arrays and objects, which a plain truthiness check lets through (`id: 123` is truthy).
- **`.trim()`** rejects whitespace-only values (`"   "`) and stores clean data.
- **`req.body || {}`** avoids a `TypeError` when no body was sent.

</details>

### 3.2 Duplicates — `duplicate-conflict`

Creating an item whose `id` already exists must return `409 Conflict`.

<details>
<summary>Walkthrough (spoiler)</summary>

```js
if (items.some((x) => x.id === body.id)) {
  return res.status(409).json({ error: 'Duplicate id' });
}
```

`Array.prototype.some` stops at the first match, so the check is `O(n)` in the worst case. For large collections you would index by id with a `Map` (or a unique database constraint) to get `O(1)`.

**A subtle bug to be aware of.** The reference stores the *trimmed* id but compares the *raw* `body.id`. So `"a"` exists, then a request with `" a"` passes the duplicate check (raw `" a"` ≠ `"a"`) and gets trimmed into a second `"a"`. The robust approach is to **normalise first, then compare and store the same value**:

```js
const id = body.id.trim();
const name = body.name.trim();
if (items.some((x) => x.id === id)) { /* 409 */ }
items.push({ id, name });
```

Normalise once, use the result everywhere. Real databases enforce this with a unique index, which is the only race-free guarantee when several requests arrive at once.

</details>

### 3.3 Update and delete — `update-delete-404`

`PUT /items/:id` replaces the name (`404` if unknown, `400` if the name is invalid). `DELETE /items/:id` removes it (`404` if unknown).

<details>
<summary>Walkthrough (spoiler)</summary>

```js
app.put('/items/:id', (req, res) => {
  const idx = items.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const name = req.body && req.body.name;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  items[idx] = { ...items[idx], name: name.trim() };
  return res.status(200).json(items[idx]);
});

app.delete('/items/:id', (req, res) => {
  const idx = items.findIndex((x) => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  items.splice(idx, 1);
  return res.status(200).json({ deleted: true });
});
```

Points to study:

- **`findIndex` returns `-1` for "not found".** Checking `if (!idx)` is a bug, because index `0` is falsy and the first item would be reported missing.
- **Which check first on PUT?** The reference checks existence (404) before validating the body (400). Either order is defensible; what matters is being consistent and documenting it. Checking existence first avoids leaking validation rules for resources the caller can't see.
- **Immutable-style update:** `{ ...items[idx], name }` builds a new object instead of mutating, preserving the `id` and any other fields.
- **`splice(idx, 1)`** removes exactly one element in place.
- **`200` with a body vs `204`:** `204 No Content` is also common for deletes. Pick one convention and document it; clients shouldn't have to guess.
- **`PUT` vs `PATCH`:** `PUT` means "replace the whole resource"; this endpoint only changes `name` and so behaves more like `PATCH`. In a stricter API you would require every updatable field with `PUT`.

</details>

---

## Chapter 4 — Idempotency check

| Call | Repeat it | Result |
| --- | --- | --- |
| `PUT /items/a {name:"X"}` | again | same state, same `200` ✔ |
| `DELETE /items/a` | again | first `200`, then `404` (state is the same: it's gone) ✔ |
| `POST /items {id:"a"…}` | again | first `201`, then `409` (state unchanged, so still safe) |

Idempotency is about the **server state** after N calls, not about getting an identical status code each time.

## Chapter 5 — Design notes

- Return the **resulting representation** from writes so clients needn't re-fetch.
- Keep error bodies in one shape (`{ error: '…' }`).
- Consider pagination (`?limit=&cursor=`) before `GET /items` returns thousands of rows.
- Use stable, opaque ids (UUIDs) rather than array positions; positions shift after deletes.
- Concurrency: in a real server two simultaneous `POST`s with the same id can both pass an in-memory check. Let the datastore's unique constraint be the source of truth.

## Chapter 6 — Pitfalls and self-check

- `if (!idx)` instead of `idx === -1`.
- Returning the internal array reference.
- Truthiness checks that accept numbers or arrays.
- Comparing un-normalised input but storing normalised input.
- Using `200` for creation or `404` for validation errors.
- Missing `return` after an early error response.

Questions:

1. Why does each `createItemsApi()` call need its own `items` array?
2. Which status would you return for `POST` with a valid body but an id that already exists?
3. Why is `DELETE` considered idempotent even though the second call returns `404`?

---

## What this simulation does NOT cover

- Persistence, transactions, and concurrency control.
- Pagination, filtering, sorting, ETags/conditional requests, and API versioning.
- Authentication, authorisation, and rate limiting.
