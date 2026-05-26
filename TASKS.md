# TASKS — AI Dashboard Sprint Board

> Claude Code reads this at the start of every session to know what to build next.
> Update status by moving tasks between sections. Mirror every change in `docs/tasks-dashboard.html`.
> Always include the date a task is started or completed.
>
> **Planning session in progress.** Plans live in `docs/plans/`. No code until all P1 tasks are planned.
> Use the Plan agent for each unplanned task. Move to Planning after approval. Move to In Progress when implementation starts.

## Legend
- Priority: `P0` critical · `P1` high · `P2` medium · `P3` low
- Tags: `[setup]` `[company-news]` `[job-market]` `[learning-hub]` `[cv-manager]` `[deployment]` `[infra]` `[docs]`

---

## In Progress
_Nothing in progress yet._

---

## Planning
_Plan written and approved — awaiting implementation._

### Backend + Frontend Scaffold
Plan: [`docs/plans/2026-05-26_backend-frontend-scaffold.md`](docs/plans/2026-05-26_backend-frontend-scaffold.md) — approved 2026-05-26

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #028 | P1 | `docker-compose.yml` — Postgres service + named volume + db init | `[infra]` | 2026-05-26 |
| #031 | P1 | Root `package.json` + `concurrently` — `npm start` runs Postgres + backend + frontend | `[infra]` | 2026-05-26 |
| #029 | P1 | Backend scaffold — Express server, routes folder, pg pool, CORS | `[infra]` | 2026-05-26 |
| #030 | P1 | DB schema — `storage/migrations/001_init.sql` | `[infra]` | 2026-05-26 |
| #011b | P1 | Groq SDK integration + LLM routing helper (`backend/src/lib/llm.js`) | `[setup]` | 2026-05-26 |
| #010 | P1 | Scaffold React + Vite + Tailwind + Zustand + React Router | `[setup]` | 2026-05-25 |
| #011 | P1 | Recreate `.env.example` (was deleted from repo) | `[setup]` | 2026-05-25 |
| #011c | P1 | Zustand store schema — define all slices (news, cv, learning, bookmarks) | `[infra]` | 2026-05-26 |
| #012 | P1 | Build Navbar + routing skeleton — 6 company tabs + 4 feature tabs; company tabs have 6 sub-tabs each | `[infra]` | 2026-05-25 |
| #015 | P1 | `companies.json` — 6 companies (Anthropic, Google, Meta, Amazon, Microsoft, OpenAI) with slugs + OR-queries | `[company-news]` | 2026-05-25 |

### Company News — Backend
Plan: [`docs/plans/2026-05-26_company-news-backend.md`](docs/plans/2026-05-26_company-news-backend.md) — approved 2026-05-26

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #013b | P2 | News categorization into sub-tabs via Groq (classify each article into Models / Products / Developments / Research / Funding) | `[company-news]` | 2026-05-26 |
| #014b | P2 | Groq one-line article summarization integrated into useNews pipeline | `[company-news]` | 2026-05-26 |
| #032 | P2 | Backend news routes — fetch from Newsdata.io + Groq categorization/summarization, cache in Postgres with 30 min TTL | `[company-news]` | 2026-05-26 |

### Company News — Frontend
Plan: [`docs/plans/2026-05-26_company-news-frontend.md`](docs/plans/2026-05-26_company-news-frontend.md) — approved 2026-05-26

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #013 | P1 | Generic CompanyTab component — 6 sub-tabs (Models, Products, Developments, Research, Funding, Ecosystem), rendered per slug | `[company-news]` | 2026-05-25 |
| #014 | P1 | `useNews` hook — fetch, normalize, cache with 30 min TTL | `[company-news]` | 2026-05-25 |

---

## To Do

### Company News

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #013c | P2 | Search / filter within company news feed (client-side) | `[company-news]` | 2026-05-26 |
| #013d | P2 | Auto-refresh every 30 min + manual refresh button | `[company-news]` | 2026-05-26 |
| #016 | P2 | Ecosystem sub-tab per company — tools, SDKs, plugins, CLIs (manually curated, driven by companies.json) | `[company-news]` | 2026-05-25 |
| #022 | P3 | Bookmark / mark-as-read on news items | `[company-news]` | 2026-05-25 |

### Job Market

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #017a | P2 | Job Market tab — Adzuna API integration + job listings display | `[job-market]` | 2026-05-26 |
| #017b | P2 | Skills frequency chart (ranked bar chart from listings) | `[job-market]` | 2026-05-26 |
| #017c | P2 | Filter by role (MLE, Data Scientist, AI Engineer, Research Scientist) | `[job-market]` | 2026-05-26 |
| #017d | P2 | Filter by location / remote | `[job-market]` | 2026-05-26 |
| #017e | P3 | Salary range display where available | `[job-market]` | 2026-05-26 |

