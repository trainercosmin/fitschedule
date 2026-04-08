require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db');
const { startCronJobs } = require('./jobs/reminderJob');

const clientsRouter = require('./routes/clients');
const schedulesRouter = require('./routes/schedules');
const remindersRouter = require('./routes/reminders');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serveste frontend-ul static
app.use(express.static(path.join(__dirname, '../frontend/public')));

// API routes
app.use('/api/clients', clientsRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/reminders', remindersRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Fallback la frontend pentru orice alta ruta
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

async function start() {
  await initDB();
  startCronJobs();
  app.listen(PORT, () => {
    console.log(`FitScheduler pornit pe portul ${PORT}`);
  });
}

start().catch(console.error);
