function createTrie() {
  const root = { children: new Map(), end: false };

  function walk(str) {
    let node = root;
    for (const ch of str) {
      if (!node.children.has(ch)) return null;
      node = node.children.get(ch);
    }
    return node;
  }

  return {
    insert(word) {
      let node = root;
      for (const ch of String(word)) {
        if (!node.children.has(ch)) {
          node.children.set(ch, { children: new Map(), end: false });
        }
        node = node.children.get(ch);
      }
      node.end = true;
    },
    search(word) {
      const node = walk(String(word));
      return Boolean(node && node.end);
    },
    startsWith(prefix) {
      return Boolean(walk(String(prefix)));
    },
    suggest(prefix, limit = 5) {
      const start = walk(String(prefix));
      if (!start || limit <= 0) return [];
      const out = [];

      function dfs(node, path) {
        if (out.length >= limit) return;
        if (node.end) out.push(path);
        const keys = Array.from(node.children.keys()).sort();
        for (const k of keys) {
          if (out.length >= limit) break;
          dfs(node.children.get(k), path + k);
        }
      }

      dfs(start, String(prefix));
      return out;
    },
  };
}

function longestCommonPrefix(words) {
  if (!Array.isArray(words) || words.length === 0) return '';
  let prefix = String(words[0]);
  for (let i = 1; i < words.length; i += 1) {
    const w = String(words[i]);
    while (!w.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return '';
    }
  }
  return prefix;
}

module.exports = { createTrie, longestCommonPrefix };
