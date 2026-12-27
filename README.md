# HireLens

**Enterprise Bulk Resume Screening, Candidate Ranking, and Interview Intelligence Workspace** built with React, Vite, Tailwind CSS, `pdfjs-dist`, Lucide Icons, and Recharts.

## Key Features

- **Client-Side Batch Resume Parsing (`pdfjs-dist`):** Drag-and-drop multiple `.pdf`, `.txt`, and `.md` resumes simultaneously. Text extraction runs in the browser with a locally bundled pdf.js worker, live progress bar, auto-extracted name/email/links, and graceful per-file error handling.
- **Dual Execution Screening Engine (`src/engine/screeningEngine.js`):**
  - **Smart Local Engine (Default):** Zero API keys required. Deterministic rubric scoring with exact + synonym technical skill matching, verbatim quoted resume evidence, overlapping date-range experience parsing, quantified impact detection, automated red-flag checks, and JD rubric auto-extraction.
  - **Live LLM Mode (Optional BYOK):** Connect OpenAI, Google Gemini, or OpenRouter API keys (stored exclusively in browser `localStorage`) for deep semantic scoring and LLM-generated interview kits, with automatic fallback to Local Engine scores.
- **Weighted Rubric & Instant Re-Ranking:** Edit the Job Description, Must-Have / Nice-to-Have skills, minimum years of experience, and custom scoring weights (Skills, Experience, Project Impact) to re-rank all candidates immediately.
- **Ranked Leaderboard & Deep-Dive Inspector:** Dense enterprise table with fit-tier, status, minimum-score, and keyword filters plus keyboard shortcuts (`J`/`K` navigate, `/` search, `S` shortlist, `R` reject, `C` compare). Inspect score breakdowns, quoted skill evidence, risk flags, and 5 tailored interview questions with collapsible **"What a strong answer looks like"** rubrics.
- **Side-by-Side Candidate Compare:** Compare 2–3 finalists across weighted breakdowns, skill-by-skill evidence, experience/tenure, top quantified metrics, and risk flags.
- **Pipeline Analytics & Exports:** Score distribution chart, shortlist conversion funnel, most common missing skills across the applicant pool, RFC-4180 UTF-8 BOM **CSV Export**, and a print-ready **Hiring Manager Report** modal (`window.print()`).

## Preloaded Demo Data

Opens with 2 Job Descriptions (*Senior Full-Stack Engineer* and *AI Automation Developer*) and 6 realistic sample resumes so every workflow can be tested in one click.

## Tech Stack

- **UI:** React 19, Vite 6, Tailwind CSS 4, Lucide React
- **Parsing:** `pdfjs-dist` (local Vite worker bundle)
- **Analytics:** Recharts
- **Testing:** Vitest

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Create a production build in `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run the Vitest screening engine test suite

## Privacy

In the default **Smart Local Engine** mode, resume files are parsed and scored entirely in your browser and never leave your device. API keys entered for optional **Live LLM Mode** are stored solely in `localStorage`.
