const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const twilio = require('twilio');

function getClient() {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

function buildMessage(schedule, template) {
  const date = new Date(schedule.date);
  const formattedDate = date.toLocaleDateString('ro-RO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = schedule.time ? schedule.time.slice(0, 5) : '';
  return template
    .replace(/{NUME}/g, schedule.client_name)
    .replace(/{ORA}/g, time)
    .replace(/{DATA}/g, formattedDate)
    .replace(/{TIP}/g, schedule.type);
}

// POST trimite reminder pentru o programare
router.post('/send/:scheduleId', async (req, res) => {
  const { template } = req.body;
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as client_name, c.phone as client_phone
      FROM schedules s JOIN clients c ON s.client_id = c.id
      WHERE s.id = $1
    `, [req.params.scheduleId]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Programare negasita' });

    const schedule = result.rows[0];
    const phone = schedule.client_phone.replace(/\s/g, '').replace(/^0/, '+40');
    const message = buildMessage(schedule, template || process.env.DEFAULT_TEMPLATE);

    const twilioClient = getClient();
    await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${phone}`,
      body: message
    });

    await pool.query(
      'INSERT INTO reminders (schedule_id, status) VALUES ($1, $2)',
      [schedule.id, 'sent']
    );

    res.json({ success: true, to: phone, message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET statistici remindere
router.get('/stats', async (req, res) => {
  try {
    const result = await pool.query('SELECT COUNT(*) as total FROM reminders');
    res.json({ total: parseInt(result.rows[0].total) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
