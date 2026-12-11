# Deploying AlgoNova to Vercel (auto-deploy from GitHub)

1. Push this folder to a GitHub repo (`.env` is git-ignored, so your key is NOT pushed).
2. Vercel -> Add New Project -> import the repo. Framework preset: **Vite** (auto-detected from `vercel.json`).
3. Before the first deploy, add Environment Variables (Production + Preview):
   - `AI_PROVIDER` = `gemini`
   - `AI_API_KEY`  = your Gemini key
   - `AI_MODEL`    = `gemini-3.5-flash-lite`
4. Deploy. From now on every push to `main` deploys to production and every other branch/PR gets a preview URL.

Local: `npm ci && npm run dev` (AI endpoint locally: `npx vercel dev`, which reads `.env`).
Env var changes only apply to **new** deployments; redeploy after editing them.
