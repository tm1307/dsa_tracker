function chunkText(text, size = 100, overlap = 20) {
  const str = String(text || '');
  if (!str) return [];
  const step = Math.max(1, size - overlap);
  const chunks = [];
  for (let i = 0; i < str.length; i += step) {
    chunks.push(str.slice(i, i + size));
    if (i + size >= str.length) break;
  }
  return chunks;
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function retrieveTopK(query, docs, k = 2) {
  const qVec = mockEmbed(query);
  return docs
    .map((doc) => ({ doc, score: cosineSimilarity(qVec, mockEmbed(doc)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

function answerWithRag(query, docs) {
  const hits = retrieveTopK(query, docs, 2);
  const context = hits.map((h) => h.doc);
  const prompt = `Context:\n${context.join('\n')}\n\nQuestion: ${query}`;
  return { context, answer: mockLlm(prompt) };
}

module.exports = { chunkText, cosineSimilarity, retrieveTopK, answerWithRag };
