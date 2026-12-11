## What you will learn

- Bound collection responses with `page` and `limit` pagination.
- Reduce origin load using `Cache-Control`, `ETag`, and `304 Not Modified`.
- Protect services from traffic spikes with `429 Too Many Requests` and `Retry-After`.

---

## Chapter 1 — Why Pagination Is Mandatory

Returning an entire table from `GET /items` works with 20 rows and crashes your API at 200,000 rows. Offset pagination (`page` + `limit`) bounds both memory and serialization time:

```js
const page = Math.max(1, Number(req.query.page || 1));
const limit = Math.max(1, Number(req.query.limit || 10));
const start = (page - 1) * limit;
```

---

## Chapter 2 — HTTP Caching with `Cache-Control` & `ETag`

- `Cache-Control: public, max-age=60` lets browsers and CDNs reuse the response for 60 seconds without hitting your server.
- `ETag: '"v1"'` lets clients revalidate stale caches via `If-None-Match`: if the version hasn't changed, return `304 Not Modified` with no payload.

---

## Chapter 3 — Rate Limiting & `429 Too Many Requests`

When a single client (`x-client-id` or IP) exceeds `maxRequests` in a window, reject fast **before** hitting database queries:
- Return HTTP `429`.
- Include `Retry-After: 60` so well-behaved clients back off instead of retrying in a tight loop.
