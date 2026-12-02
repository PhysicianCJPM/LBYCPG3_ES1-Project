# AnimoTrack — DLSU Student GWA & Course Load Tracker

A lightweight, responsive client-side web application built for **LBYCPG3 (Web Applications Laboratory)** at De La Salle University – Manila. **AnimoTrack** helps undergraduate engineering students record courses across academic terms, compute weighted Term GPA and Cumulative GWA on the DLSU 4.0 grading scale, verify Dean's Lister and projected Latin Honors standing, forecast required grades for target GWA goals, and visualize performance via native HTML5 `<canvas>` charts.

## Key Features

- **DLSU 4.0 Grading Engine:** Computes exact weighted Term GPA and Cumulative GWA while excluding `0`-unit non-academic courses from divisor weights.
- **Automated Honors Classification:** Classifies per-term **First Honors (≥ 3.400)** and **Second Honors (≥ 3.000)** Dean's Lister eligibility (requiring ≥ 12 academic units and no grade below `2.0`) alongside projected Cumulative Latin Honors (*Summa*, *Magna*, *Cum Laude*, *Honorable Mention*).
- **Target GWA Predictor:** Solves the exact average grade needed over upcoming units to hit a chosen target cumulative GWA, flagging whether the goal is already met, achievable, or mathematically exceeds `4.0`.
- **Interactive CRUD & Data Portability:** Add, edit, and delete courses with regex/boundary validation, automatic `localStorage` persistence, one-click BS CpE sample curriculum loading, JSON import/export, and CSV export.
- **Native HTML5 `<canvas>` Analytics:** HiDPI-scaled **Term GPA Trend** and **Grade Distribution** charts rendered directly using the Canvas 2D API (zero external charting libraries).
- **Responsive Bootstrap 5 Design:** Adapts smoothly across desktop, tablet, and mobile viewports using semantic HTML5 elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<footer>`).

## Project Structure

```text
Project/
├── .editorconfig              # Cross-editor formatting rules
├── .gitattributes             # Cross-platform LF/CRLF and binary handling
├── .gitignore                 # Excludes course guides, .docx, .pptx, videos, OS/IDE artifacts
├── README.md                  # Project documentation and run instructions
├── index.html                 # Semantic HTML5 + Bootstrap 5.3 application layout
├── css/
│   └── style.css              # Custom DLSU Animo-green theme & responsive clamp() typography
├── js/
│   ├── data.js                # DLSU 4.0 grade scale, honors thresholds & sample CpE courses
│   ├── algorithms.js          # Core deterministic algorithms (GWA, Honors, Predictor, Filter/Sort, Validation)
│   ├── charts.js              # HTML5 Canvas 2D HiDPI chart renderer
│   └── app.js                 # UI controller, CRUD modals, localStorage & JSON/CSV export/import
└── tests/
    └── verify_algorithms.mjs  # Zero-dependency Node.js automated test suite
```

## Running Locally

### Option 1: Direct Browser Open (Zero Setup)
Open `index.html` directly in Microsoft Edge, Google Chrome, or Firefox. All scripts use a zero-CORS browser namespace compatible with `file://`.

### Option 2: Local HTTP Server (Recommended)
```bash
# Using Python 3
python -m http.server 8000
# Then open http://localhost:8000 in your browser
```
Or launch with **VS Code Live Server**.

## Running Automated Algorithm Tests

Requires Node.js (v18+):

```bash
node tests/verify_algorithms.mjs
```

## Author

- **Name:** Calee Jann P. Mangunay
- **Course / Section:** LBYCPG3_ES1
- **Institution:** Gokongwei College of Engineering, De La Salle University – Manila
