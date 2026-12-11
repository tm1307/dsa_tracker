## What you will learn

- Structure a page with landmark elements so screen-reader users can jump straight to what they need.
- Give every form control a real, programmatically associated label.
- Choose a native `<button>` over a clickable `<div>`, and understand exactly what you get for free.

---

## Chapter 1 — Why semantics matter

A browser builds two trees from your HTML: the **DOM** that drives visuals, and the **accessibility tree** that assistive technology reads. Every element contributes a *role* (what it is), a *name* (what it is called) and a *state* (checked, expanded, disabled…). Semantic HTML fills in all three automatically; `<div>` and `<span>` contribute none.

Two practical consequences:

1. **Screen-reader users navigate by structure, not by reading top to bottom.** They pull up a list of landmarks, headings, links, or form fields and jump. If your page has none, there is nothing to jump to.
2. **Keyboard users depend on native behaviour.** Focus order, Enter/Space activation and `:focus-visible` rings come with the right element. Re-creating them by hand is where most accessibility bugs are born.

> Rule of thumb (the "first rule of ARIA"): if a native element already does the job, use it. ARIA only *describes* behaviour; it never adds it.

---

## Chapter 2 — Landmarks

Landmarks are the large regions of a page. HTML5 gives each one an element with an implicit ARIA role:

| Element | Role | Use it for |
| --- | --- | --- |
| `<header>` (direct child of `<body>`) | `banner` | Site-wide logo, title, top-level actions |
| `<nav>` | `navigation` | A block of navigation links |
| `<main>` | `main` | The unique primary content of the page |
| `<aside>` | `complementary` | Related but secondary content |
| `<footer>` (direct child of `<body>`) | `contentinfo` | Copyright, legal links |
| `<section aria-label="…">` / `<form aria-label="…">` | `region` / `form` | Named regions worth jumping to |

Key points:

- **Exactly one `<main>`** per page. It is the target of "skip to content" shortcuts.
- **Label repeated landmarks.** If a page has a primary and a footer `<nav>`, give each an `aria-label` ("Primary", "Footer") so they are distinguishable in the landmark list.
- **Don't wrap everything.** Landmarks are for *large* regions. Ten nested landmarks are as unusable as none.
- A `<header>` or `<footer>` *inside* an `<article>` or `<section>` is scoped to that element and is **not** a page-level banner/contentinfo landmark.
- Headings are a second navigation layer: one `<h1>`, then `<h2>`/`<h3>` in order. Never pick a heading level for its font size; style with CSS.

<details>
<summary>Task walkthrough: <code>landmarks</code> (spoiler)</summary>

**Goal:** replace a pile of anonymous `<div>`s with a meaningful skeleton.

**Approach**

1. Identify the regions by purpose: site title/branding → `header`; link group → `nav`; the page's unique content → `main`; trailing legal text → `footer`.
2. Swap the wrapper elements. Keep inner markup and classes as they are; this is a refactor, not a redesign.
3. Put the page's `<h1>` inside `<main>` (or the header, if it is the site title and `main` has its own `<h1>`), and make sure only one `<h1>` exists.
4. If you end up with two `<nav>` elements, add distinct `aria-label`s.

**Skeleton**

```html
<header>…</header>
<nav aria-label="Primary">…</nav>
<main>
  <h1>Page title</h1>
  …
</main>
<footer>…</footer>
```

</details>

---

## Chapter 3 — Form labels and accessible names

Every input, select and textarea needs an **accessible name**. The browser computes it in a fixed order of precedence, simplified here:

1. `aria-labelledby` (points at other elements by id)
2. `aria-label` (a string on the element)
3. The native label: `<label for="id">` or a wrapping `<label>`
4. `title`, then `placeholder` (last-resort fallbacks, avoid relying on them)

**Use `<label>`.** It also enlarges the click target (clicking the text focuses the input), which helps motor-impaired users and anyone on a phone.

```html
<!-- Explicit association: for/id must match exactly -->
<label for="email">Email address</label>
<input id="email" name="email" type="email" autocomplete="email" required />

<!-- Implicit association: input nested inside the label -->
<label>Email address <input name="email" type="email" /></label>
```

Common traps:

