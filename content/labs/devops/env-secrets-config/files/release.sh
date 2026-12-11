# Release Staging script — complete all 4 tasks
# 1. Create release/config and release/bin, copy app.js, write release/VERSION
# 2. Create release/.env.example with secret-prod-123 replaced by REDACTED
# 3. Copy .env to release/config/secrets.env and chmod 600
# 4. Write status=staged and version=v1.4.0 into release/MANIFEST.txt
