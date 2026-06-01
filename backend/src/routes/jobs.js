const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, title, company, location, remote, salary_min, salary_max, url, fetched_at
         FROM job_cache
        ORDER BY fetched_at DESC
        LIMIT 100`
    );
    res.json({ count: rows.length, jobs: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
