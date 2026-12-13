# API Auth: Bearer Tokens, Webhooks & SSE

- **Bearer Auth**: Parses `Authorization: Bearer <token>` and rejects invalid tokens with `401`.
- **Webhooks**: Verifies `x-webhook-signature` before trusting request bodies and returns `202 Accepted`.
- **Server-Sent Events (SSE)**: Uses `Content-Type: text/event-stream` and `data: ...\n\n` message framing.
