## What you will learn

- Build DOM nodes with `document.createElement` and `textContent` so untrusted text cannot execute scripts.
- Delegate click handling from a single parent container (`closest('button[data-id]')`).
- Keep ARIA state (`aria-pressed`) in sync with underlying item state.

## Common pitfalls

- Using `element.innerHTML += ...` inside loops (both slow and XSS-prone).
- Attaching new click listeners on `#taskList` every time `renderItems` runs.
