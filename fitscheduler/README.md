# FitScheduler 🏋️

Aplicatie web pentru gestionarea clientilor si trimiterea de remindere WhatsApp.

## Structura proiect

```
fitscheduler/
├── backend/
│   ├── server.js          # Serverul principal
│   ├── db/index.js        # Conexiune baza de date
│   ├── routes/
│   │   ├── clients.js     # API clienti
│   │   ├── schedules.js   # API programari
│   │   └── reminders.js   # API remindere WhatsApp
│   ├── jobs/
│   │   └── reminderJob.js # Trimitere automata la 18:00
│   └── .env.example       # Template variabile de mediu
├── frontend/
│   └── public/
│       └── index.html     # Interfata web
├── railway.json           # Configurare Railway
└── package.json
```

## Pasi deployment

### 1. GitHub
- Creeaza un repository nou pe github.com (butonul "New" verde)
- Numele: `fitscheduler`
- Incarca toate fisierele (drag & drop sau GitHub Desktop)

### 2. Railway
- Mergi pe railway.app si logheaza-te cu GitHub
- Click "New Project" → "Deploy from GitHub repo"
- Selecteaza repository-ul `fitscheduler`
- Click pe proiect → "Add Service" → "Database" → "PostgreSQL"
- Railway adauga automat `DATABASE_URL` in variabile

### 3. Variabile de mediu in Railway
In Railway → proiectul tau → "Variables", adauga:

```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxx     (din twilio.com/console)
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxx   (din twilio.com/console)
TWILIO_WHATSAPP_NUMBER=+14155238886   (numarul sandbox Twilio)
NODE_ENV=production
DEFAULT_TEMPLATE=Buna ziua, {NUME}! Ai antrenament de {TIP} pe {DATA} la ora {ORA}. Anulare: raspunde ANULARE. Reprogramare: REPROGRAMARE.
```

### 4. Twilio WhatsApp Sandbox
- mergi pe twilio.com/console
- Messaging → Try it out → Send a WhatsApp message
- Noteaza "Account SID", "Auth Token" si numarul sandbox
- Clientii tai trebuie sa trimita o data mesajul "join [cuvant]" pe WhatsApp pentru a activa sandbox-ul

### 5. Vercel (optional - pentru frontend separat)
Daca vrei frontend pe Vercel si backend pe Railway:
- Schimba in index.html: `const API = 'https://url-railway.up.railway.app';`
- Deploy folderul `frontend/public` pe Vercel

## Functionalitati

- ✅ Gestionare clienti (adaugare, stergere)
- ✅ Programari cu data, ora, tip antrenament
- ✅ Trimitere manuala WhatsApp cu un click
- ✅ Trimitere automata zilnica la 18:00 pentru programarile de a doua zi
- ✅ Template mesaj personalizabil
- ✅ Baza de date PostgreSQL persistenta

## Support

Aplicatia a fost generata cu Claude (claude.ai).
