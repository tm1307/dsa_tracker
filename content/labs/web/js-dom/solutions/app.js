(() => {
  let currentItems = [];

  function renderItems(items) {
    const list = document.getElementById('taskList');
    list.replaceChildren();
    for (const item of items) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.id = String(item.id);
      btn.setAttribute('aria-pressed', item.done ? 'true' : 'false');
      btn.textContent = item.title;
      li.appendChild(btn);
      list.appendChild(li);
    }
  }

  function initTaskApp(initialItems) {
    currentItems = initialItems.map((x) => ({ ...x }));
    const input = document.getElementById('searchInput');
    const list = document.getElementById('taskList');

    const draw = () => {
      const q = (input?.value || '').trim().toLowerCase();
      const visible = q
        ? currentItems.filter((item) => item.title.toLowerCase().includes(q))
        : currentItems;
      renderItems(visible);
    };

    if (input) {
      input.oninput = draw;
    }

    if (list && !list.dataset.delegated) {
      list.dataset.delegated = '1';
      list.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-id]');
        if (!btn) return;
        const target = currentItems.find((x) => String(x.id) === btn.dataset.id);
        if (!target) return;
        target.done = !target.done;
        draw();
      });
    }

    draw();
  }

  window.renderItems = renderItems;
  window.initTaskApp = initTaskApp;
})();
