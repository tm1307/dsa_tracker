# State Machines, Debounce & Bounded Queues

Real frontend apps fail at the edges: bursty user input, unbounded parallel requests, and tangled boolean flags.

## 1. Debounce
A debounce timer resets on every call so `fn` runs only once after the user pauses for `waitMs`. Ideal for typeahead search boxes and window resize handlers.

## 2. Bounded FIFO Task Queue
A queue (`Array.push` / `Array.shift`) paired with an `active` counter caps how many async jobs run in parallel—classic producer-consumer concurrency control in JS.

## 3. Finite State Machine (FSM)
Replacing `{ loading, error, success }` booleans with a single `state` string and an explicit `on` transition map guarantees impossible states cannot exist.
