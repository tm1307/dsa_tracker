import { runJsTask } from './js-runner.js';

/**
 * Deterministic mock LLM & fixed embeddings prelude for AI-track labs.
 */
export const AI_MOCK_PRELUDE = `
const MOCK_EMBEDDINGS = {
  'indexeddb offline storage': [0.92, 0.35, 0.12, 0.05],
  'web worker sandbox timeout': [0.15, 0.88, 0.42, 0.10],
  'spaced repetition intervals': [0.20, 0.18, 0.91, 0.30],
  'http status codes validation': [0.08, 0.25, 0.15, 0.94],
};

function mockEmbed(text) {
  const q = String(text || '').toLowerCase();
  if (q.includes('offline') || q.includes('indexeddb') || q.includes('storage')) return MOCK_EMBEDDINGS['indexeddb offline storage'];
  if (q.includes('worker') || q.includes('sandbox') || q.includes('timeout')) return MOCK_EMBEDDINGS['web worker sandbox timeout'];
  if (q.includes('spaced') || q.includes('revision') || q.includes('interval')) return MOCK_EMBEDDINGS['spaced repetition intervals'];
  if (q.includes('http') || q.includes('status') || q.includes('validation')) return MOCK_EMBEDDINGS['http status codes validation'];
  return [0.25, 0.25, 0.25, 0.25];
}

function mockLlm(prompt, tools) {
  const text = String(prompt || '').toLowerCase();
  if (Array.isArray(tools) && tools.length > 0) {
    if (text.includes('observation:') || text.includes('result:')) {
      return JSON.stringify({ action: 'final', answer: 'Completed with tool observation.' });
    }
    if (text.includes('sum') || text.includes('add')) {
      return JSON.stringify({ action: 'tool', tool: 'calc', input: '2+3' });
    }
    return JSON.stringify({ action: 'tool', tool: tools[0], input: 'query' });
  }
  if (text.includes('context:')) {
    return 'Grounded answer based on retrieved context.';
  }
  return 'Mock response';
}
`;

export async function runAiMockTask(task, files, signal) {
  return runJsTask(task, files, signal, AI_MOCK_PRELUDE);
}
