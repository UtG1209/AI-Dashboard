# TASKS — AI Dashboard Sprint Board

> Claude Code reads this at the start of every session to know what to build next.
> Update status by moving tasks between sections. Mirror every change in `docs/tasks-dashboard.html`.
> Always include the date a task is started or completed.

## Legend
- Priority: `P0` critical · `P1` high · `P2` medium · `P3` low
- Tags: `[setup]` `[company-news]` `[job-market]` `[learning-hub]` `[cv-manager]` `[deployment]` `[infra]` `[docs]`

---

## In Progress
_Nothing in progress yet._

---

## To Do

| ID | Priority | Task | Tag | Added |
|----|----------|------|-----|-------|
| #010 | P1 | Scaffold React + Vite + Tailwind + Zustand + React Router | `[setup]` | 2026-05-25 |
| #011 | P1 | Create `.env.example` with all required keys | `[setup]` | 2026-05-25 |
| #012 | P1 | Build Navbar + routing skeleton (all 5 tabs wired) | `[infra]` | 2026-05-25 |
| #013 | P1 | Company News tab — company selector + news feed | `[company-news]` | 2026-05-25 |
| #014 | P1 | `useNews` hook — fetch, normalize, cache with 30min TTL | `[company-news]` | 2026-05-25 |
| #015 | P1 | `companies.json` — all 10 companies with slugs + queries | `[company-news]` | 2026-05-25 |
| #016 | P2 | Ecosystem panel per company — tools, SDKs, plugins, CLIs | `[company-news]` | 2026-05-25 |
| #017 | P2 | Job Market tab — listings + skills frequency chart | `[job-market]` | 2026-05-25 |
| #018 | P2 | Learning Hub tab — resources by skill, add/edit UI | `[learning-hub]` | 2026-05-25 |
| #019 | P2 | CV Manager tab — upload CV, paste JD, Claude tailors it | `[cv-manager]` | 2026-05-25 |
| #020 | P2 | Deployment Lab tab — platform cards + concept cards | `[deployment]` | 2026-05-25 |
| #021 | P2 | Deployment skill path — Beginner → Intermediate → Advanced | `[deployment]` | 2026-05-25 |
| #022 | P3 | Bookmark / mark-as-read on news items | `[company-news]` | 2026-05-25 |
| #026 | P2 | Migrate CV history + bookmarks + learning progress to IndexedDB (idb package) | `[infra]` | 2026-05-25 |
| #027 | P3 | Supabase migration — Postgres tables for CV history, bookmarks, learning progress | `[infra]` | 2026-05-25 |
| #023 | P3 | CV tailoring history (past versions keyed by date + JD) | `[cv-manager]` | 2026-05-25 |
| #024 | P3 | Personal deployment log — track deployments + notes | `[deployment]` | 2026-05-25 |
| #025 | P3 | Project ideas — step-by-step deploy guides for this app | `[deployment]` | 2026-05-25 |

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
