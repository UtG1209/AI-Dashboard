# GOTCHAS — Known Pitfalls & "Don't Do This Again"

This file is read by Claude Code at session start. Document every API quirk, broken approach, or hard-won lesson here so it is never repeated.

---

## News APIs

### News API — Newsdata.io (replaces NewsAPI)
- **Why switched:** NewsAPI free tier is localhost-only — blocked on Railway. Newsdata.io works from any server.
- **Free tier:** 200 credits/day = 2,000 articles/day. Each API call = 1 credit = up to 10 articles. More than enough for 6 companies with 30 min caching (~12–20 credits/day realistic usage).
- **Docs:** https://newsdata.io/documentation
- **Key param:** `q` for keyword query, `language=en`, `category` filter available.

### Newsdata.io — Query Sensitivity
- **Problem:** Broad queries like `"Google"` return irrelevant results (Google Maps, Shopping, etc.).
- **Fix:** Use specific OR-queries like `"Google DeepMind OR Gemini OR Google AI"`. Defined in `companies.json` — tune there, not in code.

### Newsdata.io — Article Deduplication
- **Problem:** Same article can appear across multiple company queries.
- **Fix:** Deduplicate by `link` field (Newsdata.io's URL field) before inserting into `news_cache`.

### Newsdata.io — 30 Min Cache
- **Why:** 200 credits/day ÷ 6 companies = ~33 credits per company per day max. With 30 min caching and realistic usage (a few tab opens per day), actual usage is ~2–6 credits/company/day.
- **Fix:** Store `fetched_at` in `news_cache`. Backend checks: if `fetched_at > NOW() - INTERVAL '30 minutes'`, return cached rows. Only call Newsdata.io if stale.

---

## Job Market APIs

### LinkedIn — Do Not Scrape
- **Problem:** LinkedIn actively blocks scrapers and will ban IPs. There is no official public job search API.
- **Fix:** Use Adzuna API (free tier, has AI/ML job listings) or the GitHub Jobs API mirror. Never attempt to scrape LinkedIn.

### Adzuna API — Skill Extraction
- **Problem:** Adzuna does not return a structured "skills" field — skills must be parsed from the raw job description text.
- **Fix:** Either use a simple keyword frequency count against a known skills list, or send description snippets to Claude for extraction. Don't expect structured data.

---

## Groq API

### Groq is Free but Has Rate Limits
- **Free tier limits:** 30 req/min, 14,400 req/day on `llama-3.1-8b-instant`. More than enough for personal use.
- **Fix:** Still cache results where possible — don't re-summarize the same article twice.

### Groq SDK vs OpenAI-compatible endpoint
- Groq exposes an OpenAI-compatible API — you can use the `openai` npm package pointed at Groq's base URL, or use the official `groq-sdk`.
- **Recommended:** Use `groq-sdk` to keep it explicit and avoid confusion with actual OpenAI calls.
```js
import Groq from 'groq-sdk';
const groq = new Groq({ apiKey: import.meta.env.VITE_GROQ_API_KEY });
```

### Don't Use Groq for CV Tailoring
- **Problem:** Groq's free models (LLaMA 8b) produce noticeably lower quality rewrites for nuanced tasks like CV tailoring.
- **Fix:** Always use `claude-sonnet-4-6` for CV tailoring. Groq is for simple classification and extraction only. See LLM routing table in CONTEXT.md.

---

## Anthropic / Claude API

### Streaming Claude Response — Backend → Frontend
- **Architecture:** The Anthropic SDK runs on the Express backend (not in the browser). The backend streams the Claude response to the frontend using Server-Sent Events (SSE) or chunked transfer encoding.
- **Fix on the frontend:** Consume the stream with `EventSource` or a `fetch` with `response.body.getReader()`. Still need the `isMounted` guard — cancel the reader in `useEffect` cleanup to avoid state updates on unmounted components.

### API Keys — Backend Only
- **Architecture decision:** All API keys (Anthropic, Groq, Newsdata.io, Adzuna) live only in the root `.env` and are used exclusively by the Express backend. The frontend receives only `VITE_API_BASE_URL`.
- **Never** put secret keys in `VITE_`-prefixed variables — they get bundled into the browser JS and are visible in DevTools.
- The frontend calls `/api/*` routes on the Express server, which handles all external API calls.

### claude-sonnet-4-6 Context Window
- **Problem:** Pasting a very long CV + a very long JD can approach token limits and increase latency.
- **Fix:** Trim whitespace and redundant sections from the CV before sending. Cap JD input at ~3000 characters in the UI.

---

## React / Vite

### Vite Env Vars Must Be Prefixed `VITE_`
- **Problem:** Any `.env` variable not prefixed with `VITE_` is invisible to the browser bundle — `import.meta.env.MY_KEY` returns `undefined`.
- **Fix:** Always use `VITE_NEWS_API_KEY`, `VITE_ANTHROPIC_API_KEY`, etc.

### HMR and Zustand Store
- **Problem:** Vite's hot module replacement can cause Zustand store state to reset or duplicate subscriptions during development.
- **Fix:** This is cosmetic during dev — do a full page reload if store state looks wrong during debugging.

---

## Storage

### Architecture — Postgres from Day 1
- **Decision:** All persistent data lives in a local Postgres instance (Docker). No localStorage for persistence.
- **What goes where:**
  - **Postgres (backend):** news_cache, bookmarks, cv_versions, learning_resources, job_cache
  - **Zustand (frontend, in-memory):** session-level API response cache — lost on page refresh, re-fetched from Postgres via the backend
- **Why not localStorage:** 5MB quota, no SQL, no server-side access. Postgres has none of these limits.

### Postgres Schema — Key Tables
- `news_cache` — `(id, company_slug, title, url, published_at, source, summary, category, fetched_at)` — `category` is one of: `models | products | developments | research | funding`
- `bookmarks` — `(id, news_id, created_at)`
- `cv_versions` — `(id, raw_cv, tailored_cv, jd_snippet, created_at)`
- `learning_topics` — `(id, name, category, description)`
- `learning_tasks` — `(id, topic_id, title, description, resource_url, status, source_type, reason, source_article_url, notes, company_source, added_at, completed_at)`
  - `reason`: why this task was added (Groq-generated sentence for news tasks, blank for curriculum/manual)
  - `source_article_url`: the news article that triggered the task (null for curriculum/manual)
  - `status` is freely bidirectional — user can move To Do ↔ In Progress ↔ Done in any direction
  - News routing: Groq matches article to existing topic — if no match, Groq suggests a new topic name + category and creates it, then adds the task inside it
- `learning_task_resources` — `(id, task_id, url, title, notes, saved_at)`
  - The learning log for a task — one row per resource the user saves while studying
  - Full CRUD: user adds/edits/deletes entries from the task detail panel
- `job_cache` — `(id, title, company, location, remote, salary_min, salary_max, url, fetched_at)`

## Deployment

### CORS — Local vs Production
- **Problem:** Express CORS must allow both `http://localhost:5173` (local dev) and the Vercel production URL.
- **Fix:** Set `ALLOWED_ORIGIN` env var. Local `.env`: `http://localhost:5173`. Railway env vars: `https://your-app.vercel.app`. Express reads this at startup — never use `cors({ origin: '*' })` in production.

### Railway Postgres vs Local Docker Postgres
- Local dev: `DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_dashboard`
- Production: Railway injects `DATABASE_URL` automatically — do not hardcode it.
- The `pg` pool reads `process.env.DATABASE_URL` — no code changes needed between environments.

### Vercel `VITE_API_BASE_URL`
- Local: `VITE_API_BASE_URL=http://localhost:3001`
- Production: `VITE_API_BASE_URL=https://your-backend.railway.app`
- Set in the Vercel dashboard under Environment Variables — not in the committed `.env` file.

### NewsAPI — Do Not Use
- **Problem:** NewsAPI free tier is localhost-only — blocked on Railway (returns 426).
- **Fix:** Use Newsdata.io instead. Already switched. Do not reintroduce NewsAPI.

## Session 2026-05-27 — Scaffold Implementation

### Docker Not Available During CI/Build Checks
- **Problem:** Docker Desktop was not installed on the dev machine during the scaffold build session. The `db:migrate` step and Postgres integration could not be verified in the subagent environment.
- **Fix:** Install Docker Desktop before running `npm run db:migrate`. The docker-compose.yml and 001_init.sql are correct — this is an environment issue, not a code issue. Run `docker-compose up -d && npm run db:migrate` manually once Docker is available.

### Backend `.env` Path — Monorepo Root
- **Decision:** `backend/src/index.js` loads `.env` from the repo root (`../../.env` relative to `src/`). This works because the backend lives at `backend/src/` and the `.env` is at the root. Do not move the `.env` into the `backend/` folder — it must stay at root so both frontend (Vite reads it via `envDir: '../'`) and backend share one file.

### Groq `classifyArticle` — Signature Change from Scaffold Stub
- **Problem:** The scaffold stub used `classifyArticle(text)` (single arg). The real implementation uses `classifyArticle(title, description)` (two args).
- **Fix:** Always call with `(title, description)`. The stub returning `'developments'` is fail-soft and will not break anything if called with old signature — but the real Groq call needs both args for accuracy.

### Zustand `isStale` — Use `getState()` Not Subscribe
- **Decision:** `useNews.js` calls `useStore.getState().isStale(slug)` inside a `useEffect` (not via the hook). This avoids re-render loops — calling `useStore()` inside an effect would re-subscribe on every render. Always use `getState()` for one-shot reads inside effects.

## General

### API Key Shared in Chat — Session 2026-05-25
- **Problem:** A NewsAPI key was accidentally pasted into the chat conversation.
- **Fix:** Key was regenerated immediately. Never paste API keys into chat — always add directly to `.env` file.

### Newsdata.io — API Key Header
- **Problem:** Newsdata.io requires the API key as a query param (`?apikey=...`), not an Authorization header.
- **Fix:** Always pass as `?apikey=${process.env.NEWSDATA_API_KEY}` in the backend fetch URL.
