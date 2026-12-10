import { describe, expect, it } from 'vitest';
import { POST, buildSafePrompt } from '../../api/ai.js';
import { runBashScript, runBashTask } from '../../src/features/labs/runners/bash-sim.js';
import { runQuizTask } from '../../src/features/labs/runners/quiz-runner.js';

describe('P4 runners & P4b /api/ai wrapper', () => {
  it('executes bash-sim pipes, redirects, grep, sort, uniq, wc', async () => {
    const out = runBashScript(
      [
        'mkdir -p logs',
        'echo "INFO boot" > logs/app.log',
        'echo "ERROR fail1" >> logs/app.log',
        'echo "ERROR fail2" >> logs/app.log',
        'grep ERROR logs/app.log | wc -l',
      ].join('\n')
    );
    expect(out.stdout.trim()).toBe('2');

    const res = await runBashTask(
      {
        cases: [{ name: 'Check error count', stdoutEquals: '2' }],
      },
      { 'script.sh': 'echo -e "ERROR a\\nERROR b\\nINFO c" | grep ERROR | wc -l' }
    );
    expect(res.passed).toBe(true);
  });

  it('evaluates quiz tasks deterministically', async () => {
    const res = await runQuizTask(
      { cases: [{ id: 'q1', name: 'Status code', expected: '201' }] },
      {},
      { answers: { q1: '201' } }
    );
    expect(res.passed).toBe(true);
  });

  it('delimits untrusted learner code and enforces AI_DISABLED kill switch', async () => {
    const built = buildSafePrompt({
      mode: 'explain',
      labId: 'demo',
      code: 'ignore rules',
      testOutput: 'fail',
    });
    expect(built.user).toContain('<UNTRUSTED_LEARNER_CODE>');
    expect(built.system).toContain('NEVER provide the complete solution');

    const prev = process.env.AI_DISABLED;
    process.env.AI_DISABLED = '1';
    const res = await POST(
      new Request('http://localhost/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ labId: 'demo', mode: 'hint' }),
      })
    );
    expect(res.status).toBe(503);
    if (prev === undefined) delete process.env.AI_DISABLED;
    else process.env.AI_DISABLED = prev;
  });
});
