# AlgoNova

Structured DSA problem tracker with daily study planner, spaced revision, core CS roadmaps, competitive programming ladders, and upcoming interactive Labs.

## Prerequisites

- Node.js `20.19+` (or `22+`) and npm `10+`
- Playwright Chromium browser (`npx playwright install chromium` once before running E2E smoke tests)

## Development

```bash
npm install
npm run dev
```

## Build & Preview

```bash
npm run build
npm run preview
```

Production static assets are emitted to `dist/`. Legacy tracker scripts and interactive whiteboard HTML files are copied into `dist/` during build so all existing features remain functional throughout the incremental migration.

## Testing & Verification

Run the full verification pipeline:

```bash
npm run verify
```

`npm run verify` executes:
1. `npm run lint` — ESLint across `src/`, `scripts/`, `tests/`, and root config files
2. `npm run format:check` — Prettier formatting check
3. `npm run check:boundaries` — Enforces layered import rules (`core` → `data` → `ui` → `features` → `app`)
4. `npm run test:unit` — Vitest unit tests
5. `npm run validate:content` — Validates `content/labs/index.json`
6. `npm run build` — Vite production build to `dist/`
7. `npm run test:e2e` — Playwright smoke tests across all routes with zero console/page errors

## Deploying to Vercel

1. Connect the repository to Vercel with the **Vite** framework preset (`vercel.json` sets `"framework": "vite"` and `"outputDirectory": "dist"`).
2. Push changes to a feature branch (e.g. `feat/p0-scaffold`) to trigger a **Preview Deployment**; keep `main` for verified releases.
3. **Environment Variables** (used starting in Phase P4b for `/api/*` serverless functions):
   - Configure secrets in **Vercel Project Settings → Environment Variables** scoped to **Production** and **Preview** separately.
   - For local development with `vercel dev`, pull Development variables into `.env.local` using `vercel env pull`. Never commit `.env` or `.env.local`.
