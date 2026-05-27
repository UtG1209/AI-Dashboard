const express = require('express');
const path = require('path');
const { query } = require('../db');
const { classifyArticle, summarizeArticle } = require('../lib/llm');

const router = express.Router();

const companies = require(
  path.resolve(__dirname, '../../../frontend/src/data/companies.json')
);
const COMPANY_BY_SLUG = Object.fromEntries(companies.map((c) => [c.slug, c]));

const CACHE_TTL_MINUTES = 30;
const NEWSDATA_ENDPOINT = 'https://newsdata.io/api/1/news';
const MAX_ARTICLES_PER_FETCH = 10;

async function readFreshCache(slug) {
  const { rows } = await query(
    `SELECT id, title, url, published_at, source, summary, category
       FROM news_cache
      WHERE company_slug = $1
        AND fetched_at > NOW() - INTERVAL '${CACHE_TTL_MINUTES} minutes'
      ORDER BY published_at DESC NULLS LAST, fetched_at DESC
      LIMIT 100`,
    [slug]
  );
  return rows;
}

async function readAllForSlug(slug) {
  const { rows } = await query(
    `SELECT id, title, url, published_at, source, summary, category
       FROM news_cache
      WHERE company_slug = $1
      ORDER BY published_at DESC NULLS LAST, fetched_at DESC
      LIMIT 100`,
    [slug]
  );
  return rows;
}

async function fetchFromNewsdata(newsQuery) {
  const apiKey = process.env.NEWSDATA_API_KEY;
  if (!apiKey) {
    throw new Error('NEWSDATA_API_KEY is not set in .env');
  }

  const url = new URL(NEWSDATA_ENDPOINT);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('q', newsQuery);
  url.searchParams.set('language', 'en');

  const response = await fetch(url.toString());
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(
      `Newsdata.io request failed: ${response.status} ${response.statusText} — ${body.slice(0, 200)}`
    );
  }
  const payload = await response.json();
  if (payload.status !== 'success' || !Array.isArray(payload.results)) {
    throw new Error(
      `Newsdata.io returned non-success payload: ${JSON.stringify(payload).slice(0, 200)}`
    );
  }

  return payload.results
    .filter((r) => r && r.title && r.link)
    .slice(0, MAX_ARTICLES_PER_FETCH)
    .map((r) => ({
      title: String(r.title).trim(),
      url: String(r.link).trim(),
      description: typeof r.description === 'string' ? r.description.trim() : '',
      source: typeof r.source_id === 'string' ? r.source_id : null,
      publishedAt: typeof r.pubDate === 'string' ? r.pubDate : null,
    }));
}

async function enrichAndUpsert(slug, rawArticles) {
  for (const article of rawArticles) {
    const [category, summary] = await Promise.all([
      classifyArticle(article.title, article.description),
      summarizeArticle(article.title, article.description),
    ]);

    await query(
      `INSERT INTO news_cache
         (company_slug, title, url, published_at, source, summary, category, fetched_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (url) DO UPDATE
         SET company_slug = EXCLUDED.company_slug,
             title        = EXCLUDED.title,
             published_at = EXCLUDED.published_at,
             source       = EXCLUDED.source,
             summary      = EXCLUDED.summary,
             category     = EXCLUDED.category,
             fetched_at   = NOW()`,
      [
        slug,
        article.title,
        article.url,
        article.publishedAt,
        article.source,
        summary,
        category,
      ]
    );
  }
}

function normaliseRow(row) {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    publishedAt:
      row.published_at instanceof Date
        ? row.published_at.toISOString()
        : row.published_at,
    source: row.source,
    summary: row.summary,
    category: row.category,
  };
}

router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const company = COMPANY_BY_SLUG[slug];
    if (!company) {
      return res.status(404).json({ error: `Unknown company slug: ${slug}` });
    }

    const fresh = await readFreshCache(slug);
    if (fresh.length > 0) {
      return res.json({
        slug,
        count: fresh.length,
        articles: fresh.map(normaliseRow),
        cached: true,
      });
    }

    const rawArticles = await fetchFromNewsdata(company.newsQuery);
    if (rawArticles.length > 0) {
      await enrichAndUpsert(slug, rawArticles);
    }

    const after = await readAllForSlug(slug);
    return res.json({
      slug,
      count: after.length,
      articles: after.map(normaliseRow),
      cached: false,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
