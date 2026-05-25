# AI Dashboard — Developer Onboarding

## What This Project Is

A personal dashboard for tracking the AI industry: company news, new model releases, job market trends, a personal learning hub, and a CV tailoring tool. It is a single-user local app — no backend auth, no multi-tenancy.

## Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Framework | React 18 + Vite | Fast dev server, JSX, component model |
| Styling | Tailwind CSS | Utility-first, no context-switching |
| State | Zustand | Lightweight global store, no boilerplate |
| Routing | React Router v6 | Tab-level navigation |
| AI calls | Anthropic SDK (claude-sonnet-4-6) | CV tailoring, JD summarization |
| News data | NewsAPI.org (free tier) | RSS/API for company-specific queries |
| Persistence | localStorage + JSON files in `/data` | No database needed for personal use |

## Folder Structure

```
AI Dashboard/
├── CLAUDE.md          ← this file (onboarding)
├── docs/
│   ├── CONTEXT.md     ← vision + decisions doc
│   └── GOTCHAS.md     ← known pitfalls and API quirks
├── index.html
├── vite.config.js
├── tailwind.config.js
├── package.json
├── .env               ← API keys (never commit)
├── .env.example       ← template for keys
├── src/
│   ├── main.jsx
│   ├── App.jsx        ← root layout + router
│   ├── components/    ← shared UI (Navbar, Card, Badge, etc.)
│   ├── tabs/
│   │   ├── CompanyNews/
│   │   │   ├── index.jsx       ← company selector + news feed
│   │   │   └── CompanyTab.jsx  ← per-company news list
│   │   ├── JobMarket/
│   │   │   └── index.jsx
│   │   ├── LearningHub/
│   │   │   └── index.jsx
│   │   ├── CVManager/
│   │   │   └── index.jsx
│   │   └── DeploymentLab/
│   │       └── index.jsx
│   ├── store/
│   │   └── index.js   ← Zustand store (news cache, CV, learning items)
│   ├── hooks/
│   │   └── useNews.js ← fetches + caches news per company
│   └── data/
│       ├── companies.json     ← list of tracked companies + query keywords
│       ├── learning.json      ← manually curated learning resources
│       └── cv.json            ← uploaded CV stored as structured JSON
└── public/
```

## How to Run

```bash
npm install
npm run dev        # starts Vite dev server at http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview production build locally
```

Copy `.env.example` to `.env` and fill in:
```
VITE_NEWS_API_KEY=your_newsapi_key
VITE_ANTHROPIC_API_KEY=your_anthropic_key
```

## Key Conventions

**News data** — fetched via `useNews(company)` hook, cached in Zustand store keyed by company slug (e.g. `"anthropic"`, `"google"`). Raw API responses are normalized to `{ title, url, publishedAt, source, summary }` before storing. Cache TTL is 30 minutes (stored with timestamp in localStorage).

**Tab structure** — each top-level tab lives in `src/tabs/<TabName>/index.jsx`. Tabs are registered in `src/App.jsx` in the `TABS` array — add a new entry there to wire up routing and the navbar.

**Company list** — defined in `src/data/companies.json`. Each entry: `{ slug, name, color, newsQuery }`. `newsQuery` is the string passed to NewsAPI (e.g. `"Anthropic AI"`, `"Google DeepMind"`). To add a new company, only edit this file.

**Learning resources** — stored in `src/data/learning.json` as `{ skill, items: [{ type, title, url, tags }] }`. Types: `"course"`, `"video"`, `"book"`, `"article"`.

**CV tailoring** — CV is stored as plain text in `src/data/cv.json` under key `"raw"`. The CV Manager tab sends `cv.raw` + the pasted JD to Claude and streams the tailored version back.

**Environment variables** — all Vite env vars must be prefixed `VITE_` to be accessible in the browser bundle. Never hardcode keys.

## Task Tracking

- **`TASKS.md`** (root) — sprint board. Claude reads this every session to know what to build next. Move tasks between sections (To Do → In Progress → In Review → Done) as work progresses.
- **`docs/tasks-dashboard.html`** — visual JIRA-style board. Open directly in a browser (no server needed). The `TASKS` object in the `<script>` block mirrors TASKS.md. **Both files must be kept in sync** — whenever a task moves in TASKS.md, update the JS object in the HTML too.

## Mandatory Session Workflow

Follow this for every feature, no exceptions:

### Step 1 — Plan (before any code)
- Spawn a **Plan agent** (`subagent_type=Plan`) to design the approach.
- Save the approved plan to `docs/plans/YYYY-MM-DD_<feature-slug>.md`.
- Do not write a single line of implementation code until the plan is approved.

### Step 2 — Implement with sub-agents
- Use **sub-agents** for independent work that can run in parallel (e.g. building two components at once, researching an API while scaffolding another file).
- Keep the main context window clean — delegate heavy lifting to agents.

### Step 3 — Code review agent (after implementation)
- Spawn a **code-reviewer agent** (`subagent_type=code-reviewer` or `Skill(code-review)`) to check the diff for correctness bugs, security issues, and convention violations.
- Fix any findings before moving on.

### Step 4 — Build check agent (after review)
- Spawn an agent to run `npm run build` and verify zero errors and zero warnings.
- If the build fails, fix and re-run — do not hand off a broken build.

### Step 5 — Done
- User handles all manual UI/feature testing independently.
- Update the checklist in `docs/CONTEXT.md` to mark the feature complete.
- **At the end of every session** — any error, API quirk, unexpected behaviour, failed approach, or build workaround encountered during the session must be logged in `docs/GOTCHAS.md`. Do this before the session ends, regardless of whether a feature is complete.

See `docs/superpowers/README.md` for the full superpower reference.
See `docs/plans/README.md` for plan naming convention.
