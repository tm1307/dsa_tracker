<div align="center">

# AlgoNova

**Local-first DSA tracker, adaptive study planner, and browser-based engineering labs.**

![Node](https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square)
![Vite](https://img.shields.io/badge/vite-8-111111?style=flat-square)
![Tests](https://img.shields.io/badge/tests-vitest%20%2B%20playwright-111111?style=flat-square)
![Deploy](https://img.shields.io/badge/deploy-vercel-111111?style=flat-square)

<br />

<img src="docs/screenshots/tracker.png" alt="AlgoNova DSA Tracker" width="100%" />

</div>

---

## Overview

AlgoNova combines a structured DSA problem sheet with hands-on browser labs, spaced revision, and core CS study material. Everything runs client-side with **IndexedDB** persistence and JSON backup/restore—no account or backend required unless you enable the optional AI playground.

<details>
<summary>More screenshots — Home &amp; Interactive Labs</summary>
<br />
<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/overview.png" alt="AlgoNova Home" />
    </td>
    <td width="50%">
      <img src="docs/screenshots/labs.png" alt="AlgoNova Interactive Labs" />
    </td>
  </tr>
</table>
</details>

## Features

| Area | What's included |
| :--- | :--- |
| **DSA Tracker** | 690 problems across 15 topics with difficulty filters, spaced-repetition tags (`Revisit`, `Tricky`, `Key Concept`, `Important`), C++ reference solutions, and a daily pick. |
| **Interactive Labs** | 16 hands-on labs across 5 tracks (**Web**, **Linux & Shell**, **AI Engineering**, **Backend `http-sim`**, **DevOps / SRE**) running in isolated browser sandboxes and workers with CodeMirror and deterministic graders. |
| **Planner & Revision** | Adaptive daily sprint planner, spaced-repetition queue, streak/XP tracking derived from your activity log, and full JSON export/import. |
| **Subjects, Companies & CP** | Company-targeted problem sets, Codeforces rating ladders, animated pattern dry-runs, and interactive Excalidraw whiteboards for OS, DBMS/SQL, Networks, OOP/SOLID, and System Design. |

## Architecture

Built with vanilla ES modules and Vite—zero UI framework overhead—with strict unidirectional module boundaries enforced in CI:

```text
core  ──▶  data  ──▶  ui  ──▶  features  ──▶  app
```

- **State & Storage**: Event-sourced activity log persisted in IndexedDB (`src/data/`) with derived streak, XP, and revision state.
- **Labs Runtime**: Client-side Web sandboxes, JS/HTTP Worker simulators, and a simulated Bash environment (`content/labs/`).
- **Optional AI Endpoint**: Serverless `/api/ai` handler (`api/ai.js`) supporting Gemini and OpenAI with daily user/global rate limits and optional Upstash Redis backing.

## Getting Started

**Prerequisites:** Node.js `20.19+` (or `22+`) and npm `10+`.

```bash
git clone https://github.com/tm1307/dsa_tracker.git
cd dsa_tracker
npm install
npm run dev
```

To run the Playwright E2E suite for the first time, install Chromium:

```bash
npx playwright install chromium
```

### Optional: AI Lab Playground

The AI Engineering labs work offline with deterministic mocks out of the box. To enable live model responses locally:

```bash
cp .env.example .env
# Add AI_PROVIDER, AI_API_KEY, and AI_MODEL in .env
npx vercel dev
```

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test:unit` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright E2E tests across all routes |
| `npm run verify` | Run lint, formatting, boundary, contrast, content, unit, build, and E2E checks |

## Deploying to Vercel

1. Import the repository in Vercel (the **Vite** preset and `dist/` output are configured in `vercel.json`).
2. Add `AI_PROVIDER`, `AI_API_KEY`, and `AI_MODEL` under **Project Settings → Environment Variables** if you want `/api/ai` active.
3. Deploy `main` for production; feature branches and PRs automatically receive preview deployments.
