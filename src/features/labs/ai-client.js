import { createButton, h, openDialog } from '../../ui/index.js';

const AI_CONSENT_KEY = 'algonova_ai_consent';

export function hasAiConsent() {
  try {
    return localStorage.getItem(AI_CONSENT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function ensureAiConsent() {
  if (hasAiConsent()) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const { close } = openDialog({
      title: 'Opt-in to AI Assistance',
      body: h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        h(
          'p',
          { style: { margin: 0 } },
          'When you use AI Hint Assistant, Failure Explanation, or the Live Playground, your code snippet and prompt are sent to a third-party LLM provider configured on the server.'
        ),
        h(
          'p',
          { className: 'page-sub', style: { margin: 0 } },
          'Do not submit passwords, personal info, or secrets. On free-tier provider quotas, prompts may be logged or reviewed by the provider. AI feedback is advisory only and never determines task pass/fail.'
        )
      ),
      actions: [
        createButton({
          label: 'Cancel',
          variant: 'secondary',
          onClick: () => {
            close();
            finish(false);
          },
        }),
        createButton({
          label: 'Enable AI Assist',
          variant: 'primary',
          onClick: () => {
            try {
              localStorage.setItem(AI_CONSENT_KEY, 'true');
            } catch {
              // Ignore storage restrictions
            }
            close();
            finish(true);
          },
        }),
      ],
      onClose: () => finish(false),
    });
  });
}

/**
 * Call /api/ai with graceful fallback when serverless AI is disabled, missing, or rate-limited.
 * @param {{ mode: 'explain' | 'hint' | 'rubric' | 'playground', labId: string, taskId?: string, code?: string, testOutput?: string, prompt?: string, hintLevel?: number }} payload
 */
export async function requestAiAssist(payload) {
  const consented = await ensureAiConsent();
  if (!consented) {
    return { ok: false, fallback: true, message: 'AI opt-in cancelled. Showing static guidance.' };
  }

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.ok === false) {
      return {
        ok: false,
        fallback: true,
        message:
          (data && data.error) ||
          `AI service unavailable (HTTP ${res.status}). Using static hints.`,
      };
    }
    return { ok: true, data: data.result };
  } catch {
    return {
      ok: false,
      fallback: true,
      message: 'AI endpoint unreachable offline. Using static hints and test output.',
    };
  }
}
