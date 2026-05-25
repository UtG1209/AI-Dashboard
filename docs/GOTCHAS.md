# GOTCHAS — Known Pitfalls & "Don't Do This Again"

This file is read by Claude Code at session start. Document every API quirk, broken approach, or hard-won lesson here so it is never repeated.

---

## News APIs

### NewsAPI.org — Free Tier Restrictions
- **Problem:** Free tier (`developer` plan) only allows queries from `localhost`. Production/deployed URLs are blocked and return 426.
- **Fix:** For local personal use this is fine. Do NOT deploy to a public URL without upgrading to a paid plan.

### NewsAPI.org — Rate Limits
- **Limit:** 100 requests/day on free tier.
- **Fix:** Cache responses in localStorage with a 30-minute TTL. Never fetch on every render. Fetch once per company on tab open, then serve from cache.

### NewsAPI.org — `q` Query Sensitivity
- **Problem:** Broad queries like `"Google"` return irrelevant results (Google Maps, Google Shopping). Narrow queries like `"Google AI"` miss some valid stories.
- **Fix:** Use `"Google DeepMind OR Gemini OR Google AI"` style OR-queries. Each company's query string is defined in `src/data/companies.json` — tune it there, not in code.

### NewsAPI.org — Article Deduplication
- **Problem:** The same article can appear across multiple queries (e.g. an OpenAI article shows up in "Microsoft" results because of the partnership).
- **Fix:** Deduplicate by `url` field before storing in state.

---

## Job Market APIs

### LinkedIn — Do Not Scrape
- **Problem:** LinkedIn actively blocks scrapers and will ban IPs. There is no official public job search API.
- **Fix:** Use Adzuna API (free tier, has AI/ML job listings) or the GitHub Jobs API mirror. Never attempt to scrape LinkedIn.

### Adzuna API — Skill Extraction
- **Problem:** Adzuna does not return a structured "skills" field — skills must be parsed from the raw job description text.
- **Fix:** Either use a simple keyword frequency count against a known skills list, or send description snippets to Claude for extraction. Don't expect structured data.

---

## Anthropic / Claude API

### Streaming in the Browser
- **Problem:** The Anthropic SDK's streaming (`stream()`) works fine in Node but requires careful handling in React — you must consume the async iterator inside a `useEffect` with cleanup to avoid state updates on unmounted components.
- **Fix:** Use an `isMounted` ref guard inside the streaming loop. Cancel the stream in the `useEffect` cleanup.

### VITE_ANTHROPIC_API_KEY in the Browser
- **Problem:** Exposing the Anthropic API key in a browser bundle is a security risk — anyone can view it in DevTools.
- **Fix:** For a personal local tool this is acceptable. If this ever becomes a shared/deployed app, move API calls to a small Express proxy server and never ship the key to the client.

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

## Storage — The localStorage Time Bomb

### localStorage ~5MB Cap — Will Be Hit
- **Problem:** localStorage has a hard ~5MB browser quota. Three features will grow fast and hit it:
  - **CV history** — every tailored CV version is large text. 10 versions × ~5KB = 50KB, but grows quickly.
  - **Bookmarked news** — storing full article objects per company adds up.
  - **Learning Hub progress** — per-resource progress state across dozens of resources.
  - **News cache** — 50 articles × 10 companies × ~1KB metadata = 500KB already.
  - All four together will comfortably exceed 5MB within weeks of real use.
- **When it breaks:** Browser throws `QuotaExceededError` silently — writes fail, data appears to save but doesn't. Very hard to debug.
- **Short-term fix:** Keep localStorage for news cache only (metadata, no bodies). Move CV history, bookmarks, and learning progress to **IndexedDB** — same browser, no server, but effectively unlimited storage.
- **Real fix (when deploying):** Migrate to **Supabase** (free tier Postgres). One table per feature. Gives you SQL, persistence across devices, and no quota. Migration path is straightforward since data is already structured JSON.

### IndexedDB as the Bridge
- IndexedDB is built into every browser, has no meaningful storage cap, and works offline.
- Use the `idb` npm package — it wraps IndexedDB in a clean Promise API.
- Store news cache in localStorage (fast, small), everything else in IndexedDB.
- When migrating to Supabase later, IndexedDB becomes the offline fallback.

### Supabase Migration Trigger Points
Migrate from localStorage/IndexedDB to Supabase when ANY of these happen:
- App is deployed publicly (not just localhost)
- CV history exceeds 20 entries
- You want to access the dashboard from multiple devices
- Learning progress needs to sync

## General

### localStorage Quota — News Cache Specifically
- **Problem:** Caching too many full news article bodies in localStorage can hit the ~5MB browser quota and throw `QuotaExceededError`.
- **Fix:** Only cache `{ title, url, publishedAt, source }` — never cache full article content. Store at most 50 articles per company.

### CORS on NewsAPI
- **Problem:** NewsAPI supports CORS for browser requests only when using the `https://newsapi.org/v2/everything` endpoint with the API key in the query string (not as a header).
- **Fix:** Pass the key as `?apiKey=...` in the URL, not as an `Authorization` header, when calling from the browser.
