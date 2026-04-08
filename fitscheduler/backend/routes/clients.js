const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET toti clientii
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST client nou
router.post('/', async (req, res) => {
  const { name, phone, type, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO clients (name, phone, type, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, phone, type || 'Fitness general', status || 'active']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT editeaza client
router.put('/:id', async (req, res) => {
  const { name, phone, type, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE clients SET name=$1, phone=$2, type=$3, status=$4 WHERE id=$5 RETURNING *',
      [name, phone, type, status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE client
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM clients WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
