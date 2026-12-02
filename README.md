# AnimoTrack — DLSU Student GWA & Course Load Tracker

[![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?logo=html5&logoColor=white)](https://html.spec.whatwg.org/)
[![CSS3](https://img.shields.io/badge/CSS3-Responsive-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?logo=bootstrap&logoColor=white)](https://getbootstrap.com/docs/5.3/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6_Vanilla-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Unit Tests](https://img.shields.io/badge/Algorithm_Tests-10%2F10_Passing-006837)](./tests/verify_algorithms.mjs)
[![Live Demo](https://img.shields.io/badge/GitHub_Pages-Live_Demo-006837?logo=githubpages&logoColor=white)](https://physiciancjpm.github.io/LBYCPG3_ES1-Project/)

A lightweight, zero-backend, responsive client-side web application built for **LBYCPG3 (Web Applications Laboratory)** at **De La Salle University – Manila**. **AnimoTrack** helps undergraduate engineering students track courses across academic terms, compute exact weighted Term GPA and Cumulative GWA on DLSU's 4.0 grading scale, verify Dean's Lister and Latin Honors eligibility, forecast target grades, and visualize performance via native HTML5 `<canvas>` 2D charts.

> **Live Deployment (GitHub Pages):** [https://physiciancjpm.github.io/LBYCPG3_ES1-Project/](https://physiciancjpm.github.io/LBYCPG3_ES1-Project/)

---

## Table of Contents

- [Overview & Motivation](#overview--motivation)
- [Key Features](#key-features)
- [Architecture & Project Structure](#architecture--project-structure)
- [Core Algorithms](#core-algorithms)
- [Getting Started (Run Locally)](#getting-started-run-locally)
- [Running Automated Tests](#running-automated-tests)
- [Data Format & Privacy](#data-format--privacy)
- [Deployment (GitHub Pages)](#deployment-github-pages)
- [Author & Academic Context](#author--academic-context)

---

## Overview & Motivation

Generic online GPA calculators rarely reflect De La Salle University's trimestral 4.0 grading policies—such as `0.5`-step grade increments, excluding `0`-unit non-academic courses (e.g., `LASARE1`) from the GWA divisor, enforcing minimum `12`-unit loads and `>= 2.0` per-course floors for Dean's Lister honors, or disqualifying Latin Honors upon a failing `0.0` grade.

**AnimoTrack** encodes these policies directly in deterministic, unit-tested client-side JavaScript paired with a mobile-first Bootstrap 5 interface and native HTML5 Canvas visualizations—requiring no database, build pipeline, or server setup.

---

## Key Features

| Module | Capabilities |
| :--- | :--- |
| **KPI Summary Strip** | Real-time Cumulative GWA (3 decimal places), total academic units, latest term Dean's Lister badge, and projected Latin Honors standing. |
| **Course Load Ledger** | Full CRUD (`Add`, `Edit`, `Delete`) via Bootstrap modal, live keyword search, term filter dropdown, and 6 deterministic sorting modes. |
| **DLSU Policy Engine** | Official 4.0 scale (`4.0`–`0.0`), automatic exclusion of `0`-unit non-academic courses, `< 12u` / `< 2.0` Dean's Lister guards, and `0.0` Latin Honors disqualification check. |
| **Target GWA Predictor** | Closed-form grade forecaster solving the exact average grade needed over upcoming units (`Already Secured`, `Achievable`, or `Exceeds 4.0 Scale` with maximum attainable GWA). |
| **HTML5 Canvas Analytics** | HiDPI-scaled **Term-by-Term GPA Trend** (with `3.4` First Honors DL threshold line) and **Grade Distribution** bar chart built with pure Canvas 2D API. |
| **Data Portability** | Automatic browser `localStorage` persistence, one-click BS CpE sample curriculum reset, Excel-ready **CSV export**, and validated **JSON export/import**. |

---

## Architecture & Project Structure

AnimoTrack follows strict separation of concerns using a zero-CORS UMD module pattern so the exact same JavaScript code runs seamlessly via direct `file://`, static HTTP servers (GitHub Pages), and Node.js unit tests.

```mermaid
flowchart LR
    UI["index.html + css/style.css\n(Semantic HTML5 + Bootstrap 5.3)"]
    APP["js/app.js\n(State, CRUD Modals, Export/Import)"]
    DATA["js/data.js\n(DLSU 4.0 Scale & Sample Data)"]
    ALG["js/algorithms.js\n(5 Pure Deterministic Algorithms)"]
    CHARTS["js/charts.js\n(HTML5 Canvas 2D HiDPI Renderer)"]
    STORE[("Browser localStorage\n& CSV/JSON Files")]
    TESTS["tests/verify_algorithms.mjs\n(Node.js Unit Suite)"]

    UI <--> APP
    APP --> DATA
    APP --> ALG
    APP --> CHARTS
    APP <--> STORE
    TESTS --> ALG
    TESTS --> DATA
```

```text
LBYCPG3_ES1-Project/
├── .editorconfig              # UTF-8, LF endings, and 2-space indentation rules
├── .gitattributes             # Cross-platform LF/CRLF and binary handling
├── .gitignore                 # Keeps local docs, slides, videos, and OS files out of Git
├── README.md                  # Project overview, architecture, testing, and deployment docs
├── index.html                 # Semantic HTML5 + Bootstrap 5.3 responsive dashboard
├── assets/
│   └── dlsu_logo.png          # Official DLSU seal used for navbar branding and favicon
├── css/
│   └── style.css              # DLSU Animo-green theme, grade pills, clamp() typography
├── js/
│   ├── data.js                # Official DLSU 4.0 grading scale, honors rules, BS CpE sample data
│   ├── algorithms.js          # Core GWA, honors, predictor, filter/sort, and regex algorithms
│   ├── charts.js              # Native HTML5 Canvas 2D GPA trend & grade distribution charts
│   └── app.js                 # UI controller, CRUD modals, localStorage, CSV/JSON portability
└── tests/
    └── verify_algorithms.mjs  # Zero-dependency Node.js test suite (10/10 cases)
```

---

## Core Algorithms

All computational logic is isolated in [`js/algorithms.js`](./js/algorithms.js):

| # | Algorithm | Logic / Mathematical Formula | Time Complexity |
| :-: | :--- | :--- | :---: |
| **1** | **Weighted GWA & Term GPA** | $\text{GWA} = \frac{\sum (g_i \cdot u_i)}{\sum u_i}$ over courses with $u_i > 0$ (`0`-unit courses excluded; empty-list safe) | $O(n)$ |
| **2** | **Honors & Standing Classifier** | Term DL requires $\ge 12$ units & min grade $\ge 2.0$ (`1st DL >= 3.400`, `2nd DL >= 3.000`); Cumulative Latin Honors checks for `0.0` disqualifications | $O(n)$ |
| **3** | **Target GWA Predictor** | $G_{\text{req}} = \frac{T(U_{\text{curr}} + U_{\text{next}}) - P_{\text{curr}}}{U_{\text{next}}}$; reports feasibility and max attainable GWA $G_{\max}$ | $O(1)$ |
| **4** | **Search, Filter & Sort** | Case-insensitive keyword + term filtering followed by immutable 6-mode deterministic sort with course-code tie-breaking | $O(n \log n)$ |
| **5** | **Regex & Boundary Validation** | Enforces `/^[A-Z]{3,7}[0-9]{0,2}[A-Z]?$/`, integer units `[0..6]`, official DLSU 4.0 scale values, and duplicate `(term, code)` rejection | $O(n)$ |

---

## Getting Started (Run Locally)

### Prerequisites
- Any modern web browser (Microsoft Edge, Google Chrome, Firefox, or Safari).
- *(Optional)* **Node.js v18+** to run automated unit tests, or **Python 3** / **VS Code Live Server** for local HTTP serving.

### 1. Clone the Repository
```bash
git clone https://github.com/PhysicianCJPM/LBYCPG3_ES1-Project.git
cd LBYCPG3_ES1-Project
```

### 2. Launch the Application
- **Option A — Direct Browser Open (Zero Setup):** Double-click `index.html` to open directly in your browser (`file://` fully supported).
- **Option B — Local HTTP Server (Recommended):**
  ```bash
  python -m http.server 8000
  ```
  Then open [http://localhost:8000](http://localhost:8000).
- **Option C — VS Code Live Server:** Right-click `index.html` and choose **Open with Live Server**.

---

## Running Automated Tests

Run the zero-dependency unit test suite from the repository root:

```bash
node tests/verify_algorithms.mjs
```

Expected output:

```text
[PASS] TC-01: Weighted Cumulative GWA excludes 0-unit non-academic courses
[PASS] TC-02: Weighted GWA handles empty course list safely without NaN
...
[PASS] TC-10: Regex course code, boundary units, DLSU grade scale, and duplicate validation

Summary: 10/10 tests passed.
```

---

## Data Format & Privacy

- **100% Client-Side Privacy:** All course entries stay in your browser's `localStorage` (`animotrack_courses_v1`). No data is transmitted to external servers.
- **JSON Import/Export Schema:**
  ```json
  [
    {
      "id": "c-301",
      "term": "AY 2025-2026 T3",
      "code": "LBYCPG3",
      "title": "Web Applications Laboratory",
      "units": 2,
      "grade": 4.0
    }
  ]
  ```

---

## Deployment (GitHub Pages)

Because AnimoTrack uses relative asset paths (`./css/`, `./js/`) and HTTPS Bootstrap 5 CDN links with `index.html` at the repository root, it deploys directly to **GitHub Pages** with zero build configuration:

1. Push your latest `main` branch to GitHub (`git push origin main`).
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Source: Deploy from a branch**, choose **`main`** and **`/ (root)`**, then click **Save**.
4. Wait ~1–2 minutes for the Actions deployment workflow to complete, then open:
   `https://physiciancjpm.github.io/LBYCPG3_ES1-Project/`

---

## Author & Academic Context

- **Author:** Calee Jann P. Mangunay (`12128767`)
- **Course / Section:** `LBYCPG3_ES1` — Web Applications Laboratory
- **Instructor:** Ronnel Agulto, PhD
- **Institution:** Department of Computer Engineering, Gokongwei College of Engineering, De La Salle University – Manila
