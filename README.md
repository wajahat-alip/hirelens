# HireLens

**Enterprise Bulk Resume Screening, Candidate Ranking & Interview Intelligence Workspace**

HireLens helps software houses, recruiters, HR teams, and engineering managers screen dozens of resumes in seconds, rank candidates transparently against a weighted rubric, verify every claimed skill with verbatim resume quotes, and generate tailored interview kits — all directly in the browser with **zero mandatory backend or API keys**.

---

## Why Use HireLens? (Key Benefits)

- **Save hours of manual screening:** Drop a batch of `.pdf`, `.txt`, or `.md` resumes at once and get a ranked shortlist immediately instead of opening files one by one.
- **Evidence-backed decisions (no black box):** Every matched skill links to the exact quoted line and line number from the candidate's resume proving it, alongside clearly highlighted missing skills and risk flags.
- **Fair, repeatable scoring:** Customize **Must-Have Skills**, **Nice-to-Have Skills**, **Minimum Years of Experience**, and percentage weights (**Skills / Experience / Project Impact**) — moving a slider re-ranks the entire pool instantaneously.
- **Better technical interviews:** Automatically generates **5 role-specific interview questions** targeting each candidate's actual skill gaps and claimed projects, paired with collapsible **"What a strong answer looks like"** rubrics.
- **Fast hiring manager handoff:** Compare 2–3 finalists side-by-side, inspect pool-wide skill gaps in Analytics, export a clean **Excel-ready CSV**, or print a structured **Hiring Manager Report** straight to PDF.
- **Private by default:** In Smart Local Engine mode, resumes are parsed and scored entirely on your device. No files leave your browser.

---

## How It Works

```text
Bulk Resume Upload (.pdf, .txt, .md)
        │
        ▼
Client-Side Parser (pdfjs-dist local worker + line reconstruction)
  • Graceful per-file error recovery (one corrupt PDF never stops the batch)
  • Auto-extracts name, email, GitHub/LinkedIn/portfolio links & role title
        │
        ▼
Dual Execution Screening Engine (src/engine/screeningEngine.js)
  • Mode 1: Smart Local Engine (Default — Zero API Keys)
      - Exact + synonym technical skill matching (skillOntology.js)
      - Overlapping date-range & MM/YYYY experience deduplication
      - Quantified metric & engineering impact detection
      - Automated red-flag checks (missing core stack, short tenure,
        no GitHub/portfolio, below min years, unquantified bullets)
      - 5-question tailored interview kit generator
  • Mode 2: Live LLM Mode (Optional BYOK — OpenAI, Gemini, OpenRouter)
      - Deep semantic scoring + LLM-written executive summary & questions
      - Automatic fallback to Local Engine scores if an API call fails
        │
        ▼
Interactive Hiring Workspace
  • Ranked Leaderboard  →  Deep-Dive Inspector  →  Compare  →  Analytics & Exports
```

### Scoring Rubric & Fit Tiers

Scores are calculated on a **0–100** scale using your normalized rubric weights:

| Component | Default Weight | What It Measures |
| --- | --- | --- |
| **Skills Match** | 55% | Weighted combination of **Must-Have Skills** (80%) and **Nice-to-Have Skills** (20%), boosted when skills appear in real project/experience bullets |
| **Experience Fit** | 25% | Parsed work-history duration (overlapping roles deduplicated) compared against your minimum-years target, with a tenure stability adjustment |
| **Project Impact** | 20% | Quantified outcomes (percentages, revenue/cost savings, scale metrics, latency improvements) paired with strong action verbs |

| Fit Tier | Rule |
| --- | --- |
| **Strong Fit** | Overall score `>= 75` and at least `65%` of must-have skills matched |
| **Review** | Overall score `>= 52` (or missing core skills despite strong overall signals) |
| **Pass** | Overall score `< 52` |

---

## How to Use HireLens (Step-by-Step)

### 1. Run Locally

**Prerequisites:** Node.js 18+ and npm

```bash
git clone https://github.com/wajahat-alip/hirelens.git
cd hirelens
npm install
npm run dev
```

Open the local URL shown in your terminal (for example `http://localhost:5173`).

### 2. Test Instantly with Preloaded Demo Data

HireLens opens preloaded with:
- **2 Job Descriptions:** *Senior Full-Stack Engineer* and *AI Automation Developer*
- **6 Realistic Sample Resumes** spanning `Strong Fit`, `Review`, and `Pass` tiers

Switch between the two roles in the left **Target role** sidebar to watch the entire leaderboard, skill gaps, and interview kits re-rank live.

### 3. Configure Your Own Job Description & Rubric

1. Expand **Job description** in the left sidebar and paste your JD text.
2. Click **Auto-extract** to automatically populate Must-Have skills, Nice-to-Have skills, and Minimum Experience.
3. Add or remove individual skill tags manually if needed.
4. Drag the **Scoring weights** sliders (**Skills match**, **Experience fit**, **Project impact**) to prioritize what matters most for your team. Every change re-ranks candidates instantly.

