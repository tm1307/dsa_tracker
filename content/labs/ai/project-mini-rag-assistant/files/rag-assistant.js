function tokenize(text) {
  // TODO: return lowercase alphanumeric tokens of length >= 2
  return [];
}

function createRagAssistant(docs = []) {
  // TODO: implement retrieve(query, topK) and answer(query, topK)
  return {
    retrieve: () => [],
    answer: () => ({ grounded: false, answer: '', citations: [] }),
  };
}

module.exports = { tokenize, createRagAssistant };
