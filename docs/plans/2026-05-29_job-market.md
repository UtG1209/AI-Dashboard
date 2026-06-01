# Job Market Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a live AI/ML job feed powered by the Adzuna API, with a hand-rolled skills frequency bar chart and role/location/remote filters.

**Architecture:** The Express `GET /api/jobs` route fetches from Adzuna, extracts skills from description text, deduplicates by URL, upserts into `job_cache` (6-hour TTL), and returns `{ jobs, skills }`. No Zustand slice needed — `useJobs` hook manages local state. Skills are computed at fetch time from raw descriptions (not stored in DB). A hand-rolled Tailwind bar chart renders skill frequencies.

**Tech Stack:** React 18 + Vite + Tailwind CSS | Node.js + Express + PostgreSQL + Adzuna API

---

## File Structure

| File | Action | Purpose |
|------|--------|---------|
| `backend/src/routes/jobs.js` | Rewrite | Adzuna fetch + cache + skills extraction + filters |
| `frontend/src/hooks/useJobs.js` | Create | Fetch hook with AbortController, local state, filter re-fetch |
| `frontend/src/components/SkillsChart.jsx` | Create | Hand-rolled Tailwind horizontal bar chart |
| `frontend/src/components/JobCard.jsx` | Create | Job listing card |
| `frontend/src/tabs/JobMarket/index.jsx` | Rewrite | Full tab with filters, chart, and job grid |

---

## Task 1: Backend — Adzuna proxy + cache + skills (#033)

**Files:**
- Rewrite: `backend/src/routes/jobs.js`

- [ ] **Step 1: Write the complete jobs route**

Replace the entire file:
```js
const express = require('express');
const { query } = require('../db');

const router = express.Router();

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

const SKILL_KEYWORDS = [
  'python', 'sql', 'pytorch', 'tensorflow', 'spark', 'kafka', 'airflow',
  'kubernetes', 'docker', 'aws', 'gcp', 'azure', 'mlflow', 'hugging face',
  'langchain', 'llm', 'rag', 'fine-tuning', 'scikit-learn', 'pandas',
  'numpy', 'dbt', 'databricks', 'snowflake', 'pyspark', 'transformers',
  'bert', 'gpt', 'claude', 'openai',
];

const ROLE_KEYWORDS = [
  'machine learning',
  'data scientist',
  'ai engineer',
  'research scientist',
  'llm engineer',
];

function extractSkills(descriptions) {
  const counts = {};
  const combined = descriptions.join(' ').toLowerCase();
  for (const skill of SKILL_KEYWORDS) {
    const regex = new RegExp(`\\b${skill.replace('-', '[-\\s]?')}\\b`, 'gi');
    const matches = combined.match(regex);
    if (matches && matches.length > 0) {
      counts[skill] = (counts[skill] || 0) + matches.length;
    }
  }
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([skill, count]) => ({ skill, count }));
}

function isRemote(job) {
  const loc = (job.location?.display_name || '').toLowerCase();
  const desc = (job.description || '').toLowerCase();
  return loc.includes('remote') || desc.includes('remote');
}

async function isCacheFresh() {
  const { rows } = await query(
    `SELECT fetched_at FROM job_cache ORDER BY fetched_at DESC LIMIT 1`
  );
  if (rows.length === 0) return false;
  return Date.now() - new Date(rows[0].fetched_at).getTime() < SIX_HOURS_MS;
}

async function fetchAndCacheJobs() {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    throw new Error('ADZUNA_APP_ID and ADZUNA_APP_KEY must be set in .env');
  }

  const descriptions = [];
  const seen = new Set();
  const toUpsert = [];

  for (const role of ROLE_KEYWORDS) {
    const url = new URL('https://api.adzuna.com/v1/api/jobs/gb/search/1');
    url.searchParams.set('app_id', appId);
    url.searchParams.set('app_key', appKey);
    url.searchParams.set('results_per_page', '20');
    url.searchParams.set('what', role);
    url.searchParams.set('full_time', '1');

    let data;
    try {
      const res = await fetch(url.toString());
      if (!res.ok) {
        console.warn(`[jobs] Adzuna ${role} → HTTP ${res.status}`);
        continue;
      }
      data = await res.json();
    } catch (err) {
      console.warn(`[jobs] Adzuna fetch failed for "${role}":`, err.message);
      continue;
    }

    for (const job of data.results || []) {
      const jobUrl = job.redirect_url;
      if (!jobUrl || seen.has(jobUrl)) continue;
      seen.add(jobUrl);

      descriptions.push(job.description || '');
      toUpsert.push({
        title: job.title,
        company: job.company?.display_name || null,
        location: job.location?.display_name || null,
        remote: isRemote(job),
        salary_min: job.salary_min || null,
        salary_max: job.salary_max || null,
        url: jobUrl,
      });
    }
  }

  // Upsert all deduplicated jobs
  for (const job of toUpsert) {
    await query(
      `INSERT INTO job_cache (title, company, location, remote, salary_min, salary_max, url)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (url) DO UPDATE SET fetched_at = NOW()`,
      [job.title, job.company, job.location, job.remote, job.salary_min, job.salary_max, job.url]
    );
  }

  return extractSkills(descriptions);
}

function buildWhereClause(role, location, remoteOnly) {
  const conditions = [];
  const params = [];

  if (role) {
    params.push(`%${role}%`);
    conditions.push(`LOWER(title) LIKE LOWER($${params.length})`);
  }
  if (location) {
    params.push(`%${location}%`);
    conditions.push(`LOWER(location) LIKE LOWER($${params.length})`);
  }
  if (remoteOnly) {
    conditions.push('remote = TRUE');
  }

  return {
    where: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const role = req.query.role || '';
    const location = req.query.location || '';
    const remoteOnly = req.query.remote === 'true';

    let skills = [];
    const fresh = await isCacheFresh();
    if (!fresh) {
      skills = await fetchAndCacheJobs();
    }

    const { where, params } = buildWhereClause(role, location, remoteOnly);
    const { rows } = await query(
      `SELECT id, title, company, location, remote, salary_min, salary_max, url, fetched_at
         FROM job_cache
         ${where}
        ORDER BY fetched_at DESC
        LIMIT 100`,
      params
    );

    // Note: when cache is fresh, skills are empty [] because descriptions aren't stored.
    // Skills are only available on a fresh Adzuna fetch (first load or after 6h TTL expires).
    res.json({ count: rows.length, jobs: rows, skills });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
```

