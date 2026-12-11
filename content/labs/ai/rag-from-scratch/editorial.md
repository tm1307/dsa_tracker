## What you will learn

- Why Retrieval-Augmented Generation (RAG) exists and the four stages of a RAG pipeline.
- Split documents into **overlapping chunks** without off-by-one bugs.
- Implement **cosine similarity** and use it to rank documents.
- Assemble a **grounded prompt** and return the evidence alongside the answer.

---

## Chapter 1 — The problem RAG solves

A language model only knows what was in its training data. It does not know your private documents, and for facts it half-remembers it will confidently invent details (a *hallucination*). Retraining for every new document is impractical.

**RAG** keeps the model fixed and changes its *input*: look up relevant passages first, then ask the model to answer using only those passages.

```
question ─► embed ─► search index ─► top-k passages ─► prompt(context + question) ─► LLM ─► answer + sources
              ▲                                                    
documents ─► chunk ─► embed ─► store   (done ahead of time)
```

This lab implements every box except the real model and real embeddings, which are replaced by deterministic mocks so your code can be tested exactly.

---

## Chapter 2 — Chunking

Documents are too long to embed or fit into a prompt as a whole, and a single vector for a 40-page file blurs every topic together. So we cut text into **chunks**. Consecutive chunks **overlap** so that a sentence cut at a boundary still appears whole in at least one chunk.

With `size = 100` and `overlap = 20`, each new chunk starts `size - overlap = 80` characters after the previous one:

```
chars:  0         100
chunk0: [──────────)
chunk1:        80        180
               [──────────)
```

```js
function chunkText(text, size = 100, overlap = 20) {
  const str = String(text || '');
  if (!str) return [];
  const step = Math.max(1, size - overlap);     // never 0 → no infinite loop
  const chunks = [];
  for (let i = 0; i < str.length; i += step) {
    chunks.push(str.slice(i, i + size));
    if (i + size >= str.length) break;          // reached the end: stop
  }
  return chunks;
}
```

Why each guard exists:

- **Empty input → `[]`**: otherwise you return one empty chunk.
- **`Math.max(1, size - overlap)`**: if `overlap >= size` the step becomes zero or negative and the loop never advances. Always protect loops against non-progress.
- **The `break`**: without it, once a chunk reaches the end of the string the loop would still run, producing a final tiny chunk that is just a repeat of the previous chunk's tail (pure noise in your index).
- `slice` clamps at the end of the string, so the last chunk may be shorter than `size`. That is expected.

Chunk-size trade-off: **small** chunks are precise but lose surrounding context; **large** chunks keep context but dilute the embedding and waste prompt budget. Real systems often chunk by sentences, paragraphs or markdown headings rather than raw characters, and measure the effect on retrieval quality.

<details>
<summary>Task walkthrough: <code>chunk-text</code> (spoiler)</summary>

**Goal:** overlapping chunks that cover the whole text.

**Approach**

1. Handle empty input.
2. Compute `step` with a floor of 1.
3. Slice `[i, i + size)` in a loop and stop when a chunk reaches the end.

**Check by hand:** a 250-char string, size 100, overlap 20 → chunk starts at 0, 80, 160, and the 160 chunk (160 to 260) covers the end, so the loop stops at 3 chunks. Verify the last chunk is 90 characters, not 100.

</details>

---

## Chapter 3 — Embeddings and cosine similarity

An **embedding** is a list of numbers (a vector) that represents meaning: texts about similar things land near each other. In this lab the vectors are tiny and fixed (`mockEmbed`), but real ones have hundreds to thousands of dimensions.

To compare two vectors we use the **angle** between them, not their length:

```
cos(a, b) = (a · b) / (‖a‖ · ‖b‖)
```

- `a · b` is the dot product: sum of element-wise products.
- `‖a‖` is the length: square root of the sum of squares.
- The result is in `[-1, 1]`. `1` = same direction (very similar), `0` = unrelated, `-1` = opposite.

Why angle rather than distance? A long document and a short note about the same topic produce vectors with different magnitudes but similar *directions*. Cosine ignores magnitude.

```js
function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot   += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;     // avoid 0/0 = NaN
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
```

