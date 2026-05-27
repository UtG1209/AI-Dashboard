const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/topics', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, category, description
         FROM learning_topics
        ORDER BY category NULLS LAST, name`
    );
    res.json({ count: rows.length, topics: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/tasks', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, topic_id, title, description, resource_url, status,
              source_type, reason, source_article_url, notes, company_source,
              added_at, completed_at
         FROM learning_tasks
        ORDER BY added_at DESC`
    );
    res.json({ count: rows.length, tasks: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/tasks', async (req, res, next) => {
  try {
    const { topic_id, title, description = null, resource_url = null } = req.body || {};
    if (!topic_id || !title) {
      return res.status(400).json({ error: 'topic_id and title are required' });
    }
    const { rows } = await query(
      `INSERT INTO learning_tasks (topic_id, title, description, resource_url, source_type)
       VALUES ($1, $2, $3, $4, 'manual')
       RETURNING *`,
      [topic_id, title, description, resource_url]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.patch('/tasks/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body || {};
    if (status && !['todo', 'in_progress', 'done'].includes(status)) {
      return res.status(400).json({ error: 'status must be todo|in_progress|done' });
    }
    const { rows } = await query(
      `UPDATE learning_tasks
          SET status       = COALESCE($1, status),
              notes        = COALESCE($2, notes),
              completed_at = CASE WHEN $1 = 'done' THEN NOW() ELSE completed_at END
        WHERE id = $3
      RETURNING *`,
      [status || null, notes || null, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
