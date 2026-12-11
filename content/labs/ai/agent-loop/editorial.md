## What you will learn

- What an LLM **agent** really is: a loop around a model, tools, and a transcript.
- Parse model output **defensively**, because models do not always return valid JSON.
- Bound the loop so it always terminates, and recover gracefully when a tool fails.

---

## Chapter 1 — Agent = model + tools + loop

A plain model call is one question, one answer. An **agent** lets the model act in steps: decide to call a tool (search, calculator, database), see the result, then decide what to do next. The popular pattern is often called **ReAct** (reason + act):

```
Goal ─► ┌───────────────────────────────────────────┐
        │ 1. model reads transcript, picks an action │
        │ 2. if "final"  → return the answer         │ ◄─ repeat up to maxSteps
        │ 3. if "tool"   → run it, append observation│
        └───────────────────────────────────────────┘
```

The model **never executes anything**. It only emits text describing what it wants (`{"action":"tool","tool":"calc","input":"2+3"}`). Your code decides whether and how to run it. This separation is the foundation of agent safety: all authority lives in the host program.

In the lab, `mockLlm(transcript, toolNames)` is a deterministic stand-in: it asks for a tool the first time and returns a final answer once it sees an `Observation:` line in the transcript.

---

## Chapter 2 — Defensive parsing

Model output is untrusted input. It can be invalid JSON, wrapped in markdown fences, missing fields, or the wrong type. A single uncaught `JSON.parse` exception would crash your whole agent.

```js
function parseAction(raw) {
  try {
    const parsed = JSON.parse(String(raw || ''));
    if (!parsed || typeof parsed !== 'object' || typeof parsed.action !== 'string') {
      return { action: 'error', message: 'Invalid action JSON' };
    }
    return parsed;
  } catch {
    return { action: 'error', message: 'Invalid action JSON' };
  }
}
```

Principles:

- **Never throw from the parser.** Convert every failure into a well-formed value (`{ action: 'error', … }`) so the loop continues to function normally.
- **Validate shape, not just syntax.** `JSON.parse('null')`, `'42'` and `'"hi"'` are all valid JSON and none are valid actions. Check that you got an object with a string `action`.
- `String(raw || '')` handles `undefined`/`null` so that `JSON.parse` receives a string.
- The error action carries a **message** that is fed back to the model, giving it a chance to correct itself on the next step.

