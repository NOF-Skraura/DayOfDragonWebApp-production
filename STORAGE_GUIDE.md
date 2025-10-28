# Day of Dragons - Storage System Guide

## Overview

The Day of Dragons web application uses **SQLite** as its database system with the `better-sqlite3` library for synchronous database access. All data is persisted locally in a single database file.

---

## 📍 Database Location

```
/home/mary/DayOfDragonWebApp-production/data/dayofdragons.db
```

The database uses **WAL (Write-Ahead Logging)** mode for better concurrency. Related files you may see:
- `dayofdragons.db` - Main database file
- `dayofdragons.db-shm` - Shared memory file (WAL mode)
- `dayofdragons.db-wal` - Write-ahead log file (WAL mode)

---

## 🗂️ Database Schema

The database contains **7 main tables** with relationships:

### 1. **users** - User Accounts
Stores user authentication and profile information.

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_login INTEGER,
  current_server_id TEXT,
  privacy_settings TEXT DEFAULT '{"profileVisibility":"public","showDragons":true,"showNests":true}'
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique user identifier (generated from timestamp + random) |
| email | TEXT | User's email (unique) |
| password_hash | TEXT | Bcrypt hashed password |
| display_name | TEXT | User's display name |
| created_at | INTEGER | Timestamp when account was created |
| updated_at | INTEGER | Timestamp of last profile update |
| last_login | INTEGER | Timestamp of last login |
| current_server_id | TEXT | Current selected game server |
| privacy_settings | TEXT | JSON string with privacy preferences |

---

### 2. **servers** - Game Servers
List of available game servers.

