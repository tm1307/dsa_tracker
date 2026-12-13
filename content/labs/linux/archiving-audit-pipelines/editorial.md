# Audit Pipelines, Status Histograms & Permissions

Quick shell one-liners let you audit gigabytes of access logs in seconds:

- `cut -d ' ' -f 3 access.log | sort | uniq` extracts distinct HTTP status codes.
- `grep ' 50' access.log` isolates server-side 5xx failures.
- `mkdir -p archive && cp access.log archive/access.bak && chmod 600 archive/access.bak` preserves logs safely with owner-only access.
