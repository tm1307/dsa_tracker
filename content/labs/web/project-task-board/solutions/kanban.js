function createKanbanBoard() {
  const VALID_COLS = new Set(['todo', 'doing', 'done']);
  const tasks = [];
  let seq = 0;

  return {
    addTask(title, column = 'todo') {
      const col = VALID_COLS.has(column) ? column : 'todo';
      seq += 1;
      const task = { id: 't_' + seq, title: String(title || '').trim(), column: col };
      tasks.push(task);
      return task;
    },
    moveTask(id, targetCol) {
      if (!VALID_COLS.has(targetCol)) return false;
      const found = tasks.find((t) => t.id === id);
      if (!found) return false;
      found.column = targetCol;
      return true;
    },
    filterTasks(opts = {}) {
      let out = tasks.slice();
      if (opts.column) {
        out = out.filter((t) => t.column === opts.column);
      }
      const q = String(opts.query || '')
        .trim()
        .toLowerCase();
      if (q) {
        out = out.filter((t) => t.title.toLowerCase().includes(q));
      }
      return out;
    },
    getStats() {
      const counts = { todo: 0, doing: 0, done: 0 };
      for (const t of tasks) counts[t.column] += 1;
      const total = tasks.length;
      return {
        ...counts,
        total,
        completionPct: total > 0 ? Math.round((counts.done / total) * 100) : 0,
      };
    },
  };
}

module.exports = { createKanbanBoard };
