# 🏗️ Day of Dragons Web App - Architecture Summary

## Overview

**Day of Dragons Web App** is a **100% local-first, privacy-focused** web application for managing dragons, nests, clans, and crystals. All data is stored locally using SQLite—no cloud services, no external APIs, no tracking.

---

## 🎯 Key Characteristics

- ✅ **Local First** - All data stays on your device
- ✅ **Privacy** - No telemetry, tracking, or external services  
- ✅ **Offline Capable** - Works completely offline
- ✅ **Fast** - Sub-millisecond SQLite queries
- ✅ **Simple** - Clean, maintainable codebase
- ✅ **Self-contained** - Everything in one folder

---

## 🗂️ Folder Structure

```
DayOfDragonWebApp-production/
│
├── src/                    # Frontend (React + TypeScript)
│   ├── pages/             # Login, Dashboard, Dragons, Nests, Crystals, Clan, Profile
│   ├── components/        # Reusable UI components
│   ├── services/          # API service layer (authService, dragonService, etc.)
│   ├── contexts/          # React Context (Auth, Server)
│   ├── hooks/             # Custom hooks (useDragons, useNests, useCrystals, etc.)
│   ├── lib/               # Utilities (api.ts, database.ts, toast.ts)
│   ├── types/             # TypeScript definitions
│   └── styles/            # Tailwind CSS
│
├── server/                # Backend (Node.js + Express)
│   ├── index.js           # Express server entry point
│   ├── database.js        # SQLite database initialization
│   ├── routes/            # API endpoints (auth, users, dragons, nests, crystals, clans)
│   ├── middleware/        # JWT authentication middleware
│   └── package.json       # Server dependencies
│
├── data/                  # Local Storage
│   └── dayofdragons.db   # SQLite database (created by npm run init-db)
│
├── scripts/               # Database scripts
│   ├── init-db.cjs       # Initialize database
│   └── verify-migration.sh
│
├── public/                # Static assets
├── index.html             # HTML entry point
├── package.json           # Frontend dependencies
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind configuration
└── README.md              # Quick start guide
```

---

## 📊 Architecture

```
FRONTEND (React, TypeScript, Vite)
    ↓ HTTP Requests (JSON)
BACKEND API (Express, Node.js)
    ↓ Query/Insert/Update/Delete
LOCAL DATABASE (SQLite)
    ↓ File Storage
data/dayofdragons.db
```

### Database Tables

```
users
├── id, username, email, password_hash, created_at, last_login, updated_at

dragons
├── id, user_id, name, level, type, rarity, status, server_id

nests
├── id, user_id, name, status, progress, server_id

crystals
├── id, user_id, location, type, server_id, created_at

clans
├── id, name, leader_id, description, server_id, created_at

clan_members
├── id, clan_id, user_id, joined_at
```

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install
npm run server:install

# Initialize database
npm run init-db

# Start development
npm start
# Frontend: http://localhost:5173
# Backend: http://localhost:3001/api
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Dragons
- `GET /api/dragons` - List user's dragons
- `POST /api/dragons` - Create dragon
- `PUT /api/dragons/:id` - Update dragon
- `DELETE /api/dragons/:id` - Delete dragon

### Nests
- `GET /api/nests` - List user's nests
- `POST /api/nests` - Create nest
- `PUT /api/nests/:id` - Update nest
- `DELETE /api/nests/:id` - Delete nest

### Crystals
- `GET /api/crystals` - List server crystals
- `POST /api/crystals` - Report crystal
- `DELETE /api/crystals/:id` - Delete report

### Clans
- `GET /api/clans` - List server clans
- `POST /api/clans` - Create clan
- `PUT /api/clans/:id` - Update clan
- `DELETE /api/clans/:id` - Delete clan
- `POST /api/clans/:id/join` - Join clan

---

## 🛠️ Tech Stack

**Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion

**Backend**: Node.js, Express, SQLite (better-sqlite3), bcryptjs, JWT

**Tools**: ESLint, TypeScript, Nodemon

---

## 📋 Pages

| Page | URL | Features |
|------|-----|----------|
| Auth | `/auth` | Register, Login |
| Landing | `/` | Welcome page |
| Dashboard | `/dashboard` | Overview, stats |
| Dragons | `/dragons` | Manage dragons |
| Nests | `/nests` | Track nests |
| Crystals | `/crystals` | Report/view crystals |
| Clan | `/clan` | Clan management |
| Profile | `/profile` | User settings |
| Servers | `/servers` | Switch servers |

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (salt: 10)
- JWT tokens for authentication
- Token stored in localStorage
- Protected API routes
- No external services
- No data leaves your device

---

## 💾 Data Storage

All data stored in: `/data/dayofdragons.db`

**Backup**: `cp data/dayofdragons.db data/backup.db`

**Restore**: `cp data/backup.db data/dayofdragons.db`

---

## 🔧 Environment Variables (.env)

```
VITE_API_URL=http://localhost:3001/api
PORT=3001
JWT_SECRET=your_secret_here
```

---

## 📈 Performance

- Frontend load time: <1 second
- Database queries: Sub-millisecond
- Offline capable: Yes
- No network required after setup

---

## ✅ Status

- **Firebase**: ❌ Completely Removed
- **SQLite**: ✅ Fully Operational
- **Local Storage**: ✅ 100% Local
- **Privacy**: ✅ No external services
- **Production Ready**: ✅ Yes

