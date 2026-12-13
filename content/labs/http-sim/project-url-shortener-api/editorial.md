# Project: Production URL Shortener API

Build a classic backend system end-to-end:
- `POST /shorten` validates URL schemes (`http://` / `https://`) and generates a short code.
- `GET /:code` responds with `302 Found` + `Location` header while incrementing clicks.
- `GET /stats/:code` exposes `{ url, clicks }`.
