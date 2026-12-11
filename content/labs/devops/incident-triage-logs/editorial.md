## What you will learn

- Apply the **Four Golden Signals** (Latency, Traffic, Errors, Saturation) during live incident triage.
- Slice structured ingress logs with `grep`, `cut`, `sort`, `uniq -c`, and `wc -l` in under 30 seconds.
- Quantify blast radius by ranking failing upstream services.
- Preserve raw evidence before log rotation or pod restarts wipe it.

---

## Chapter 1 — The SRE Triage Mindset

When a pager fires, your first goal is **not** to read the entire codebase — it is to **narrow the blast radius**:

1. **Detect**: Which signal spiked? (Error rate? p99 latency? Saturation?)
2. **Isolate**: Is it one service (`pay-svc`), one region, or global?
3. **Mitigate**: Rollback, drain traffic, or scale up — restore SLO first.
4. **Preserve & Post-Mortem**: Archive logs and metrics before restarting unhealthy containers.

---

## Chapter 2 — Filtering 5xx Noise from 2xx Traffic

Ingress logs contain mostly healthy `200` lines. Isolating `5xx` lines immediately gives you the failing slice:

```bash
mkdir -p incident/archive
grep ' 50' ingress.log > incident/errors_5xx.log
```

**Why include leading space `' 50'`?** Matching `'50'` without a space could accidentally match timestamps (`10:00:50Z`) or latencies (`50ms`). Anchoring on `' 50'` targets the status column cleanly.

---

## Chapter 3 — Pinpointing the Culprit Service

Once `errors_5xx.log` is isolated, count errors per service:

```bash
cut -d ' ' -f 2 incident/errors_5xx.log | sort | uniq -c | sort -rn > incident/by_service.txt
```

Pipeline breakdown:
- `cut -d ' ' -f 2`: Extracts the 2nd space-delimited field (service name).
- `sort`: Groups identical service names together (required because `uniq` only collapses **adjacent** duplicates).
- `uniq -c`: Counts consecutive occurrences (`3 pay-svc`, `1 auth-svc`).
- `sort -rn`: Sorts numerically in reverse so the worst offender is at the top.

---

## Chapter 4 — Quantifying Impact & Preserving Evidence

```bash
cat incident/errors_5xx.log | wc -l > incident/total_errors.txt
cp ingress.log incident/archive/ingress.bak
```

Always copy raw logs to an archive before restarting services or rotating logs. Ephemeral containers lose `/var/log` on termination.

---

## Chapter 5 — Pitfalls & Self-Check

- **Forgetting `sort` before `uniq -c`**: `uniq` will undercount interleaved services.
- **Restarting pods before capturing logs**: You fix the symptom temporarily and lose the root cause.
- **Over-broad `grep` patterns**: `grep 500` can match request IDs or byte counts; anchor on delimiters.

**Self-check questions:**
1. Why must `sort` run before `uniq -c`?
2. What is the difference between `502 Bad Gateway`, `503 Service Unavailable`, and `504 Gateway Timeout`?
3. Why should you archive raw logs before mitigating by restarting a service?