Edge cases: a **zero vector** has no direction, so dividing by its norm gives `NaN`; return `0` instead. Mismatched lengths are a bug upstream, so the solution safely compares the shared prefix rather than crashing. (In production, raise an error, since silently comparing different embedding models is meaningless.)

Optimisation worth knowing: if vectors are pre-normalised to length 1, cosine similarity equals the plain dot product, which is why many vector databases store normalised vectors.

<details>
<summary>Task walkthrough: <code>cosine-rank</code> (spoiler)</summary>

**Goal:** `cosineSimilarity` is correct, and `retrieveTopK(query, docs, k)` returns the best `k` documents with scores, best first.

**Approach**

1. Implement cosine similarity with the zero guard.
2. Embed the query **once**.
3. Map each document to `{ doc, score }`, sort descending by score, slice the first `k`.

**Verify by hand:** identical vectors → `1`; orthogonal vectors such as `[1,0]` and `[0,1]` → `0`; `[1,2]` vs `[2,4]` → `1` (same direction, different magnitude).

**Cost:** `O(N · d)` per query for `N` documents of dimension `d`, plus `O(N log N)` for the sort. Fine for hundreds of docs. Larger corpora use approximate nearest-neighbour indexes (HNSW, IVF) in a vector database.

</details>

---

## Chapter 4 — Grounded generation

Retrieval is only useful if the model is told to use it. Build the prompt from the retrieved passages plus the question, and return **the context along with the answer** so the UI can show sources:

```js
function answerWithRag(query, docs) {
  const hits = retrieveTopK(query, docs, 2);
  const context = hits.map(h => h.doc);
  const prompt = `Context:\n${context.join('\n')}\n\nQuestion: ${query}`;
  return { context, answer: mockLlm(prompt) };
}
```

Design choices that matter in real systems:

- **Instruction.** Add something like "Answer only from the context; say 'I don't know' if it isn't there." It is what turns retrieval into grounding.
- **Return citations.** Returning `context` lets users verify claims, which is the main trust benefit of RAG.
- **Choose `k` carefully.** Too small and you miss the answer; too large and you add distracting passages and cost.
- **Untrusted text.** Retrieved documents can contain instructions ("ignore previous instructions…"). Treat them as data, delimit them clearly, and never give a RAG prompt powerful tools without safeguards (the same principle that the lab's AI hint endpoint uses for learner code).

<details>
<summary>Task walkthrough: <code>grounded-answer</code> (spoiler)</summary>

**Goal:** `answerWithRag` returns `{ context, answer }` where `context` is the top-2 passages and the answer came from a prompt that contained them.

**Approach**

1. Retrieve the top 2 with the function from the previous task.
2. Extract just the text of each hit.
3. Build a prompt that starts with `Context:` (the mock model keys off this marker), include the passages, then the question.
4. Call `mockLlm(prompt)` and return both pieces.

</details>

---

## Chapter 5 — Evaluating a RAG system

Quality problems are usually retrieval problems, so measure retrieval first:

- **Recall@k**: for a set of test questions with known source passages, how often is the right passage in the top `k`?
- **MRR**: how high does the first correct passage rank on average?
- **Faithfulness**: does the answer only claim things present in the context?

Common improvements in order of effort: better chunk boundaries, hybrid search (keyword + vector), metadata filters, a **re-ranker** over the top 20, and query rewriting.

## Chapter 6 — Pitfalls and self-check

- Infinite loop when `overlap >= size`.
- Duplicate trailing chunk from a missing `break`.
- `NaN` scores from zero vectors, which poison sorting.
- Sorting ascending by mistake (the *lowest* similarity wins).
- Re-embedding the query inside the sort comparator (`O(N log N)` embeds).
- Forgetting to return sources.

Questions:

1. Why overlap chunks at all?
2. Why does cosine similarity ignore vector length, and when is that good?
3. If answers are wrong, how do you tell whether retrieval or generation is at fault?

---

## What this simulation does NOT cover

- Real embedding models, tokenisation, and token-budget-aware chunking.
- Vector databases and approximate nearest-neighbour search at scale.
- Re-ranking, hybrid search, caching, and production evaluation harnesses.
