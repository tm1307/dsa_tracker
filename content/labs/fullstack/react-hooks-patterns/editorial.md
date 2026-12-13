# React Internals: Hooks, Reducer & Prop Diff

- **Hook Slots**: React stores state in an ordered array per component fiber and resets the cursor on each render.
- **Reducer**: Pure `(state, action) => nextState` transitions scale better than scattered setters.
- **Prop Diffing**: Emits only changed/added keys (`set`) and removed keys (`remove`) to minimize DOM mutations.
