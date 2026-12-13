# Tries, Prefix Search & Autocomplete

A Trie stores strings character by character so shared prefixes are stored once:

- `insert` / `search` / `startsWith` run in **O(L)** where `L` is the word length.
- `suggest(prefix, limit)` sorts outgoing edges during DFS for lexicographic autocomplete.
- `longestCommonPrefix(words)` walks down while a node has exactly one child and isn't a word end.
