function createBlockedTrie(words) {
  const root = { children: new Map(), end: false };

  for (const raw of words || []) {
    const word = String(raw).toLowerCase().trim();
    if (!word) continue;
    let node = root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, { children: new Map(), end: false });
      }
      node = node.children.get(ch);
    }
    node.end = true;
  }

  return {
    hasBlocked(text) {
      const tokens = String(text || '')
        .toLowerCase()
        .match(/[a-z0-9]+/g);
      if (!tokens) return false;
      for (const token of tokens) {
        let node = root;
        let matched = true;
        for (const ch of token) {
          if (!node.children.has(ch)) {
            matched = false;
            break;
          }
          node = node.children.get(ch);
        }
        if (matched && node.end) return true;
      }
      return false;
    },
  };
}

function redactPII(text) {
  return String(text || '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
    .replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE]');
}

function estimateTokens(msg) {
  return Math.ceil(String(msg.content || '').length / 4);
}

function trimToTokenBudget(messages, maxTokens) {
  if (!Array.isArray(messages) || messages.length === 0) return [];
  let used = 0;
  let sys = null;
  let startIdx = 0;

  if (messages[0].role === 'system') {
    sys = messages[0];
    used = estimateTokens(sys);
    startIdx = 1;
  }

  const kept = [];
  for (let i = messages.length - 1; i >= startIdx; i -= 1) {
    const cost = estimateTokens(messages[i]);
    if (used + cost <= maxTokens) {
      kept.unshift(messages[i]);
      used += cost;
    } else {
      break;
    }
  }

  return sys ? [sys, ...kept] : kept;
}

module.exports = { createBlockedTrie, redactPII, trimToTokenBudget };