- [ ] **Step 2: Smoke test (with server running and Adzuna keys in .env)**
```bash
curl -s http://localhost:3001/api/jobs | jq '{count:.count, first_job:.jobs[0].title, skills:.skills[:3]}'
# Expected: { count: <N>, first_job: "...", skills: [{skill:"python",count:...}, ...] }
```

Test filters:
```bash
curl -s "http://localhost:3001/api/jobs?role=data+scientist&remote=true" | jq '.count'
```

- [ ] **Step 3: Commit**
```bash
git add backend/src/routes/jobs.js
git commit -m "feat(jobs): Adzuna proxy with 6h cache, skills extraction, and filters"
```

---

## Task 2: `useJobs` hook

**Files:**
- Create: `frontend/src/hooks/useJobs.js`

- [ ] **Step 1: Write the hook**

```js
import { useCallback, useEffect, useRef, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export function useJobs({ role = '', location = '', remoteOnly = false } = {}) {
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const controllerRef = useRef(null);

  const fetchJobs = useCallback(async (filters) => {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (filters.role) params.set('role', filters.role);
    if (filters.location) params.set('location', filters.location);
    if (filters.remoteOnly) params.set('remote', 'true');

    try {
      const res = await fetch(
        `${API_BASE}/api/jobs${params.toString() ? `?${params}` : ''}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { jobs: j, skills: s } = await res.json();
      setJobs(Array.isArray(j) ? j : []);
      setSkills(Array.isArray(s) ? s : []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs({ role, location, remoteOnly });
    return () => {
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [role, location, remoteOnly, fetchJobs]);

  return { jobs, skills, loading, error };
}
```

- [ ] **Step 2: Commit**
```bash
git add frontend/src/hooks/useJobs.js
git commit -m "feat(jobs): useJobs hook with AbortController and filter re-fetch"
```

---

## Task 3: `SkillsChart` component (#017b)

**Files:**
- Create: `frontend/src/components/SkillsChart.jsx`

- [ ] **Step 1: Write the component**

```jsx
export default function SkillsChart({ skills }) {
  if (!skills || skills.length === 0) {
    return (
      <div className="rounded border border-dashed border-slate-200 p-4 text-center text-sm text-slate-400">
        Skills data available after first Adzuna fetch (fetched fresh every 6 hours).
      </div>
    );
  }

  const top = skills.slice(0, 15);
  const max = top[0]?.count || 1;

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
        Top Skills in Job Listings
      </h3>
      <div className="space-y-1.5">
        {top.map(({ skill, count }) => (
          <div key={skill} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-right text-xs text-slate-500 capitalize">
              {skill}
            </span>
            <div className="flex flex-1 items-center gap-2">
              <div
                className="h-4 rounded-sm bg-slate-700 transition-all"
                style={{ width: `${Math.round((count / max) * 100)}%` }}
              />
              <span className="text-xs text-slate-400">{count}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**
```bash
git add frontend/src/components/SkillsChart.jsx
git commit -m "feat(jobs): hand-rolled Tailwind skills frequency bar chart"
```

---

## Task 4: `JobCard` component (#017a)

**Files:**
- Create: `frontend/src/components/JobCard.jsx`

- [ ] **Step 1: Write the component**

```jsx
export default function JobCard({ job }) {
  const hasSalary = job.salary_min != null || job.salary_max != null;

  const salaryLabel = (() => {
    if (!hasSalary) return null;
    const fmt = (n) =>
      new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(n);
    if (job.salary_min && job.salary_max) return `${fmt(job.salary_min)} – ${fmt(job.salary_max)}`;
    if (job.salary_min) return `From ${fmt(job.salary_min)}`;
    return `Up to ${fmt(job.salary_max)}`;
  })();

  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-300 hover:shadow-sm transition">
      <h3 className="text-base font-semibold leading-snug text-slate-900">{job.title}</h3>

      {job.company && (
        <p className="mt-1 text-sm text-slate-600">{job.company}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {job.location && (
          <span className="text-xs text-slate-400">{job.location}</span>
        )}
        {job.remote && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
            Remote
          </span>
        )}
        {salaryLabel && (
          <span className="text-xs text-slate-500">{salaryLabel}</span>
        )}
      </div>

      <a
        href={job.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto pt-3 text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-2"
      >
        View Job →
      </a>
    </div>
  );
}
```

- [ ] **Step 2: Commit**
```bash
git add frontend/src/components/JobCard.jsx
git commit -m "feat(jobs): JobCard component with remote badge and salary display"
```

---

## Task 5: `JobMarket` tab — full rewrite (#017a, #017c, #017d)

**Files:**
- Rewrite: `frontend/src/tabs/JobMarket/index.jsx`

- [ ] **Step 1: Write the full tab component**

```jsx
import { useState } from 'react';
import { useJobs } from '../../hooks/useJobs';
import SkillsChart from '../../components/SkillsChart';
import JobCard from '../../components/JobCard';

const ROLES = [
  { value: '', label: 'All Roles' },
  { value: 'machine learning', label: 'Machine Learning Engineer' },
  { value: 'data scientist', label: 'Data Scientist' },
  { value: 'ai engineer', label: 'AI Engineer' },
  { value: 'research scientist', label: 'Research Scientist' },
  { value: 'llm', label: 'LLM Engineer' },
];

export default function JobMarket() {
  // Committed filters (what the hook actually fetches with)
  const [committed, setCommitted] = useState({ role: '', location: '', remoteOnly: false });

  // Draft filters (what the user is typing — not submitted yet)
  const [draft, setDraft] = useState({ role: '', location: '', remoteOnly: false });

  const { jobs, skills, loading, error } = useJobs(committed);

  const handleApply = () => setCommitted({ ...draft });

  const handleReset = () => {
    const empty = { role: '', location: '', remoteOnly: false };
    setDraft(empty);
    setCommitted(empty);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Job Market</h2>
        {!loading && (
          <span className="text-sm text-slate-400">{jobs.length} listings</span>
        )}
      </header>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-end gap-3 rounded border border-slate-200 bg-white p-4">
        {/* Role dropdown */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Role</label>
          <select
            value={draft.role}
            onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}
            className="rounded border border-slate-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Location</label>
          <input
            type="text"
            placeholder="e.g. London"
            value={draft.location}
            onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
            className="rounded border border-slate-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>

        {/* Remote only */}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={draft.remoteOnly}
            onChange={(e) => setDraft((d) => ({ ...d, remoteOnly: e.target.checked }))}
            className="rounded border-slate-300"
          />
          Remote only
        </label>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleApply}
            className="rounded bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 transition"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Skills chart */}
      <div className="mt-6">
        <SkillsChart skills={skills} />
      </div>

      {/* Job grid */}
      <div className="mt-6">
        {loading ? (
          <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Loading jobs… (first fetch contacts Adzuna and may take a few seconds)
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No jobs found. Try different filters.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Build check**
```bash
npm run build --prefix frontend
# Expected: zero errors, zero warnings
```

- [ ] **Step 3: Commit**
```bash
git add frontend/src/tabs/JobMarket/index.jsx
git commit -m "feat(jobs): Job Market tab with filters, skills chart, and job grid"
```

---

## Known Limitations

- **Skills on cache-hit:** When jobs are served from the 6-hour cache (no Adzuna call), `skills` is `[]` because descriptions are not stored in `job_cache`. The `SkillsChart` handles this gracefully with an empty-state message. Skills are only populated on a fresh Adzuna fetch.
- **Country:** Adzuna searches UK (`/gb/`). To add US results, add a second loop over `us` endpoint and merge — but this doubles Adzuna API calls.
- **Remote detection:** Heuristic only — checks `location` and first ~500 chars of description for the word "remote". May have false positives/negatives.
- **Salary currency:** Adzuna GB returns GBP. `Intl.NumberFormat` is hardcoded to `en-GB`/`GBP`. If switching to `us`, change to `en-US`/`USD`.

---

## Self-Review

**Spec coverage:**
- #033 Backend Adzuna + cache + skills — Task 1 ✓
- #017a Job listings display — Tasks 4 + 5 ✓
- #017b Skills frequency chart — Task 3 ✓
- #017c Role filter — Task 5 (ROLES dropdown) ✓
- #017d Location + remote filter — Task 5 ✓

**Placeholder scan:** All steps contain complete code. No "TBD", no "add appropriate handling".

**Type consistency:** `useJobs` returns `{ jobs, skills, loading, error }`. `JobMarket` destructures the same. `SkillsChart` expects `skills: [{ skill, count }]` — matches `extractSkills` return shape. `JobCard` expects `job: { id, title, company, location, remote, salary_min, salary_max, url }` — matches `job_cache` columns.
