## What you will learn

- Split long documents into overlapping chunks so boundary sentences stay intact.
- Rank candidate passages with cosine similarity over embedding vectors.
- Separate deterministic graded checks (`mockEmbed`, `mockLlm`) from the ungraded Live Playground.

## Common pitfalls

- Allowing `overlap >= size`, causing an infinite loop during chunking.
- Dividing by zero when computing cosine similarity on an all-zero vector.