### Learning Board

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #018a | P1 | Learning board UI — topic sidebar (grouped by category) + Kanban per topic (To Do / In Progress / Done) | `[learning-hub]` | 2026-05-26 |
| #018b | P1 | Add / edit / delete learning tasks and topics — full CRUD UI | `[learning-hub]` | 2026-05-26 |
| #018c | P1 | Flat "All Tasks" view with topic + status + source filters | `[learning-hub]` | 2026-05-26 |
| #018d | P2 | Task detail panel — reason, source article, added_at, notes; bidirectional status selector (To Do ↔ In Progress ↔ Done) | `[learning-hub]` | 2026-05-26 |
| #018e | P2 | Learning log per task — add/edit/delete resource entries (URL, title, notes) saved while studying; full CRUD to Postgres | `[learning-hub]` | 2026-05-26 |
| #018f | P2 | "Add to Learn" button on news cards → user picks topic → task created with reason + source URL in Postgres | `[learning-hub]` | 2026-05-26 |
| #036 | P1 | Pre-seed curriculum — `storage/seeds/learning_seed.sql` with full AI Engineer + Data Scientist topics and tasks | `[learning-hub]` | 2026-05-26 |

### CV Manager

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #019a | P1 | CV Manager tab — upload/paste CV + paste JD UI | `[cv-manager]` | 2026-05-26 |
| #019b | P1 | Claude integration — stream tailored CV back (with `isMounted` guard) | `[cv-manager]` | 2026-05-26 |
| #019c | P2 | Side-by-side diff view (original vs tailored) | `[cv-manager]` | 2026-05-26 |
| #019d | P2 | Download tailored CV as `.txt` / copy to clipboard | `[cv-manager]` | 2026-05-26 |
| #023 | P3 | CV tailoring history (keyed by date + JD snippet) | `[cv-manager]` | 2026-05-25 |

### Deployment Lab

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #020a | P2 | Platform cards — Vercel, Netlify, Railway, AWS, Azure, GCP | `[deployment]` | 2026-05-26 |
| #020b | P2 | Cross-cutting tool cards — Docker, K8s, GitHub Actions, Terraform, Grafana | `[deployment]` | 2026-05-26 |
| #020c | P2 | Concept cards — DNS, CDN, serverless vs containers, CI/CD anatomy | `[deployment]` | 2026-05-26 |
| #021 | P2 | Deployment skill path — Beginner → Intermediate → Advanced roadmap | `[deployment]` | 2026-05-25 |
| #024 | P3 | Personal deployment log — track deployments + notes | `[deployment]` | 2026-05-25 |
| #025 | P3 | Project ideas — step-by-step deploy guides | `[deployment]` | 2026-05-25 |

### Responsive Design

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #037 | P1 | Responsive layout — mobile navbar (hamburger/bottom nav), scrollable company sub-tabs, stacked cards | `[infra]` | 2026-05-26 |

### Deployment

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #038 | P1 | Vercel deployment — connect repo, set env vars (`VITE_API_BASE_URL` pointing to Railway) | `[infra]` | 2026-05-26 |
| #039 | P1 | Railway deployment — Express backend + Postgres, set all backend env vars | `[infra]` | 2026-05-26 |
| #040 | P1 | Production CORS config — Express allows Vercel URL; local dev allows localhost:5173 | `[infra]` | 2026-05-26 |

### Backend / Database

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #033 | P2 | Backend jobs routes — proxy Adzuna API, cache listings in Postgres | `[job-market]` | 2026-05-26 |
| #034 | P2 | Backend CV routes — store/retrieve CV versions in Postgres | `[cv-manager]` | 2026-05-26 |
| #035 | P2 | Backend learning routes — CRUD for topics, tasks, task resources + news-routing; endpoints: `/api/learning/topics`, `/api/learning/tasks`, `/api/learning/tasks/:id/resources` | `[learning-hub]` | 2026-05-26 |

---

## In Review
_Nothing in review yet._

---

## Done

| ID | Priority | Task | Tag | Completed |
|----|----------|------|-----|-----------|
| #001 | P0 | CLAUDE.md — full onboarding doc with tech stack, structure, conventions | `[docs]` | 2026-05-25 |
| #002 | P0 | CONTEXT.md — vision doc with companies, features, decisions checklist | `[docs]` | 2026-05-25 |
| #003 | P0 | GOTCHAS.md — pre-populated with API quirks and known pitfalls | `[docs]` | 2026-05-25 |
| #004 | P0 | TASKS.md — sprint board with all tasks | `[docs]` | 2026-05-25 |
| #005 | P0 | docs/tasks-dashboard.html — visual JIRA-style kanban board | `[docs]` | 2026-05-25 |
| #006 | P1 | .claude/settings.json — pre-approved commands + blocked dangerous ops | `[setup]` | 2026-05-25 |
| #007 | P1 | .claudeignore — node_modules, .env, cv.json, cache files excluded | `[setup]` | 2026-05-25 |
| #008 | P1 | docs/ folder structure — plans/, superpowers/, with README files | `[docs]` | 2026-05-25 |
| #009 | P1 | docs/plugins.md — Claude plugin tracker with install status | `[docs]` | 2026-05-25 |
| #009b | P2 | docs/integration-brief.html — how dashboard + Jarvis connect to website | `[docs]` | 2026-05-25 |
| #009c | P2 | frontend-design plugin installed and active | `[setup]` | 2026-05-25 |
