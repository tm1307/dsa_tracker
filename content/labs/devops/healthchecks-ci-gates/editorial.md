## What you will learn

- Distinguish **liveness** (`/healthz`) from **readiness** (`/readyz`) probes in Kubernetes and cloud load balancers.
- Prevent cascading restart storms when a downstream database blips.
- Instrument lightweight request and drain metrics on `/metrics`.
- Implement **graceful draining** (`POST /drain`) for zero-downtime rolling deployments.

---

## Chapter 1 — Liveness vs Readiness (The #1 Probe Mistake)

Many teams put `SELECT 1` (database check) inside `/healthz` (their liveness probe). That causes a **cascading outage**:
1. Database has a 5-second hiccup.
2. Every pod's liveness probe fails -> Kubernetes **kills and restarts all pods simultaneously**.
3. When the DB recovers, cold-starting pods slam it with reconnect storms.

Instead, separate the two concerns:

| Probe | Question Answered | On Failure |
| --- | --- | --- |
| **Liveness** (`/healthz`) | Is the process deadlocked/crashed? | Orchestrator **restarts** the container |
| **Readiness** (`/readyz`) | Can this pod serve traffic right now? | Load balancer **stops routing** new requests to it |

---

## Chapter 2 — Zero-Downtime Draining

During a deploy, an instance shouldn't just vanish mid-request:
1. Orchestrator triggers drain (`SIGTERM` / `POST /drain`).
2. `draining = true` -> `/readyz` immediately returns **503**, while `/healthz` stays **200**.
3. Load balancer removes the pod from its backend pool.
4. In-flight requests finish cleanly before the process exits.

---

## Chapter 3 — Middleware Order & Metrics

In Express-style routers, middleware registered with `app.use(...)` runs in declaration order. Placing the request counter **before** route handlers ensures every endpoint (`/healthz`, `/readyz`, `/metrics`) is counted consistently.

---

## Chapter 4 — Pitfalls & Self-Check

- **Checking external APIs in `/healthz`**: Turns a third-party outage into a full fleet restart.
- **Returning 200 on `/readyz` during shutdown**: Causes 502 Bad Gateway errors for users during every deploy.

**Self-check questions:**
1. Why should `/healthz` stay `200` even when `draining === true`?
2. What HTTP status code should `/readyz` return when `deps.dbOk === false`?
