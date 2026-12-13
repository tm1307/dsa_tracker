# Observable Store & Memoized Selectors

State libraries like Redux, Zustand, and Signals are built from a few crisp primitives:

- **Pub/Sub Store**: A `Set` of listener callbacks gives O(1) subscribe and unsubscribe.
- **Memoized Selector**: Caches the last computation using shallow `===` checks on arguments.
- **LRU Cache**: Leverages JavaScript `Map` insertion ordering for O(1) `get`, `set`, and eviction.
