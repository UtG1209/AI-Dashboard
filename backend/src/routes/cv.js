const express = require('express');
const { query } = require('../db');
const { tailorCV } = require('../lib/llm');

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

router.post('/tailor', async (req, res, next) => {
  const { raw_cv, jd_snippet } = req.body || {};
  if (!raw_cv || typeof raw_cv !== 'string' || !raw_cv.trim()) {
    return res.status(400).json({ error: 'raw_cv (non-empty string) is required' });
  }
  if (!jd_snippet || typeof jd_snippet !== 'string' || !jd_snippet.trim()) {
    return res.status(400).json({ error: 'jd_snippet (non-empty string) is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let fullText = '';

  try {
    for await (const token of tailorCV(raw_cv, jd_snippet)) {
      fullText += token;
      const escaped = token.replace(/\n/g, '\\n');
      res.write(`data: ${escaped}\n\n`);
    }

    try {
      await query(
        `INSERT INTO cv_versions (raw_cv, tailored_cv, jd_snippet) VALUES ($1, $2, $3)`,
        [raw_cv.trim(), fullText, jd_snippet.slice(0, 3000)]
      );
    } catch (dbErr) {
      console.error('[cv/tailor] failed to persist cv_version:', dbErr.message);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('[cv/tailor] streaming error:', err.message);
    res.write('data: [ERROR]\n\n');
    res.end();
  }
});

module.exports = router;
