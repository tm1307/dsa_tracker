# MongoDB: Query Operators & Aggregation Pipeline

- **`matchDoc`**: Evaluates field equality plus `$eq`, `$gt`, `$gte`, `$lt`, and `$in`.
- **`projectDoc`**: Trims document fields with include (`1`) or exclude (`0`) masks.
- **`runPipeline`**: Composes `$match`, `$sort`, and `$limit` stages sequentially like MongoDB's aggregation framework.
