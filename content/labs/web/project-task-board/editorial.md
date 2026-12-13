# Project: Kanban Task Board Engine

Build the complete state engine behind a Trello/Linear-style board:
- `addTask(title, column)` creates validated tasks.
- `moveTask(id, targetCol)` enforces valid workflow columns.
- `filterTasks({ column, query })` powers search + column views.
- `getStats()` derives live progress percentages without stale counters.
