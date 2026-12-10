import { runAiMockTask } from './ai-mock-runner.js';
import { runBashTask } from './bash-sim.js';
import { runHttpSimTask } from './http-sim-runner.js';
import { runJsTask } from './js-runner.js';
import { runQuizTask } from './quiz-runner.js';
import { runWebTask } from './web-runner.js';

export const RUNNER_REGISTRY = {
  js: runJsTask,
  web: runWebTask,
  quiz: runQuizTask,
  bash: runBashTask,
  'ai-mock': runAiMockTask,
  'http-sim': runHttpSimTask,
};

/**
 * Execute any lab task through its registered runner without throwing into the UI.
 * @param {Record<string, unknown>} task
 * @param {Record<string, string>} files
 * @param {AbortSignal} [signal]
 * @param {Record<string, unknown>} [extra]
 * @returns {Promise<{ passed: boolean, cases: Array<{ name: string, ok: boolean, message: string }>, logs: string[] }>}
 */
export async function runLabTask(task, files, signal, extra = {}) {
  try {
    const runner = RUNNER_REGISTRY[task.type];
    if (!runner) {
      return {
        passed: false,
        cases: [{ name: 'Runner', ok: false, message: `Unknown task type: ${task.type}` }],
        logs: [],
      };
    }
    return await runner(task, files, signal, extra);
  } catch (err) {
    return {
      passed: false,
      cases: [
        {
          name: 'Runner Error',
          ok: false,
          message: err instanceof Error ? err.message : String(err),
        },
      ],
      logs: [],
    };
  }
}
