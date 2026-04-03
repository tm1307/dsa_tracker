<div align="center">

# ✦ AlgoNova

### Interactive Learning & Placement Tracker

A premium, offline-first study platform for mastering Data Structures, Algorithms,
Full-Stack Web Development, and Core AI Subjects — built entirely with vanilla web technologies.

[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](.)
[![Vanilla CSS & UI](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](.)
[![No Framework](https://img.shields.io/badge/Framework-None-2d2d2d?style=for-the-badge)](.)
[![Dynamic Roadmaps](https://img.shields.io/badge/Roadmaps-Interactive-00d4aa?style=for-the-badge)](.)

---

**Offline Ready** · **Zero Dependencies** · **Placement-Oriented**

</div>

---

## ✦ Overview

**AlgoNova** is a comprehensive, data-driven preparation platform designed for serious software engineers. It combines a curated priority problem tracker, pattern-based concept revision, company-wise interview banks, technical subject roadmaps, and a daily streak tracking system into a single, elegant interface.

---

## ✦ Core Features

### 📊 DSA Priority Queue Tracker
- **Placement-Oriented Algorithm**: Problems are dynamically weighted by interview frequency and difficulty to ensure optimal preparation paths.
- **362 curated problems** across **16 topics** — Arrays, Core Data Structures, Dynamic Programming, Graphs, and Advanced Algorithms.
- Filter by difficulty, priority status, or tags. Includes code solutions with approach & complexity analysis.

### 🚀 Dev Planner (Web & AI)
- Custom interactive roadmaps built for Web Development and Generative AI masterclasses.
- Checklist-style progress tracking with interview-focused questions integrated directly into the DOM.
- Visually engaging graph-node system rendering roadmap paths dynamically based on curriculum JSON files.

### 🧠 Concept Revision
- **60+ algorithm patterns** with structural pseudocode templates.
- Covers every major paradigm: Sliding Window, Two Pointers, Backtracking, Monotonic Stack, Tries, and KMP.
- Implements spaced repetition tracking to ensure critical data structures are retained.

### 🏢 Company Questions Array
- **71 companies** · **4,188 LeetCode problems** extracted from real interview frequency data.
- Searchable company cards sorted by major technical sectors (Top Tech, Finance, Consulting, Indian Enterprise).

### 🔥 Interactive Streak Tracker
- GitHub-style heatmap rendering visual daily activity on the platform.
- Configurable daily problem goal and personal statistics logging.

---

## ✦ Technical Implementation

AlgoNova is engineered to be highly performant and operate locally via the browser's storage engine.

| Subsystem | Implementation Details |
|-------|-----------|
| **DOM Engine** | Vanilla HTML5 utilizing dynamic JavaScript document fragmentation without string parsing overhead. |
| **State Storage** | Utilizes browser `localStorage` to securely save all streaks, code notes, and roadmap progress persistently across sessions. |
| **Logic Core** | Vanilla JavaScript — strictly separated pure functions handling data models, algorithmic priority sorting, and state initialization. |
| **Styling** | Zero-dependency Vanilla CSS3. Implements advanced glassmorphic structures, custom properties for instant theme switching, and responsive breakpoint grids. |

**Zero dependencies. Zero build tools. Instant cold boots.**

---

## ✦ File Architecture

```
algonova/
├── index.html        → Main Application Shell & Landing View
├── styles.css        → Scalable Design System (Variables, Themes, Flex/Grids)
├── data.js           → Data Layer: 362 DSA problems with full solutions
├── companies.js      → Data Layer: Company Question Bank mapping
├── app.js            → Controller Layer: State persisting, rendering, and logic
└── README.md         → Operational Blueprint
```

---

## ✦ User Data Schema

All persistent progress is seamlessly stored locally for maximum privacy and retrieval speed:

| `localStorage` Key | Assigned Data Target |
|-----|------|
| `a2z_solved` | Boolean mapping of DSA problem completion |
| `a2z_notes` | User code snippets and personal technical notes |
| `cv_dev_subjects` | State tracker for Web Dev and AI planner nodes |
| `cv_streak` | Parsed ISO date strings logging activity timestamps |
| `cv_theme` | Active UI Theme settings |

> ⚠️ Clearing browser storage will purge internal state objects. 

---

<div align="center">
<i>AlgoNova — Engineered for technical excellence.</i>
</div>