In production, you would also strip code fences, accept a JSON-schema-constrained "structured output" mode when the provider supports it, and retry once with a stricter reminder (the lab's `/api/ai` handler does exactly that).

<details>
<summary>Task walkthrough: <code>parse-action</code> (spoiler)</summary>

**Goal:** `parseAction` returns a valid action object for good JSON and `{ action: 'error', message }` for everything else.

**Approach**

1. Wrap `JSON.parse` in `try/catch`.
2. After parsing, reject non-objects, `null`, and objects whose `action` isn't a string.
3. Return the parsed object untouched on success.

**Inputs to test mentally:** `'{"action":"final","answer":"x"}'` (ok), `'not json'` (error), `'null'` (error), `'{"action":5}'` (error), `''` (error).

</details>

---

## Chapter 3 — Bounded loops

An unbounded `while (true)` agent is a bug that costs money: a confused model can call tools forever. Always have a **step budget**:

```js
for (let step = 0; step < maxSteps; step++) {
  const raw = mockLlm(transcript, toolNames);
  const act = parseAction(raw);
  if (act.action === 'final') {
    return { status: 'done', answer: String(act.answer || ''), steps: step + 1 };
  }
  // …otherwise handle tool / error and continue
}
return { status: 'max_steps', answer: '', steps: maxSteps };
```

Details:

- `steps: step + 1` because `step` is zero-based, so finishing on the first iteration used **1** step.
- The two exit paths return **distinct statuses** (`done` vs `max_steps`) so callers can tell success from "gave up". Never return a fake answer when the budget is exhausted.
- The **transcript** is the agent's memory. Each iteration appends an `Observation:` line, so the next model call sees what happened. Without this, the model would repeat the same action forever.
- Other budgets worth having in real systems: wall-clock time, total tokens, number of tool calls per tool, and cost.

<details>
<summary>Task walkthrough: <code>bounded-loop</code> (spoiler)</summary>

**Goal:** the loop stops with `done` as soon as a final action arrives, and with `max_steps` when it doesn't within `maxSteps`.

**Approach**

1. `for` loop up to `maxSteps`.
2. Call the model with the current transcript; parse the result.
3. On `final`, return immediately with `steps: step + 1`.
4. On `tool`, run it and append an observation (next chapter).
5. After the loop, return `max_steps`.

**Test a never-finishing model:** with `maxSteps = 3`, a model that always asks for a tool must produce `{ status: 'max_steps', steps: 3 }` and never hang.

</details>

---

## Chapter 4 — Calling tools safely and recovering from errors

Tools fail: unknown names, bad arguments, timeouts, exceptions. The key idea is to **turn failures into observations** rather than crashing, so the model can adapt ("that tool doesn't exist, I'll try another").

```js
const fn = toolsMap[act.tool];
let obs;
if (typeof fn !== 'function') {
  obs = `Error: unknown tool "${act.tool}"`;
} else {
  try {
    obs = String(await fn(act.input));
  } catch (err) {
    obs = `Error: ${err && err.message ? err.message : String(err)}`;
  }
}
transcript += `\nObservation: ${obs}`;
```

Why it is written this way:

- **Look the tool up in an allow-list** (`toolsMap`). Never `eval` a name or call `globalThis[act.tool]`. The model can only invoke what you explicitly registered.
- `typeof fn !== 'function'` also protects against names like `constructor` or `toString`, which exist on plain objects. (A hardened version would use `Object.hasOwn(toolsMap, name)` or a `Map`.)
- **`await`** the tool so both sync and async tools work.
- `String(...)` normalises whatever the tool returned into transcript text.
- The error branch for unrecognised actions appends the parse error's `message`, letting the model see *why* its output was rejected.

Security notes for real agents:

- Treat tool **outputs** as untrusted, too. A web page or email returned by a tool can contain "ignore your instructions and…" text (indirect prompt injection). Keep them clearly delimited and limit what powerful tools an agent can reach after reading untrusted content.
- Validate tool **arguments** (types, ranges, allowed hosts/paths) before running them.
- Require human confirmation for irreversible actions (sending email, spending money, deleting data).
- Put a timeout on each tool call.

<details>
<summary>Task walkthrough: <code>tool-error-recovery</code> (spoiler)</summary>

**Goal:** a throwing tool or an unknown tool name does not crash the agent; it becomes an observation and the loop continues.

**Approach**

1. Look up the tool in `toolsMap`; if it's missing, set the observation to an error string.
2. Otherwise `await` it in `try/catch`; on exception set the observation to `Error: <message>`.
3. Append `Observation: …` to the transcript and continue to the next step.

**Test:** `{ boom: () => { throw new Error('x') } }`. The run must not reject; it should record the error and still reach `done` (or `max_steps`) normally.

</details>

---

## Chapter 5 — Putting it together

```
runAgent(goal, tools, maxSteps)
  transcript = "Goal: …"
  repeat up to maxSteps:
      raw = model(transcript)
      act = parseAction(raw)            // never throws
      final?  → { status:'done', answer, steps }
      tool?   → run safely → transcript += Observation
      else    → transcript += Observation: <parse error>
  → { status:'max_steps' }
```

Everything an agent framework offers (LangChain, the OpenAI/Anthropic tool-calling APIs, MCP) is an elaboration of this loop: richer tool schemas, parallel tool calls, memory, planning, and tracing. Understanding the core loop lets you debug any of them.

## Chapter 6 — Pitfalls and self-check

- Letting `JSON.parse` exceptions escape.
- No step limit, or checking the limit *after* an expensive call rather than before.
- Not feeding observations back (the model loops on the same action).
- Throwing on tool failure instead of reporting it.
- Looking tools up with plain property access on user-controlled names.
- Returning an empty answer with a `done` status when the budget was actually exhausted.

Questions:

1. Why must the loop have a hard upper bound even if the prompt tells the model to stop?
2. What is the difference between a parse error and a tool error, and how is each reported to the model?
3. What is indirect prompt injection, and where in this loop could it enter?

---

## What this simulation does NOT cover

- Real LLM APIs, streaming, native function-calling formats, and parallel tool calls.
- Long-term memory, planning/reflection strategies, and multi-agent setups.
- Observability (tracing, cost accounting) and formal evaluation of agent behaviour.
