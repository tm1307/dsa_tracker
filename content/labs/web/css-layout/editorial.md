## What you will learn

- Build a responsive card grid with **no media queries** using `repeat(auto-fit, minmax())`.
- Eliminate horizontal overflow at any viewport width.
- Pin a header with `position: sticky` and know why it sometimes silently fails.

---

## Chapter 1 — The mental model: boxes and the two layout engines

Every element is a box: **content → padding → border → margin**. Layout is about how those boxes are sized and placed.

- **Flexbox** is *one-dimensional*: items flow along a single axis (row or column) and you control distribution and alignment on that axis. Ideal for toolbars, nav bars, a row of buttons.
- **Grid** is *two-dimensional*: you define rows and columns and place items in them. Ideal for page structure and card galleries.

A reliable heuristic: if content should drive the layout, reach for flex; if the layout should drive the content, reach for grid.

---

## Chapter 2 — `box-sizing` and the overflow problem

By default (`content-box`), `width: 100%` plus `padding: 20px` makes the element **wider than its parent**. This is the single most common cause of the dreaded sideways scrollbar.

```css
*, *::before, *::after { box-sizing: border-box; }
```

With `border-box`, `width` includes padding and border, so `width: 100%` really means "fill the parent, no more".

Other sources of horizontal overflow to know:

| Cause | Fix |
| --- | --- |
| Fixed widths (`width: 1200px`) | `max-width: 1000px; width: 100%` |
| Long unbroken strings (URLs) | `overflow-wrap: anywhere` |
| Grid/flex children refusing to shrink | `min-width: 0` on the child |
| Wide images, tables, `<pre>` | `max-width: 100%`, or a scrolling wrapper |
| `100vw` widths | Avoid. `100vw` includes the scrollbar; use `100%` |

<details>
<summary>Task walkthrough: <code>no-overflow</code> (spoiler)</summary>

**Goal:** the page must never be wider than the viewport, at narrow and wide widths.

**Approach**

1. Add the universal `border-box` rule first. It fixes most cases on its own.
2. Replace any fixed `width` on the main wrapper with `width: 100%; max-width: 1000px; margin: 0 auto;`. The wrapper shrinks on phones and stops growing on desktops.
3. Keep padding on the wrapper so content never touches the screen edge.
4. Re-test at ~320px, the narrowest viewport you should realistically support.

**Why `margin: 0 auto` works:** with a definite `max-width`, the leftover horizontal space is split equally between the left and right auto margins, centring the block.

</details>

---

## Chapter 3 — Responsive grids without media queries

The key line:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
```

Read it right to left:

- `minmax(260px, 1fr)`: each column is **at least 260px** and at most an equal share of the free space.
- `repeat(auto-fit, …)`: "create as many columns as fit"; columns that would be empty are collapsed so the real items stretch to fill the row.
- `gap`: spacing between tracks, with no margin hacks and no extra space on the outer edges.

Result: 1 column on a phone, 2 on a tablet, 3-4 on a desktop, with zero breakpoints.

**`auto-fit` vs `auto-fill`.** Both create as many tracks as fit. With few items, `auto-fill` keeps the empty tracks (items stay at their minimum width and leave a gap on the right), while `auto-fit` collapses them (items stretch). For card galleries you usually want `auto-fit`.

**A robustness upgrade.** If the container can be narrower than 260px (tiny screens, narrow sidebars), the fixed minimum itself overflows. Guard it:

```css
grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
```

<details>
<summary>Task walkthrough: <code>grid-columns</code> (spoiler)</summary>

**Goal:** cards reflow into more or fewer columns as the viewport changes.

**Approach**

1. Put `display: grid` on the container that directly holds the cards (not on a wrapper further out).
2. Use `repeat(auto-fit, minmax(<min>, 1fr))`, choosing `<min>` as the narrowest width at which a card still looks good.
3. Set `gap` instead of margins.
4. Verify by resizing: the column count should step up and down smoothly.

**Common mistake:** `repeat(3, 1fr)` always has three columns. On a phone each is ~100px wide. That is a fixed layout, not a responsive one.

</details>

---

## Chapter 4 — Sticky positioning

```css
.topbar { position: sticky; top: 0; }
```

A sticky element behaves like a normal element until it would scroll past the `top` offset, then it "sticks". Three conditions must hold, and failing any of them is the usual reason it "doesn't work":

1. **A `top` (or `bottom`/`left`/`right`) value must be set.** Without one, sticky does nothing.
2. **No ancestor between the element and the scrolling container may have `overflow: hidden | auto | scroll`.** That ancestor becomes the sticky element's scroll container, and it usually doesn't scroll.
3. **The sticky element must have room to travel.** It can only stick within its parent. If the parent is exactly as tall as the header, there is nowhere to stick.

Extra polish: add `z-index` so scrolled content passes *under* the header, and give it a solid `background` (otherwise text shows through).

Flex tip for the header contents: `display: flex; align-items: center; justify-content: space-between;` puts the logo on the left and actions on the right.

<details>
<summary>Task walkthrough: <code>sticky-header</code> (spoiler)</summary>

**Goal:** the header stays visible while the page scrolls.

**Approach**

1. `position: sticky; top: 0;` on the header element.
2. Make sure it is a direct child of a tall container (usually `<body>`) with no `overflow` set on ancestors.
3. Add a background colour so content scrolling beneath does not bleed through.
4. If it still doesn't stick, walk up the ancestors in devtools and look for `overflow`.

**Sticky vs fixed:** `fixed` removes the element from flow (content jumps up beneath it and you must add padding to compensate). `sticky` keeps its space in flow, which is usually what you want.

</details>

---

## Chapter 5 — Putting it together

The complete mental checklist for a responsive page shell:

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
.wrap  { width: 100%; max-width: 1000px; margin: 0 auto; padding: 20px; }
.cards { display: grid; gap: 16px;
         grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
.topbar { position: sticky; top: 0; }
```

Four ideas (border-box, fluid-but-capped wrapper, intrinsic grid, sticky header) cover a surprising share of real-world layouts.

## Chapter 6 — Pitfalls and self-check

- Setting `height: 100vh` on mobile. The URL bar makes `vh` taller than the visible area; prefer `min-height: 100dvh`.
- Percentage padding or margin is relative to the parent's **width**, even for top and bottom.
- Using `margin` for gaps inside flex/grid (use `gap`).
- Forgetting that `fr` units distribute *free* space, so a min-content-wide item can still force a column wider than expected (`min-width: 0` or `minmax(0, 1fr)`).

Questions to test yourself:

1. Why does `width: 100%` plus padding overflow under `content-box`?
2. What changes if you swap `auto-fit` for `auto-fill` with only two cards?
3. Why would `position: sticky` fail inside a parent with `overflow: hidden`?

---

## What this simulation does NOT cover

- Container queries, subgrid, and logical properties.
- Browser-specific rendering differences (Safari sticky/dvh quirks).
- Print stylesheets, dark mode, and reduced-motion preferences.
