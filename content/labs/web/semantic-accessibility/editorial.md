## What you will learn

- Use `<header>`, `<nav>`, and `<main>` to expose clear page regions.
- Connect every form input to a visible `<label>` using matching `for` and `id` attributes.
- Prefer native `<button>` over clickable `<div>` elements so keyboard users can focus and activate actions naturally.

## Common pitfalls

- Putting multiple `<main>` landmarks on a single page without `hidden`.
- Using `placeholder` text instead of a real `<label>`.
- Attaching `onclick` to a `<div>` without `tabindex` or keyboard listeners.

## Cheat sheet

- `<nav aria-label="Primary">` — named navigation region.
- `<label for="email">Email</label><input id="email" type="email" />` — explicit association.
- `<button type="submit">Subscribe</button>` — keyboard-ready control.
