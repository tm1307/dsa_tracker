function tokenize(text) {
  return (
    String(text || '')
      .toLowerCase()
      .match(/[a-z0-9]+/g) || []
  );
}

function createSearchEngine() {
  const index = new Map();
  const vocab = new Set();

  return {
    addDocument(id, text) {
      const tokens = tokenize(text);
      for (const term of tokens) {
        vocab.add(term);
        if (!index.has(term)) index.set(term, new Map());
        const postings = index.get(term);
        postings.set(id, (postings.get(id) || 0) + 1);
      }
    },
    search(query, limit = 5) {
      const scores = new Map();
      for (const term of tokenize(query)) {
        const postings = index.get(term);
        if (!postings) continue;
        for (const [docId, freq] of postings.entries()) {
          scores.set(docId, (scores.get(docId) || 0) + freq);
        }
      }
      return Array.from(scores.entries())
        .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
        .slice(0, Math.max(0, limit))
        .map(([docId]) => docId);
    },
    suggest(prefix, limit = 5) {
      const p = String(prefix || '').toLowerCase();
      if (!p || limit <= 0) return [];
      const matches = [];
      for (const term of vocab) {
        if (term.startsWith(p)) matches.push(term);
      }
      return matches.sort().slice(0, limit);
    },
  };
}

module.exports = { createSearchEngine };
