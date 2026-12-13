# AJAX, Fetch Client, URLs & CORS Headers

- **Query URL Builder**: Safely encodes values and strips `null`, `undefined`, and empty strings.
- **Fetch / AJAX Wrapper**: Merges default headers, serializes JSON, and turns non-2xx responses into errors with `err.status`.
- **CORS Headers**: Echoes only allowlisted origins with `Vary: Origin` so credentialed requests stay safe.
