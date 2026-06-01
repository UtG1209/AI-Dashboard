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
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const body = req.body || {};
    const setClauses = [];
    const params = [];

    if ('status' in body) {
      if (!['todo', 'in_progress', 'done'].includes(body.status)) {
        return res.status(400).json({ error: 'status must be todo|in_progress|done' });
      }
      params.push(body.status);
      const sIdx = params.length;
      setClauses.push(`status = $${sIdx}`);
      setClauses.push(`completed_at = CASE WHEN $${sIdx} = 'done' THEN NOW() WHEN $${sIdx} IS NOT NULL THEN NULL ELSE completed_at END`);
    }

    for (const field of ['notes', 'title', 'description', 'resource_url', 'topic_id']) {
      if (field in body) {
        params.push(body[field] ?? null);
        setClauses.push(`${field} = $${params.length}`);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No updatable fields provided' });
    }

    params.push(id);
    const { rows } = await query(
      `UPDATE learning_tasks SET ${setClauses.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const { rows } = await query(
      `DELETE FROM learning_tasks WHERE id = $1 RETURNING id`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// ── Topics write endpoints ────────────────────────────────────────────────────

router.post('/topics', async (req, res, next) => {
  try {
    const { name, category = null, description = null } = req.body || {};
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }
    const { rows } = await query(
      `INSERT INTO learning_topics (name, category, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, category, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A topic with that name already exists' });
    }
    next(err);
  }
});

router.patch('/topics/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const body = req.body || {};
    const setClauses = [];
    const params = [];

    for (const field of ['name', 'category', 'description']) {
      if (field in body) {
        params.push(body[field] ?? null);
        setClauses.push(`${field} = $${params.length}`);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No updatable fields provided' });
    }

    params.push(id);
    const { rows } = await query(
      `UPDATE learning_topics SET ${setClauses.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Topic not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/topics/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'id must be a positive integer' });
    }
    const { rows } = await query(
      `DELETE FROM learning_topics WHERE id = $1 RETURNING id`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Topic not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
