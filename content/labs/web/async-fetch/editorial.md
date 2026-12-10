## What you will learn

- Use `AbortController` to enforce hard timeouts on async requests.
- Retry only transient failures (`5xx` or network throws), never `4xx` client errors.
- Aggregate partial batch outcomes with `Promise.allSettled`.

## Common pitfalls

- Forgetting `clearTimeout(timer)` after a fast response completes.
- Retrying `400`/`404` responses, which fail deterministically every time.