- **Placeholder is not a label.** It vanishes as soon as you type, often fails contrast, and is not reliably announced.
- **A `for` that points at a non-existent id** silently does nothing. Check for typos and duplicate ids.
- **Visually hidden labels are fine** (use a `.sr-only` utility class) when design hides the text, but `display: none` removes the label from the accessibility tree too.
- Group related controls (radios, checkboxes) with `<fieldset>` + `<legend>`, so the question is announced with each option.
- Associate hints and errors with `aria-describedby="email-hint email-error"` so they are read after the name, and set `aria-invalid="true"` on invalid fields.
- Use the right `type` and `autocomplete` values; they bring the correct mobile keyboard and autofill for free.

<details>
<summary>Task walkthrough: <code>form-labels</code> (spoiler)</summary>

**Goal:** make each field in the form announce a meaningful name.

**Approach**

1. List every `<input>`, `<select>` and `<textarea>` in the form.
2. For each one, ensure it has a unique `id`, and add a `<label for="that-id">` containing visible text that describes the *purpose* of the field ("Email address", not "Field 1").
3. If two fields share an id (copy-paste is the usual cause), fix the duplicate first. The browser only honours the first match.
4. Replace any placeholder-only fields with a label; keep the placeholder only as an *example* of format.

**Self-check:** click each label's text. The matching input should receive focus. If it doesn't, the association is broken.

</details>

---

## Chapter 4 — Native buttons vs clickable divs

Compare what you get from each:

| Capability | `<button type="button">` | `<div onclick>` |
| --- | --- | --- |
| Reachable with <kbd>Tab</kbd> | yes | no (needs `tabindex="0"`) |
| Activates on <kbd>Enter</kbd> and <kbd>Space</kbd> | yes | no (you write key handlers) |
| Announced as "button" | yes | no (needs `role="button"`) |
| Disabled state removes it from focus order | yes (`disabled`) | no (you reimplement it) |
| Default focus ring and `:active` styles | yes | no |

The "div button" therefore needs `role`, `tabindex`, two key handlers and state management just to *match* what one native tag gives you, and it is still usually worse.

Details worth knowing:

- **Always set `type`.** A `<button>` inside a `<form>` defaults to `type="submit"`. A button meant for UI behaviour should be `type="button"` or it will submit the form.
- **Link vs button:** if it *navigates* to a URL, it is an `<a href>`. If it *does something* on the current page, it is a `<button>`.
- Style freely. Resetting `background`, `border` and `font` is enough to make a button look like anything. Do **not** remove the focus outline without providing a visible replacement.
- Toggle buttons expose state with `aria-pressed="true|false"`; disclosure buttons use `aria-expanded` plus `aria-controls`.

<details>
<summary>Task walkthrough: <code>native-button</code> (spoiler)</summary>

**Goal:** convert a clickable `<div>`/`<span>` into a real control without breaking behaviour.

**Approach**

1. Change the element to `<button type="button">`.
2. Move the visible text inside it; keep the original class so styling survives.
3. Delete the now-redundant `role`, `tabindex` and keyboard handler, since keeping them only adds noise and sometimes double-fires events.
4. Add a CSS reset if the default button chrome clashes with the design.

**Self-check:** put the mouse aside and operate the control using only <kbd>Tab</kbd> and <kbd>Enter</kbd>/<kbd>Space</kbd>.

</details>

---

## Chapter 5 — Pitfalls checklist

- Multiple `<main>` elements, or none.
- Heading levels chosen by size (`<h4>` straight after `<h1>`).
- Icon-only buttons with no name. Add visible text, `aria-label`, or visually hidden text.
- Images with missing `alt`. Informative images need a description; purely decorative ones need `alt=""`.
- `aria-label` on a `<div>` with no role. It is ignored for generic elements.
- Using ARIA to "fix" an element that should simply have been a different tag.
- Colour as the only error indicator. Pair it with text.

## Chapter 6 — Self-check questions

1. Why is `placeholder` a poor substitute for `<label>`?
2. What does a screen-reader user lose if a page has no `<main>`?
3. A `<button>` inside a `<form>` has no `type`. What happens when it is clicked?
4. When should you use `aria-labelledby` rather than `<label>`?

---

## What this simulation does NOT cover

- Real screen reader output (NVDA, JAWS, VoiceOver) and its quirks between browsers.
- Colour-contrast, motion and zoom/reflow requirements from WCAG.
- Complex widgets (comboboxes, dialogs, tabs) and their ARIA authoring patterns.
