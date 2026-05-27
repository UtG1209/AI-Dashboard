const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { rows } = await query(
      `SELECT id, company_slug, title, url, published_at, source, summary, category, fetched_at
         FROM news_cache
        WHERE company_slug = $1
        ORDER BY published_at DESC NULLS LAST, fetched_at DESC
        LIMIT 100`,
      [slug]
    );
    res.json({ slug, count: rows.length, articles: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
