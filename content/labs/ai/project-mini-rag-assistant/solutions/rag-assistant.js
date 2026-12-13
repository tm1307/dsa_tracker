function tokenize(text) {
  const matches = String(text || '')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  if (!matches) return [];
  return matches.filter((t) => t.length >= 2);
}

function createRagAssistant(docs = []) {
  const indexed = (docs || []).map((doc) => ({
    id: doc.id,
    text: doc.text,
    tokens: new Set(tokenize(doc.text)),
  }));

  function retrieve(query, topK = 2) {
    const qTokens = new Set(tokenize(query));
    if (qTokens.size === 0) return [];
    const scored = [];
    for (const doc of indexed) {
      let score = 0;
      for (const tok of qTokens) {
        if (doc.tokens.has(tok)) score += 1;
      }
      if (score > 0) {
        scored.push({ id: doc.id, text: doc.text, score });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, Math.max(0, topK));
  }

  function answer(query, topK = 2) {
    const hits = retrieve(query, topK);
    if (hits.length === 0) {
      return {
        grounded: false,
        answer: 'Insufficient context',
        citations: [],
      };
    }
    return {
      grounded: true,
      answer: hits[0].text,
      citations: hits.map((h) => h.id),
    };
  }

  return { retrieve, answer };
}

module.exports = { tokenize, createRagAssistant };
