const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET toate programarile (cu detalii client)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as client_name, c.phone as client_phone
      FROM schedules s
      JOIN clients c ON s.client_id = c.id
      ORDER BY s.date ASC, s.time ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET programarile de azi
router.get('/today', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as client_name, c.phone as client_phone
      FROM schedules s
      JOIN clients c ON s.client_id = c.id
      WHERE s.date = CURRENT_DATE
      ORDER BY s.time ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET programarile de maine (pentru remindere automate)
router.get('/tomorrow', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as client_name, c.phone as client_phone
      FROM schedules s
      JOIN clients c ON s.client_id = c.id
      WHERE s.date = CURRENT_DATE + INTERVAL '1 day'
      AND s.status = 'confirmed'
      ORDER BY s.time ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST programare noua
router.post('/', async (req, res) => {
  const { client_id, date, time, type } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO schedules (client_id, date, time, type) VALUES ($1, $2, $3, $4) RETURNING *',
      [client_id, date, time, type]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT actualizeaza status programare
router.put('/:id', async (req, res) => {
  const { status, date, time, type } = req.body;
  try {
    const result = await pool.query(
      'UPDATE schedules SET status=$1, date=COALESCE($2,date), time=COALESCE($3,time), type=COALESCE($4,type) WHERE id=$5 RETURNING *',
      [status, date, time, type, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE programare
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM schedules WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
