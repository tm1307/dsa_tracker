function renderItems(items) {
  const list = document.getElementById('taskList');
  list.innerHTML = items.map((item) => `<li><span>${item.title}</span></li>`).join('');
}

function initTaskApp(initialItems) {
  renderItems(initialItems);
}

window.renderItems = renderItems;
window.initTaskApp = initTaskApp;