### 4. Upload Resumes in Bulk

- Drag and drop multiple `.pdf`, `.txt`, or `.md` files into the **Bulk resume intake** zone (or click **Upload resumes**).
- Watch the live batch progress bar and per-file receipt showing parsed character count, extracted candidate name/email, and clear error messages for any corrupt or scanned/image-only PDF.
- Use **Load 6 samples** anytime to restore demo resumes, or the trash icon to clear the workspace.

### 5. Triage Candidates on the Leaderboard

- Filter instantly by **Fit tier** (`All`, `Strong Fit`, `Review`, `Pass`), **Status** (`All`, `Shortlisted`, `Rejected`, `Unreviewed`), **Min score** slider, or keyword search.
- Click any candidate row to open their **Deep-Dive Inspector** on the right, showing:
  - **Score breakdown** bars
  - **Evidence-backed skill matrix** with exact verbatim resume quotes (`L#` line references)
  - **Risk & verification flags**
  - **Tailored interview kit** (5 questions with collapsible *"What a strong answer looks like"* rubrics and a **Copy kit** button)
  - **Raw text** toggle to inspect the exact extracted resume text

#### Keyboard Shortcuts (Leaderboard)

| Key | Action |
| --- | --- |
| `/` | Focus candidate search bar |
| `J` / `↓` | Select next candidate |
| `K` / `↑` | Select previous candidate |
| `S` | Toggle **Shortlist** for selected candidate |
| `R` | Toggle **Reject** for selected candidate |
| `C` | Add / remove selected candidate from **Compare** |
| `Esc` | Blur search / input field |

### 6. Compare Finalists Side-by-Side

Open the **Compare** tab to inspect **2 to 3 candidates** side-by-side across weighted breakdowns, skill-by-skill evidence quotes, experience/tenure, top quantified metrics, and screening risks. Shortlist or reject directly from the comparison columns.

### 7. Review Pipeline Analytics & Export Reports

Open the **Analytics** tab to view:
- KPI cards (Screened candidates, Average match score, Strong fit rate, Shortlist conversion)
- Candidate **Score distribution** bar chart
- **Shortlist conversion funnel**
- **Most common missing skills** across the applicant pool

From the top bar (or Analytics tab), export in one click:
- **Export shortlist / Export CSV:** Downloads an RFC-4180 UTF-8 CSV (Excel-compatible with BOM) including scores, skills, risk flags, and review status.
- **Hiring report:** Opens a print-calibrated executive report modal scoped to your Shortlist, Top 3, or All candidates — click **Print / Save PDF** to save a clean PDF packet.

### 8. Optional: Enable Live LLM Mode

1. Click **Local Engine** in the top navigation bar to open **Screening engine settings**.
2. Switch to **Live LLM Mode (BYOK)**.
3. Choose **OpenAI**, **Google Gemini**, or **OpenRouter**, confirm the model ID, and paste your API key.
4. Click **Test key**, then **Save engine settings**.
5. Use **Evaluate with LLM** inside any candidate inspector or **Run LLM batch** above the leaderboard.

> **Note:** Your API key is stored solely in your browser's `localStorage` and sent directly from your browser to the provider you select only when you trigger an LLM evaluation.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Lucide React
- **Client-Side PDF Parsing:** `pdfjs-dist` (bundled local Vite worker, no external CDN required)
- **Charts & Analytics:** Recharts
- **Testing:** Vitest

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest unit test suite (`src/engine/screeningEngine.test.js`) |

## Project Structure

```text
hirelens/
├── index.html
├── vite.config.js
└── src/
    ├── App.jsx                            # Main workspace shell, state, shortcuts & routing
    ├── index.css                          # Dark-graphite tokens, dialog/slider styles & @media print
    ├── data/
    │   └── sampleData.js                  # 2 preloaded JDs + 6 sample candidate resumes
    ├── engine/
    │   ├── pdfParser.js                   # Batch pdfjs-dist / TXT / MD client-side parser
    │   ├── skillOntology.js               # Synonym ontology & JD rubric auto-extractor
    │   ├── screeningEngine.js             # Local NLP/rubric engine + optional Live LLM mode
    │   └── screeningEngine.test.js        # Vitest unit tests (9 tests)
    ├── utils/
    │   └── exportUtils.js                 # RFC-4180 CSV exporter & interview kit formatter
    └── components/
        ├── TopBar.jsx
        ├── RubricSidebar.jsx
        ├── BulkUploadZone.jsx
        ├── CandidateLeaderboard.jsx
        ├── CandidateInspector.jsx
        ├── CompareView.jsx
        ├── AnalyticsView.jsx
        ├── SettingsModal.jsx
        └── HiringManagerReportModal.jsx
```

## Privacy & Security

- **Local Engine (Default):** 100% client-side execution. No resume text, contact info, or rubric data is uploaded to any server.
- **Live LLM Mode (Optional):** API keys live exclusively in browser `localStorage` and are never written to any backend or committed to source control.
