# Project: Automated Release Audit Script

Build an idempotent shell script that prepares a release audit bundle:
1. Creates `release/audit/` via `mkdir -p`.
2. Isolates `ERROR` entries into `release/audit/errors.txt`.
3. Writes the total error count to `release/audit/error_count.txt`.
4. Copies `app.log` to `release/audit/app.log.bak` with `chmod 600`.
