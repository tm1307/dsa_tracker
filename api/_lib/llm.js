/**
 * Provider-agnostic LLM adapter for Vercel Node.js Functions.
 * Never imports client code or secrets; reads config strictly from process.env.
 */

function validateAgainstSchema(obj, schema) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  if (Array.isArray(schema?.required)) {
    for (const key of schema.required) {
      if (typeof obj[key] !== 'string' || !obj[key].trim()) return false;
    }
  }
  return true;
}

function parseJsonResponse(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callProviderOnce({ provider, apiKey, model, system, user, maxTokens, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (provider === 'gemini') {
      const targetModel = model || 'gemini-3.5-flash-lite';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;
      const res = await fetch(url, {
        method: 'POST',
        // Key goes in a header (not the URL) so it never lands in request logs.
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: {
            maxOutputTokens: maxTokens,
            responseMimeType: 'application/json',
          },
        }),
      });
      if (!res.ok) {
        return { error: `Gemini API HTTP ${res.status}` };
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return { error: 'Empty Gemini response' };
      return { rawText };
    }

    const baseUrl = process.env.AI_BASE_URL || 'https://api.openai.com/v1';
    const targetModel = model || 'gpt-4o-mini';
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: targetModel,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    if (!res.ok) {
      return { error: `LLM API HTTP ${res.status}` };
    }
    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (!rawText) return { error: 'Empty LLM response' };
    return { rawText };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generate a schema-validated JSON response with 1 retry on malformed output.
 * @param {{ system: string, user: string, schema: { required?: string[] }, maxTokens?: number }} opts
 * @returns {Promise<{ json?: Record<string, string>, error?: string }>}
 */
export async function generate({ system, user, schema, maxTokens = 350 }) {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const apiKey = process.env.AI_API_KEY || '';
  const model = process.env.AI_MODEL || '';

  if (!apiKey) {
    return { error: 'AI_API_KEY is not configured' };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const out = await callProviderOnce({
      provider,
      apiKey,
      model,
      system,
      user:
        attempt === 0
          ? user
          : `${user}\n\nIMPORTANT: Respond with strictly valid JSON only matching required fields: ${(schema?.required || []).join(', ')}.`,
      maxTokens,
      timeoutMs: 12000,
    });

    if (out.error) return { error: out.error };
    try {
      const parsed = parseJsonResponse(out.rawText);
      if (validateAgainstSchema(parsed, schema)) {
        return { json: parsed };
      }
    } catch {
      // Retry once on invalid JSON
    }
  }

  return { error: 'Model returned invalid JSON after retry' };
}
