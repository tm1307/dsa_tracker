# SQL Mastery: Joins, GROUP BY & Window Rank

Understanding how SQL executes internally makes writing fast queries effortless:

- **Hash Join (`INNER JOIN`)**: Buckets one table into a `Map` for O(n + m) joins.
- **`GROUP BY`**: Accumulates `count`, `sum`, and `avg` per key in a single pass.
- **Window Functions (`ROW_NUMBER()`)**: Partitions rows, sorts each bucket, and attaches rank without collapsing rows.
