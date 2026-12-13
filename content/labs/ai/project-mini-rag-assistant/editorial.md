# Project: End-to-End Mini RAG Assistant

Put together every stage of a grounded Q&A pipeline:
1. `tokenize(text)` normalizes queries and documents.
2. `retrieve(query, topK)` ranks documents by unique token overlap.
3. `answer(query, topK)` returns verifiable citations or abstains cleanly when unsupported.
