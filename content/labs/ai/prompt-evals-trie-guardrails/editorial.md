# Token Budgeting, PII Redaction & Trie Guardrails

LLM gateways sit in front of the model to enforce fast, deterministic safety and cost invariants:

1. **Trie Guardrail**: Stores blocked terms in a prefix tree for O(L) exact token checks without regex explosion.
2. **PII Redaction**: Masks emails and phone numbers before prompts leave your trust boundary.
3. **Sliding-Window Token Packing**: Pins the `system` prompt and packs the newest conversational turns inside `maxTokens`.