```sql
CREATE TABLE servers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  created_at INTEGER NOT NULL
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Server identifier |
| name | TEXT | Server display name |
| region | TEXT | Geographic region |
| created_at | INTEGER | Creation timestamp |

**Default servers:**
- NA Official 1 & 2 (North America)
- EU Official 1 & 2 (Europe)
- Asia Official 1 (Asia)
- Oceania Official 1 (Oceania)

---

### 3. **dragons** - Player Dragons
Stores dragon pets owned by players.

```sql
CREATE TABLE dragons (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  server_id TEXT NOT NULL,
  name TEXT NOT NULL,
  species TEXT NOT NULL,
  gender TEXT NOT NULL,
  is_adult INTEGER NOT NULL DEFAULT 0,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (server_id) REFERENCES servers(id)
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique dragon ID |
| owner_id | TEXT | FK: Dragon owner's user ID |
| server_id | TEXT | FK: Server where dragon exists |
| name | TEXT | Dragon's name |
| species | TEXT | Dragon species/type |
| gender | TEXT | Gender (M/F) |
| is_adult | INTEGER | 1 = Adult, 0 = Baby/Juvenile |
| is_favorite | INTEGER | Favorite flag |
| notes | TEXT | Owner's notes about the dragon |
| created_at | INTEGER | When dragon was created |
| updated_at | INTEGER | Last update timestamp |

**Index:** `idx_dragons_owner`, `idx_dragons_server` for performance

---

### 4. **nests** - Dragon Breeding Nests
Stores information about dragon breeding nests.

```sql
CREATE TABLE nests (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  server_id TEXT NOT NULL,
  species TEXT NOT NULL,
  father_id TEXT,
  mother_id TEXT,
  egg_count INTEGER NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (server_id) REFERENCES servers(id),
  FOREIGN KEY (father_id) REFERENCES dragons(id),
  FOREIGN KEY (mother_id) REFERENCES dragons(id)
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique nest ID |
| owner_id | TEXT | FK: Nest owner |
| server_id | TEXT | FK: Server |
| species | TEXT | Expected hatchling species |
| father_id | TEXT | FK: Sire dragon ID (nullable) |
| mother_id | TEXT | FK: Dam dragon ID (nullable) |
| egg_count | INTEGER | Number of eggs |
| notes | TEXT | Owner's notes |
| status | TEXT | 'active', 'completed', 'abandoned' |
| created_at | INTEGER | Creation timestamp |
| updated_at | INTEGER | Last update timestamp |

**Index:** `idx_nests_owner`, `idx_nests_server`

---

### 5. **crystals** - Crystal Reports
Community crystal sighting reports.

```sql
CREATE TABLE crystals (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL,
  server_id TEXT NOT NULL,
  color TEXT NOT NULL,
  location TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (reporter_id) REFERENCES users(id),
  FOREIGN KEY (server_id) REFERENCES servers(id)
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique report ID |
| reporter_id | TEXT | FK: User who reported |
| server_id | TEXT | FK: Server where found |
| color | TEXT | Crystal color |
| location | TEXT | Location found at |
| created_at | INTEGER | Report timestamp |

**Index:** `idx_crystals_server`

---

### 6. **clans** - Player Clans/Guilds
Clan/guild groups for players.

```sql
CREATE TABLE clans (
  id TEXT PRIMARY KEY,
  server_id TEXT NOT NULL,
  name TEXT NOT NULL,
  tag TEXT NOT NULL,
  description TEXT,
  is_public INTEGER NOT NULL DEFAULT 1,
  chief_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (server_id) REFERENCES servers(id),
  FOREIGN KEY (chief_id) REFERENCES users(id)
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique clan ID |
| server_id | TEXT | FK: Server |
| name | TEXT | Clan name |
| tag | TEXT | Clan tag/acronym |
| description | TEXT | Clan description |
| is_public | INTEGER | 1 = Public, 0 = Private |
| chief_id | TEXT | FK: Clan leader |
| created_at | INTEGER | Founding timestamp |
| updated_at | INTEGER | Last update timestamp |

**Index:** `idx_clans_server`

---

### 7. **clan_members** - Clan Membership
Members of clans with their roles.

```sql
CREATE TABLE clan_members (
  id TEXT PRIMARY KEY,
  clan_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at INTEGER NOT NULL,
  FOREIGN KEY (clan_id) REFERENCES clans(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(clan_id, user_id)
)
```

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique membership ID |
| clan_id | TEXT | FK: Clan |
| user_id | TEXT | FK: User |
| role | TEXT | 'chief', 'officer', 'member' |
| joined_at | INTEGER | Join timestamp |

**Index:** `idx_clan_members_clan`, `idx_clan_members_user`

---

## 🔌 How Data is Accessed

### Option 1: Through API Endpoints (Frontend)

The Express backend exposes REST API endpoints:

```javascript
// Base URL: http://localhost:3001/api

// Users
GET    /api/users/:id              // Get user profile
PUT    /api/users/:id              // Update profile
PUT    /api/users/:id/privacy      // Update privacy settings
PUT    /api/users/:id/server       // Change current server

// Dragons
GET    /api/dragons?serverId=X     // List user's dragons
POST   /api/dragons                // Create dragon
PUT    /api/dragons/:id            // Update dragon
DELETE /api/dragons/:id            // Delete dragon

// Nests
GET    /api/nests?serverId=X       // List user's nests
POST   /api/nests                  // Create nest
PUT    /api/nests/:id              // Update nest
DELETE /api/nests/:id              // Delete nest

// Crystals
GET    /api/crystals?serverId=X    // List crystal reports
POST   /api/crystals               // Report crystal
GET    /api/crystals/:id           // Get crystal detail

// Clans
GET    /api/clans?serverId=X       // List clans
POST   /api/clans                  // Create clan
PUT    /api/clans/:id              // Update clan
DELETE /api/clans/:id              // Delete clan
POST   /api/clans/:id/members      // Add member
DELETE /api/clans/:id/members/:uid // Remove member

// Authentication
POST   /api/auth/register          // Create new account
POST   /api/auth/login             // Login
```

**Authentication:** Most endpoints require JWT token in `Authorization: Bearer <token>` header.

---

### Option 2: Direct Database Access (Backend)

In Node.js backend code, access the database via:

```javascript
import { getDb } from '../database.js';

const db = getDb();

// Query
const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

// Query multiple
const dragons = db.prepare('SELECT * FROM dragons WHERE owner_id = ?').all(userId);

// Insert
const stmt = db.prepare('INSERT INTO dragons (id, owner_id, server_id, ...) VALUES (?, ?, ?, ...)');
stmt.run(id, ownerId, serverId, ...);

// Update
db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(newName, userId);

// Delete
db.prepare('DELETE FROM dragons WHERE id = ?').run(dragonId);
```

**Helper:** Use `generateId()` from database.js to create IDs:
```javascript
import { generateId } from '../database.js';
const newId = generateId(); // Format: {timestamp}-{random}
```

---

### Option 3: DB Browser for SQLite (GUI Tool)

Use **DB Browser for SQLite** to view and edit the database graphically.

#### Installation

**On Ubuntu/Linux:**
```bash
sudo apt-get install sqlitebrowser
```

**On macOS:**
```bash
brew install db-browser-sqlite
```

**On Windows:**
Download from: https://sqlitebrowser.org/dl/

#### Opening the Database

1. Launch DB Browser for SQLite
2. Click **File → Open Database**
3. Navigate to: `/home/mary/DayOfDragonWebApp-production/data/dayofdragons.db`
4. Click **Open**

---

## 👁️ How to View Data

### Using DB Browser - View Tab

1. **Browse Tables:** Left sidebar shows all 7 tables
2. **Click a table** to see its data in grid format
3. **Columns:** Display all fields with their values
4. **Timestamps:** Shown as milliseconds since epoch
5. **Sorting:** Click column header to sort
6. **Filtering:** Right-click column header for filter options

#### Example: View All Dragons
- Click `dragons` table
- See columns: id, owner_id, server_id, name, species, gender, is_adult, is_favorite, notes, created_at, updated_at
- Scroll through records

#### Example: View User's Profile
- Click `users` table
- Search for email or display_name
- See created_at, last_login, privacy_settings (as JSON string)

---

### Using SQL Queries - Execute SQL Tab

DB Browser has an "Execute SQL" tab for custom queries:

```sql
-- Get all dragons for a specific user
SELECT * FROM dragons WHERE owner_id = 'specific-user-id';

-- Find active nests ordered by creation
SELECT * FROM nests WHERE status = 'active' ORDER BY created_at DESC;

-- Count dragons per species
SELECT species, COUNT(*) as count FROM dragons GROUP BY species;

-- Find player with most dragons
SELECT u.display_name, COUNT(d.id) as dragon_count 
FROM users u 
LEFT JOIN dragons d ON u.id = d.owner_id 
GROUP BY u.id 
ORDER BY dragon_count DESC LIMIT 5;

-- Get clan members with their roles
SELECT c.name, cm.role, u.display_name 
FROM clan_members cm 
JOIN clans c ON cm.clan_id = c.id 
JOIN users u ON cm.user_id = u.id 
WHERE c.id = 'specific-clan-id';

-- Find all crystals reported in last 24 hours
SELECT * FROM crystals 
WHERE created_at > (strftime('%s','now') * 1000 - 86400000) 
ORDER BY created_at DESC;
```

---

## ✏️ How to Modify Data

### Option 1: Using DB Browser - Edit in Table

1. Open the database in DB Browser
2. Click the table you want to edit
3. **Double-click a cell** to edit value
4. **Right-click row** → **Delete record** to remove
5. Click **Browse Data** tab → **New Record** to add
6. After edits, click **Write Changes** button (or Ctrl+S)

#### Warning ⚠️
- Only edit data directly if you understand the schema
- Deleting records with Foreign Keys may cause issues
- Always backup the database before bulk edits

---

### Option 2: Using SQL Queries - Execute SQL Tab

Execute UPDATE, INSERT, or DELETE queries:

```sql
-- Update a dragon's name
UPDATE dragons SET name = 'New Name', updated_at = strftime('%s','now') * 1000 
WHERE id = 'specific-dragon-id';

-- Add a note to a nest
UPDATE nests SET notes = 'Updated note' WHERE id = 'specific-nest-id';

-- Change user's display name
UPDATE users SET display_name = 'NewDisplayName', updated_at = strftime('%s','now') * 1000 
WHERE id = 'specific-user-id';

-- Delete all inactive nests
DELETE FROM nests WHERE status = 'abandoned' AND created_at < (strftime('%s','now') * 1000 - 2592000000);
-- (older than 30 days)

-- Create new server (rare)
INSERT INTO servers (id, name, region, created_at) 
VALUES ('custom-server-1', 'Custom Server', 'Custom', strftime('%s','now') * 1000);
```

**After running queries:** Click **Write Changes** (or Ctrl+S) to persist to database file.

---

### Option 3: Using Backend Code

Create/modify data through Node.js (server routes):

```javascript
import { getDb, generateId } from '../database.js';

const db = getDb();

// INSERT example
const newDragonId = generateId();
db.prepare(`
  INSERT INTO dragons (id, owner_id, server_id, name, species, gender, is_adult, is_favorite, notes, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  newDragonId,
  userId,
  serverId,
  'Dragon Name',
  'Fire Drake',
  'Male',
  1,
  0,
  'Optional notes',
  Date.now(),
  Date.now()
);

// UPDATE example
db.prepare(`
  UPDATE dragons 
  SET name = ?, is_favorite = ?, updated_at = ? 
  WHERE id = ?
`).run('Updated Name', 1, Date.now(), dragonId);

// DELETE example
db.prepare('DELETE FROM dragons WHERE id = ?').run(dragonId);
```

---

## 🔧 Database Initialization & Maintenance

### Initialize Database

The database is auto-initialized on first run, but you can reinitialize:

```bash
cd /home/mary/DayOfDragonWebApp-production
npm run init-db
```

This creates:
- Data directory if missing
- All 7 tables
- Indexes for performance
- Default servers

### Verify Database

Check database integrity:

```sql
PRAGMA integrity_check;
```

In DB Browser: **Tools → Integrity Check**

---

### Backup Database

Before making major changes, backup the database:

```bash
# Create backup
cp /home/mary/DayOfDragonWebApp-production/data/dayofdragons.db \
   /home/mary/DayOfDragonWebApp-production/data/dayofdragons.db.backup

# Restore from backup
cp /home/mary/DayOfDragonWebApp-production/data/dayofdragons.db.backup \
   /home/mary/DayOfDragonWebApp-production/data/dayofdragons.db
```

---

## ⚡ Quick Reference

| Task | Method | Command/Location |
|------|--------|------------------|
| View data | DB Browser | Open `/data/dayofdragons.db` |
| Write SQL queries | DB Browser Execute SQL | Type queries, click Execute |
| Save changes | DB Browser | Ctrl+S or Write Changes button |
| Access from code | Backend | `import { getDb } from '../database.js'` |
| Access from frontend | API | `fetch('/api/users/...')` |
| Generate new ID | Backend | `import { generateId } from '../database.js'` |
| Create database | Terminal | `npm run init-db` |
| Backup | Terminal | `cp data/dayofdragons.db data/dayofdragons.db.backup` |

---

## 🔐 Security Notes

- **Password Storage:** Passwords are hashed with bcrypt, never stored in plain text
- **API Auth:** JWT tokens required for most endpoints (generated on login)
- **Foreign Keys:** Enabled at connection (`PRAGMA foreign_keys = ON`)
- **Timestamps:** Stored as milliseconds since epoch (Unix time * 1000)
- **Concurrency:** WAL mode allows multiple readers simultaneously

---

## 📝 Common Timestamps

SQLite stores timestamps as **milliseconds since epoch**:

```javascript
// Current timestamp
const now = Date.now(); // e.g., 1699564800000

// Convert to readable date
const date = new Date(1699564800000);
console.log(date.toISOString()); // 2023-11-10T00:00:00.000Z

// In SQL, convert to readable:
SELECT datetime(created_at / 1000, 'unixepoch') as readable_date FROM users;
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Database is locked" | Close DB Browser, wait 5 seconds, retry |
| Changes don't appear in app | Click "Write Changes" in DB Browser, restart server |
| Foreign key violation | Check that referenced ID exists in parent table |
| Timestamps show wrong date | Verify using `Date(value)` in JavaScript or multiply by 1000 in SQL |
| "No such table" error | Run `npm run init-db` to initialize |

---

## Resources

- **SQLite Docs:** https://www.sqlite.org/
- **Better-sqlite3:** https://github.com/WiseLibs/better-sqlite3
- **DB Browser:** https://sqlitebrowser.org/
- **Express.js:** https://expressjs.com/