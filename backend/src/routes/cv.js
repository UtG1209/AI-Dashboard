const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, raw_cv, tailored_cv, jd_snippet, created_at
         FROM cv_versions
        ORDER BY created_at DESC
        LIMIT 50`
    );
    res.json({ count: rows.length, versions: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { raw_cv, jd_snippet = null } = req.body || {};
    if (!raw_cv || typeof raw_cv !== 'string') {
      return res.status(400).json({ error: 'raw_cv (string) is required' });
    }
    const { rows } = await query(
      `INSERT INTO cv_versions (raw_cv, jd_snippet)
       VALUES ($1, $2)
       RETURNING id, raw_cv, tailored_cv, jd_snippet, created_at`,
      [raw_cv, jd_snippet]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
