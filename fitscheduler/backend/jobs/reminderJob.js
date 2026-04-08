const cron = require('node-cron');
const { pool } = require('../db');
const twilio = require('twilio');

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

async function sendDailyReminders() {
  console.log('[CRON] Trimitere remindere automate pentru maine...');
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as client_name, c.phone as client_phone
      FROM schedules s
      JOIN clients c ON s.client_id = c.id
      WHERE s.date = CURRENT_DATE + INTERVAL '1 day'
      AND s.status = 'confirmed'
      ORDER BY s.time ASC
    `);

    if (result.rows.length === 0) {
      console.log('[CRON] Nicio programare pentru maine.');
      return;
    }

    const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    const template = process.env.DEFAULT_TEMPLATE;

    for (const schedule of result.rows) {
      const phone = schedule.client_phone.replace(/\s/g, '').replace(/^0/, '+40');
      const message = buildMessage(schedule, template);
      try {
        await twilioClient.messages.create({
          from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
          to: `whatsapp:${phone}`,
          body: message
        });
        await pool.query(
          'INSERT INTO reminders (schedule_id, status) VALUES ($1, $2)',
          [schedule.id, 'auto']
        );
        console.log(`[CRON] Reminder trimis catre ${schedule.client_name} (${phone})`);
      } catch (err) {
        console.error(`[CRON] Eroare la ${schedule.client_name}:`, err.message);
      }
    }
  } catch (err) {
    console.error('[CRON] Eroare generala:', err.message);
  }
}

function startCronJobs() {
  // Ruleaza in fiecare zi la ora 18:00
  cron.schedule('0 18 * * *', sendDailyReminders, {
    timezone: 'Europe/Bucharest'
  });
  console.log('[CRON] Job automat pornit - remindere zilnice la 18:00 Romania');
}

module.exports = { startCronJobs, sendDailyReminders };
