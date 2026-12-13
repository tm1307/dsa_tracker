# Project: In-Memory Search & Ranking Engine

Combine Hash Maps, term-frequency scoring, and prefix lookup to build a mini search engine:
- `addDocument(id, text)` populates `Map<term, Map<docId, freq>>`.
- `search(query, limit)` ranks multi-term matches by cumulative score.
- `suggest(prefix, limit)` returns sorted autocomplete terms.
