function createKanbanBoard() {
  // TODO: implement addTask, moveTask, filterTasks, getStats
  return {
    addTask: () => null,
    moveTask: () => false,
    filterTasks: () => [],
    getStats: () => ({ todo: 0, doing: 0, done: 0, total: 0, completionPct: 0 }),
  };
}

module.exports = { createKanbanBoard };
