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

async function runAgent(goal, toolsMap = {}, maxSteps = 4) {
  const toolNames = Object.keys(toolsMap);
  let transcript = `Goal: ${goal}`;

  for (let step = 0; step < maxSteps; step++) {
    const raw = mockLlm(transcript, toolNames);
    const act = parseAction(raw);
    if (act.action === 'final') {
      return { status: 'done', answer: String(act.answer || ''), steps: step + 1 };
    }
    if (act.action === 'tool') {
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
    } else {
      transcript += `\nObservation: ${act.message || 'Unrecognized action'}`;
    }
  }

  return { status: 'max_steps', answer: '', steps: maxSteps };
}

module.exports = { parseAction, runAgent };
