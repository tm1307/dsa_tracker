/**
 * Deterministic quiz / predict runner.
 */
export async function runQuizTask(task, files, submission = {}) {
  const answers = submission.answers || {};
  const cases = (task.cases || []).map((c) => {
    const actual = answers[c.id];
    const ok = String(actual ?? '') === String(c.expected);
    return {
      name: c.name,
      ok,
      message: ok ? 'Correct' : `Expected ${c.expected}, received ${actual ?? 'empty'}`,
    };
  });
  return {
    passed: cases.length > 0 && cases.every((c) => c.ok),
    cases,
    logs: [],
  };
}
