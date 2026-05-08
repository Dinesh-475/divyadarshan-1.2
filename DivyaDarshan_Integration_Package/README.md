# 🛕 DivyaDarshan — Complete Integration Package
> Full-stack: Frontend (HTML/JS) + Node.js Backend + Supabase Database

---

## 📁 Package Structure

```
DivyaDarshan_Integration_Package/
│
├── pages/                          ← All frontend HTML files
│   ├── index.html                  ← Main dashboard (ALL features)
│   ├── register_temple.html        ← Temple registration form
│   ├── admin_login.html            ← Super admin login
│   ├── temple_admin_login.html     ← Temple admin login
│   ├── temple_admin.html           ← Temple admin panel
│   ├── travel_planner_ai.html      ← AI Travel Planner
│   └── microsite_shell.html        ← Dynamic temple microsite
│
├── assets/                         ← Temple images (PNG)
│   ├── kedarnath_temple_*.png
│   ├── kashi_vishwanath_*.png
│   ├── somnath_temple_*.png
│   ├── jagannath_puri_*.png
│   ├── meenakshi_amman_*.png
│   └── golden_temple_vellore_*.png
│
├── backend/                        ← Node.js backend server
│   ├── server.js                   ← Main Express server (~146KB, all APIs)
│   ├── package.json                ← npm dependencies
│   ├── .env.example                ← Environment variables template
│   ├── data/
│   │   └── admin-store.json        ← Local admin data store
│   └── database/
│       ├── migrations_v2.sql       ← Supabase schema migrations
│       ├── supabase_new_tables.sql ← New table definitions
│       └── supabase_fixes.sql      ← Supabase fixes/patches
│
├── setup.sh                        ← Script to copy frontend files
└── setup_backend.sh                ← Script to copy backend files
```

---

## ✅ Features Included

| Feature | Where |
|---------|-------|
| 🔴 Live Crowd Status (7+ temples) | `pages/index.html` |
| 🎫 E-Ticket Booking with QR code | `pages/index.html` |
| 💳 Payment Modal (UPI/Card/NetBanking) | `pages/index.html` |
| 🕉️ Trending Poojas (custom add-on) | `pages/index.html` |
| 🍱 Prasadam Token Booking | `pages/index.html` |
| 🚗 Smart Parking | `pages/index.html` |
| 📰 Temple News Feed | `pages/index.html` |
| 🆘 Emergency SOS | `pages/index.html` |
| 💬 Feedback System | `pages/index.html` |
| 🤖 AI Chatbot Assistant | `pages/index.html` |
| 👤 User Profile (local sign-in) | `pages/index.html` |
| 🏛️ Temple Registration + QR/PDF | `pages/register_temple.html` |
| 🔐 Super Admin Login | `pages/admin_login.html` |
| 🗺️ AI Travel Planner + Route Map | `pages/travel_planner_ai.html` |
| 🌐 Temple Microsite Shell | `pages/microsite_shell.html` |
| 🛠️ REST API (tickets, temples, auth) | `backend/server.js` |
| 🗄️ Supabase Database Schema | `backend/database/*.sql` |

---

## 🚀 Quick Start (Full Stack)

### Step 1 — Set up the Backend

```bash
# Go into the backend folder
cd backend

# Copy the environment file
cp .env.example .env
```

Now open `.env` and fill in your keys:

```env
PORT=4005
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
GEMINI_API_KEY=your_gemini_key        # For AI chatbot
GROQ_API_KEY=your_groq_key            # For AI travel planner assistant
GOOGLE_API_KEY=your_google_maps_key   # For maps / geocoding
TWILIO_ACCOUNT_SID=                   # Optional: SMS/WhatsApp confirmations
TWILIO_AUTH_TOKEN=
TWILIO_FROM=
TWILIO_CHANNEL=whatsapp
```

### Step 2 — Install dependencies & start server

```bash
npm install
npm run dev
```

✅ Backend runs at: **http://localhost:4005**

### Step 3 — Open the Frontend

Open `pages/index.html` in your browser — it automatically connects to the backend at `localhost:4005`.

---

## 🗄️ Database Setup (Supabase)

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Run these files in order:
   ```
   backend/database/migrations_v2.sql
   backend/database/supabase_new_tables.sql
   backend/database/supabase_fixes.sql
   ```
4. Copy your **Project URL** and **Service Role Key** into `.env`

---

## 🔑 API Keys Needed

| Key | Where to Get | Required? |
|-----|-------------|-----------|
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` | [supabase.com](https://supabase.com) → Settings → API | ✅ Yes |
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) | For AI chatbot |
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) | For travel planner |
| `GOOGLE_API_KEY` | [console.cloud.google.com](https://console.cloud.google.com) | For maps & geocoding |
| Twilio | [twilio.com](https://twilio.com) | For SMS/WhatsApp alerts |

> **Without API keys:** The app runs in demo mode — bookings work locally (localStorage), but no SMS/AI/maps.

---

## 🔗 Backend API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/tickets/book` | Book a darshan ticket |
| `GET` | `/api/temples/live-status` | Live crowd data |
| `POST` | `/api/temples/register` | Register new temple |
| `POST` | `/api/admin/login` | Super admin login |
| `POST` | `/api/temple/login` | Temple admin login |
| `POST` | `/api/travel/plan` | Generate AI travel plan |
| `POST` | `/api/assistant` | AI chatbot (Groq) |
| `GET` | `/api/geo` | Geocoding (Google Maps) |
| `GET` | `/api/temples` | List all temples |
| `GET` | `/temple/:slug` | Temple microsite |

---

## 🎨 Tech Stack

**Frontend**
- HTML5 + Vanilla JavaScript
- Tailwind CSS (CDN v3)
- Google Fonts: Manrope + Inter
- Material Symbols (Google)
- QRCode.js + jsPDF (CDN)

**Backend**
- Node.js + Express.js
- Supabase (PostgreSQL database)
- Gemini AI (chatbot)
- Groq AI (travel planner)
- Google Maps API (geocoding + routes)
- Twilio (SMS / WhatsApp)

---

## 🔧 Demo Credentials (without backend)

| Role | Credential |
|------|-----------|
| Super Admin | Email: `sdm@gmail.com` / Password: `123456789` |
| Super Admin | Email: `tirupati@gmail.com` / Password: `123456789` |

---

## 📄 License
Built for DivyaDarshan Hackathon. Free to adapt and integrate.
