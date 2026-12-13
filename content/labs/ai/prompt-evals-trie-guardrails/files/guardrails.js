function createBlockedTrie(words) {
  // TODO: build a Trie of blocked words
  return {
    hasBlocked: () => false,
  };
}

function redactPII(text) {
  // TODO: replace emails with [EMAIL] and 10-digit phones with [PHONE]
  return text;
}

function trimToTokenBudget(messages, maxTokens) {
  // TODO: keep system message and newest messages that fit in maxTokens
  return messages;
}

module.exports = { createBlockedTrie, redactPII, trimToTokenBudget };
