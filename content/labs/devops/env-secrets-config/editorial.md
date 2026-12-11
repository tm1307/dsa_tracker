## What you will learn

- Separate build artifacts, runtime configuration, and secrets following the Twelve-Factor App model.
- Sanitize `.env` files into safe `.env.example` templates before committing or archiving.
- Apply least-privilege POSIX permissions (`chmod 600`) to credential files.
- Stamp immutable release directories with `VERSION` and `MANIFEST.txt` metadata for auditable rollouts and rollbacks.

---

## Chapter 1 — The Twelve-Factor Config Model

A production service typically runs in at least four environments: **local dev**, **CI test**, **staging**, and **production**. The code should be identical across all four; only **config** changes.

| Artifact | Committed to Git? | Purpose |
| --- | --- | --- |
| `app.js` / `dist/` | Source yes, build in CI | Identical artifact promoted across stages |
| `.env.example` | **Yes** | Documents required env var names with `REDACTED` placeholders |
| `.env` / `secrets.env` | **Never** | Holds real credentials injected at runtime |
| `VERSION` / `MANIFEST.txt` | Generated per build | Records exact build tag & readiness state |

**Rule of thumb:** If you have to edit source code to change a database host or API key, your config is not decoupled.

---

## Chapter 2 — Immutable Release Directories & Staging

In atomic deployments (Capistrano-style, container layers, or blue/green VM releases), you never overwrite live files in place. Instead, you stage a fresh directory:

```bash
mkdir -p release/config release/bin
cp app.js release/bin/app.js
echo v1.4.0 > release/VERSION
```

Why stage first?
1. If a copy fails midway, the running process never sees a half-written binary.
2. Stamping `VERSION` lets health checks and logs report the exact deployed build.
3. Switching traffic is a single atomic symlink swap or container replacement.

---

## Chapter 3 — Secret Hygiene & Sanitization

Leaking an API key into Git history or CI logs is one of the most common security incidents. Even if you delete the key in a later commit, it remains in Git history forever.

Two habits prevent this:
1. **Keep `.env` in `.gitignore`** from day one.
2. **Generate `.env.example` with placeholders** so teammates know which keys are required:

```bash
sed 's/secret-prod-123/REDACTED/g' .env > release/.env.example
```

In production, prefer injecting secrets via your platform's secret manager (Vercel Env Vars, AWS Secrets Manager, Kubernetes Secrets) rather than baking them into images.

---

## Chapter 4 — File Permissions for Secrets (`chmod 600`)

On a Linux host or container, files created with default `umask 022` get mode `644` (`rw-r--r--`), meaning **any local user or compromised sidecar** can read them.

For secret files, lock down permissions to owner-only:

```bash
cp .env release/config/secrets.env
chmod 600 release/config/secrets.env
```

Quick permission reference:
- `600` (`rw-------`): Owner read/write only — **use for `.env`, SSH keys, TLS private keys**.
- `644` (`rw-r--r--`): Owner read/write, everyone read — use for public configs and static assets.
- `750` (`rwxr-x---`): Owner full, group read/exec, others none — use for deploy scripts.

---

## Chapter 5 — Release Manifests & Auditability

A `MANIFEST.txt` file records what was staged and when:

```bash
echo status=staged > release/MANIFEST.txt
echo version=v1.4.0 >> release/MANIFEST.txt
```

Notice `>` (truncate/create) on the first line and `>>` (append) on the second. Using `>` twice would silently erase `status=staged`.

---

## Chapter 6 — Pitfalls & Self-Check

- **Pitfall 1:** Committing `.env` once and "removing it later" — Git history still retains the secret; rotate the key immediately if it was ever pushed.
- **Pitfall 2:** Using `chmod 777` to "fix permission errors" — exposes secrets and executables to every user on the host.
- **Pitfall 3:** Putting secrets in URL query strings (`?key=...`) — proxies and access logs record URLs in plaintext; always pass keys in headers (e.g., `x-goog-api-key` or `Authorization`).

**Self-check questions:**
1. Why is `600` preferred over `644` for `secrets.env`?
2. What happens if you use `>` instead of `>>` when appending to `MANIFEST.txt`?
3. Why should build artifacts be identical between staging and production?
