<div align="center">

# 🏛️ CodeVault

### DSA Tracker & Study Hub

A premium, offline-first study platform for mastering Data Structures, Algorithms,
and core CS subjects — built with vanilla HTML, CSS & JavaScript.

[![Made with JS](https://img.shields.io/badge/Made_with-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](.)
[![CSS3](https://img.shields.io/badge/Styled_with-CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](.)
[![No Framework](https://img.shields.io/badge/Framework-None-2d2d2d?style=for-the-badge)](.)
[![Problems](https://img.shields.io/badge/Problems-362+-00d4aa?style=for-the-badge)](.)
[![Companies](https://img.shields.io/badge/Companies-71-0ea5e9?style=for-the-badge)](.)

---

**Dark Mode** · **Light Mode** · **Offline Ready** · **Zero Dependencies**

</div>

---

## ✦ Overview

**CodeVault** is a comprehensive DSA preparation platform designed for serious problem solvers. It combines a curated problem tracker, pattern-based concept revision, company-wise question banks, core CS subject roadmaps, and streak tracking — all in a single, elegant interface that works entirely offline.

> No sign-ups. No servers. No ads. Just you and the grind.

---

## ✦ Features

### 📋 DSA Tracker
- **362 curated problems** across **16 topics** — Arrays, Binary Search, Strings, Linked Lists, Recursion, Bit Manipulation, Stacks & Queues, Sliding Window, Heaps, Greedy, Binary Trees, BST, Graphs, Dynamic Programming, Tries, and advanced String algorithms
- Track solved/unsolved status with one click
- Add personal notes to any problem
- Tag problems: **R** (Revisit) · **!** (Important) · **K** (Key Concept) · **I** (Interview Fav)
- Filter by difficulty (Easy / Medium / Hard)
- Direct links to LeetCode and GFG
- Full code solutions with approach & complexity analysis

### 🧠 Concept Revision
- **60+ algorithm patterns** with pseudocode templates
- Covers every major paradigm: Sliding Window, Two Pointers, Backtracking, DP states, Monotonic Stack, Union-Find, Tries, KMP, and more
- Each pattern links to related tracker problems
- Filter by topic to focus your revision

### 🏢 Company Questions
- **71 companies** · **4,188 LeetCode problems** extracted from real interview data
- Organized into groups: **FAANG+** · **Top Tech** · **Finance** · **Indian** · **Consulting & Enterprise**
- Searchable company cards with Easy/Medium/Hard breakdown
- Clean problem lists with direct LeetCode practice links

### 📚 Core Subjects
- Interactive roadmaps for **OS**, **DBMS**, **Computer Networks**, **OOPs**, and **System Design**
- Checklist-style progress tracking with interview-focused questions
- Concept nodes with key topics and common interview questions

### 🔥 Streak Tracker
- Daily activity calendar (GitHub-style heatmap)
- Configurable daily problem goal
- Current streak, longest streak, and total solved stats
- Milestone system to keep you motivated

### 🌓 Theme Toggle
- Sleek **dark mode** (default) with blue-teal accents
- Clean **light mode** for daytime use
- Persisted across sessions via `localStorage`

---

## ✦ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Structure** | HTML5 (semantic) |
| **Styling** | Vanilla CSS3 — custom properties, glassmorphism, gradients |
| **Logic** | Vanilla JavaScript — no frameworks, no build step |
| **Storage** | `localStorage` for all user data |
| **Fonts** | [Inter](https://fonts.google.com/specimen/Inter) + [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) |

**Zero dependencies. Zero build tools. Just open `index.html`.**

---

## ✦ Project Structure

```
dsa_tracker/
├── index.html        → Main entry point & tab layouts
├── styles.css        → Design system (CSS variables, themes, components)
├── data.js           → 362 DSA problems with full solutions
├── companies.js      → 71 company question banks (4,188 problems)
├── app.js            → Core logic, state management, UI rendering
└── README.md         → You are here
```

---

## ✦ Quick Start

```bash
# Clone or download
git clone https://github.com/your-username/codevault.git

# Open in browser — that's it!
open index.html
```

Or simply double-click `index.html`. No server needed.

---

## ✦ Data Persistence

All progress is saved automatically in your browser's `localStorage`:

| Key | Data |
|-----|------|
| `a2z_solved` | Problem completion status |
| `a2z_notes` | Personal notes per problem |
| `cv_tags` | Problem tags (R, !, K, I) |
| `cv_streak` | Daily activity log |
| `cv_subjects` | Subject roadmap progress |
| `cv_theme` | Light/dark theme preference |

> ⚠️ Clearing browser data will reset your progress. Export your `localStorage` if you want a backup.

---

## ✦ Topic Coverage

| Topic | Problems | Patterns |
|-------|----------|----------|
| Arrays | 39 | 9 |
| Binary Search | 31 | 6 |
| Strings | 14 | 4 |
| Linked List | 25 | 5 |
| Recursion | 24 | 5 |
| Bit Manipulation | 13 | 4 |
| Stack & Queues | 24 | 5 |
| Sliding Window | 11 | 4 |
| Heaps | 16 | 4 |
| Greedy | 12 | 4 |
| Binary Trees | 35 | 7 |
| BST | 15 | 5 |
| Graphs | 42 | 7 |
| Dynamic Programming | 50 | 8 |
| Tries | 6 | 2 |
| Strings Hard | 5 | 3 |
| **Total** | **362** | **~60** |

---

## ✦ Company Coverage

<details>
<summary><b>FAANG+ (6)</b></summary>

Google · Amazon · Microsoft · Meta · Apple · Netflix
</details>

<details>
<summary><b>Top Tech (20)</b></summary>

Adobe · Uber · Bloomberg · Atlassian · Salesforce · Oracle · LinkedIn · Spotify · Snap · ByteDance · TikTok · Airbnb · DoorDash · Stripe · Databricks · Snowflake · OpenAI · Nvidia · Intel · Tesla
</details>

<details>
<summary><b>Finance (15)</b></summary>

Goldman Sachs · Morgan Stanley · J.P. Morgan · DE Shaw · Citadel · Two Sigma · Jane Street · Tower Research Capital · BlackRock · Visa · PayPal · Mastercard · Capital One · Robinhood · Coinbase
</details>

<details>
<summary><b>Indian Tech (20+)</b></summary>

Flipkart · Walmart Labs · Paytm · Swiggy · Zomato · PhonePe · Myntra · Dream11 · Meesho · Razorpay · CRED · Zepto · Groww · ShareChat · Juspay · Zoho · Infosys · TCS · Wipro · Accenture · HCL
</details>

<details>
<summary><b>Consulting & Enterprise (10)</b></summary>

Samsung · Cisco · IBM · Qualcomm · Intuit · ServiceNow · VMware · SAP · Deloitte · Cognizant
</details>

---

## ✦ Design Philosophy

- **Professional aesthetic** — Blue-teal color palette, no childish emojis
- **Information density** — See what matters without clutter
- **Glassmorphism** — Subtle depth with translucent surfaces
- **Responsive** — Works on desktop and tablet
- **Accessible** — High contrast, keyboard navigable
- **Fast** — No framework overhead, instant page loads

---

## ✦ Customization

### Adding Problems
Edit `data.js` — add objects to the `PROBLEMS` array:
```javascript
{
  id: 363,
  section: "Arrays",
  subsection: "Medium",
  name: "Your Problem",
  difficulty: "Medium",
  lc: "https://leetcode.com/problems/...",
  gfg: "",
  cf: "",
  code: "/* solution */"
}
```

### Adding Patterns
Edit the `PATTERNS` object in `app.js`:
```javascript
"Your Section": [
  {
    icon: "◎",
    name: "Pattern Name",
    desc: "Description",
    template: "pseudocode...",
    problems: [363],
    difficulty: "Medium"
  }
]
```

### Adding Companies
Edit `companies.js` — add to `COMPANY_PROBLEMS`:
```javascript
"New Company": [
  {d:'Medium', t:'Problem Title', l:'https://leetcode.com/...'},
  // ...
]
```

---

## ✦ License

This project is for personal educational use. Problem data sourced from public competitive programming platforms.

---

<div align="center">

**Built for the grind. No excuses.**

*CodeVault — DSA Tracker & Study Hub*

</div>
