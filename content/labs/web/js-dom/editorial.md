## What you will learn

- Render untrusted data into the DOM **without** creating an XSS hole.
- Filter a list from a search box while keeping a single source of truth for state.
- Attach one delegated click listener instead of one per item.
- Make initialisation safe to call more than once.

---

## Chapter 1 — The shape of the app

The lab is a tiny task list with three moving parts:

```
 state (array of {id,title,done})
        │
   draw()  ← search input, click toggles
        │
 renderItems(visibleSubset)  →  <ul id="taskList">
```

The pattern that keeps this sane is **state → render**: user actions change the state, then one function redraws the view from that state. You never patch the DOM by hand in ten different places.

---

## Chapter 2 — Safe rendering

The tempting, **dangerous** version:

```js
list.innerHTML = items.map(i => `<li>${i.title}</li>`).join('');
```

If `title` is `<img src=x onerror=alert(1)>`, the browser parses it as HTML and runs the handler. That is **cross-site scripting (XSS)**. Titles often come from users, URLs or APIs, so treat them as hostile.

The safe version builds nodes and assigns text:

```js
const li = document.createElement('li');
const btn = document.createElement('button');
btn.type = 'button';
btn.textContent = item.title;   // text, never parsed as HTML
li.appendChild(btn);
list.appendChild(li);
```

Rules to remember:

| API | Parses HTML? | Use for untrusted data? |
| --- | --- | --- |
| `textContent` | no | yes |
| `setAttribute` / `dataset` | no | yes (for attribute values) |
| `innerHTML`, `insertAdjacentHTML` | **yes** | no, unless sanitised |
| `replaceChildren()` | n/a | yes, clears and replaces in one step |

`list.replaceChildren()` (no arguments) clears a container without the `innerHTML = ''` habit, and avoids touching the HTML parser at all.

<details>
<summary>Task walkthrough: <code>safe-render</code> (spoiler)</summary>

**Goal:** `renderItems(items)` must display titles literally, even if they contain markup.

**Approach**

1. Grab `#taskList` and call `replaceChildren()` to wipe the previous render. This makes the function idempotent: calling it twice doesn't duplicate rows.
2. For each item create `li` → `button`, set `type="button"`, set `dataset.id = String(item.id)`, and `textContent = item.title`.
3. Reflect state accessibly: `aria-pressed="true|false"` from `item.done`.
4. Append the nodes.

**Why `dataset.id` matters:** it carries the identity of the row *in the DOM* so the click handler (Chapter 4) can find the matching data object later without closures per row.

</details>

---

## Chapter 3 — Filtering with a single source of truth

Keep the full list in memory (`currentItems`) and **derive** what is visible each time. Never delete rows from the DOM to "filter"; you would lose them.

```js
const q = input.value.trim().toLowerCase();
const visible = q
  ? currentItems.filter(i => i.title.toLowerCase().includes(q))
  : currentItems;
renderItems(visible);
```

Details that separate a robust solution from a fragile one:

- **Normalise both sides** (`trim()` + `toLowerCase()`), or "Graph" will not match "graphs".
- **Handle the empty query** by showing everything.
- **Copy the incoming array** on init (`initialItems.map(x => ({ ...x }))`). Otherwise toggling `done` mutates the caller's objects. This is a classic hidden coupling bug.
- Complexity is `O(n)` per keystroke, which is fine for hundreds of rows. For thousands, debounce the input and/or virtualise the list.

Prefer `addEventListener('input', …)` in real apps. The reference solution assigns `input.oninput`, which is idempotent by construction (re-assigning replaces the previous handler) and so is safe if `initTaskApp` runs twice.

<details>
<summary>Task walkthrough: <code>filter-list</code> (spoiler)</summary>

**Goal:** typing in `#searchInput` narrows the visible tasks; clearing it restores all.

**Approach**

1. Store the full data in module-level state on init.
2. Write a `draw()` that reads the query, filters, and calls `renderItems`.
3. Wire `draw` to the input's `input` event and call it once at the end of init so the first paint matches the current query.

**Test it mentally:** query `"  GRA "` → trimmed and lower-cased → `"gra"` → matches "Graphs".

</details>

---

## Chapter 4 — Event delegation

One listener per button works until the list re-renders: every redraw destroys the buttons and their listeners, and you re-attach thousands of them. Instead, attach **one** listener to the stable parent and let clicks **bubble** up to it.

```js
list.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-id]');
  if (!btn) return;                       // click on padding/li/etc.
  const item = currentItems.find(x => String(x.id) === btn.dataset.id);
  if (!item) return;
  item.done = !item.done;
  draw();                                 // state → render
});
```

Why each line matters:

- `ev.target` may be a child of the button (an icon, a `<span>`). `closest()` walks *up* to the button, so the handler works regardless of where inside it you click.
- `dataset` values are always **strings**, so compare with `String(x.id)`. `1 === '1'` is `false`, which is the most common reason a toggle "does nothing".
- Toggle the **data**, then re-render. The DOM follows state; `aria-pressed` updates automatically because `renderItems` derives it from `done`.

**Guarding against double registration.** If `initTaskApp` is called twice (tests, hot reload, re-mount) a naive `addEventListener` would register two handlers, and each click would toggle twice, i.e. a no-op. The reference solution marks the list with `dataset.delegated = '1'` and skips re-attaching.

<details>
<summary>Task walkthrough: <code>delegate-toggle</code> (spoiler)</summary>

**Goal:** clicking a task toggles its `done` state and updates `aria-pressed`, even after the list re-renders or init runs again.

**Approach**

1. Attach the click listener to `#taskList` once (guarded by a flag).
2. Resolve the clicked button with `closest('button[data-id]')`.
3. Look the item up by id (string compare), flip `done`, call `draw()`.

**Edge cases to test:** clicking the gap between rows (no button → ignore); toggling while a filter is active (the toggle must still apply to the full data array, not to the filtered copy).

</details>

---

## Chapter 5 — Design notes and trade-offs

- **Full re-render vs keyed diffing.** Rebuilding the whole `<ul>` is simple and correct. Frameworks add diffing to preserve focus, scroll position and animations. Here, note that re-rendering a clicked button loses keyboard focus. In a real app you would restore it (`btn.focus()` after draw) or update the one node in place.
- **Expose only what's needed.** The solution wraps state in an IIFE and publishes two functions on `window`, avoiding leaked globals.
- **Accessibility:** toggles are real `<button>` elements, so keyboard support is free; `aria-pressed` communicates state.

## Chapter 6 — Pitfalls and self-check

- Using `innerHTML` with template strings (XSS).
- Comparing number ids with `dataset` strings.
- Mutating the array you were passed.
- Forgetting to call `draw()` once after wiring, so the list is blank until the first keystroke.
- Attaching per-row listeners inside the render loop.

Questions:

1. Which is safe for a hostile string: `textContent` or `innerHTML`? Why?
2. Why does `closest()` beat checking `ev.target.tagName`?
3. What bug appears if init registers the delegated listener twice?

---

## What this simulation does NOT cover

- Sanitising when you genuinely need to render rich HTML (DOMPurify, Trusted Types, CSP).
- Virtual DOM / reactive frameworks and their reconciliation algorithms.
- Focus management and live-region announcements after dynamic updates.
