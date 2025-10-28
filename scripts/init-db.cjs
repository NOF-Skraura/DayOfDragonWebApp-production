/**
 * Database Initialization Script
 * Run this script to initialize the local SQLite database
 * Usage: node scripts/init-db.js
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Database file location
const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🚀 Initializing Day of Dragons Database...\n');

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  console.log('📁 Creating data directory...');
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

console.log('📊 Creating database schema...\n');

// Users table
console.log('  ✓ Creating users table');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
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
`);

// Servers table
console.log('  ✓ Creating servers table');
db.exec(`
  CREATE TABLE IF NOT EXISTS servers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )
`);

// Dragons table
console.log('  ✓ Creating dragons table');
db.exec(`
  CREATE TABLE IF NOT EXISTS dragons (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    server_id TEXT NOT NULL,
    name TEXT,
    species TEXT NOT NULL,
    gender TEXT NOT NULL,
    skin TEXT NOT NULL,
    is_dominant INTEGER NOT NULL DEFAULT 0,
    purity TEXT,
    stats TEXT,
    is_adult INTEGER NOT NULL DEFAULT 0,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
  )
`);

// Nests table
console.log('  ✓ Creating nests table');
db.exec(`
  CREATE TABLE IF NOT EXISTS nests (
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
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE,
    FOREIGN KEY (father_id) REFERENCES dragons(id) ON DELETE SET NULL,
    FOREIGN KEY (mother_id) REFERENCES dragons(id) ON DELETE SET NULL
  )
`);

// Crystals table
console.log('  ✓ Creating crystals table');
db.exec(`
  CREATE TABLE IF NOT EXISTS crystals (
    id TEXT PRIMARY KEY,
    reporter_id TEXT NOT NULL,
    server_id TEXT NOT NULL,
    color TEXT NOT NULL,
    location TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
  )
`);

// Clans table
console.log('  ✓ Creating clans table');
db.exec(`
  CREATE TABLE IF NOT EXISTS clans (
    id TEXT PRIMARY KEY,
    server_id TEXT NOT NULL,
    name TEXT NOT NULL,
    tag TEXT NOT NULL,
    description TEXT,
    is_public INTEGER NOT NULL DEFAULT 1,
    chief_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE,
    FOREIGN KEY (chief_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

// Clan members table
console.log('  ✓ Creating clan_members table');
db.exec(`
  CREATE TABLE IF NOT EXISTS clan_members (
    id TEXT PRIMARY KEY,
    clan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    joined_at INTEGER NOT NULL,
    FOREIGN KEY (clan_id) REFERENCES clans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(clan_id, user_id)
  )
`);

// Notifications table
console.log('  ✓ Creating notifications table');
db.exec(`
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    server_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'general',
    enabled INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
  )
`);

// Create indexes
console.log('\n🔍 Creating indexes for performance...\n');
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_dragons_owner ON dragons(owner_id);
  CREATE INDEX IF NOT EXISTS idx_dragons_server ON dragons(server_id);
  CREATE INDEX IF NOT EXISTS idx_nests_owner ON nests(owner_id);
  CREATE INDEX IF NOT EXISTS idx_nests_server ON nests(server_id);
  CREATE INDEX IF NOT EXISTS idx_crystals_server ON crystals(server_id);
  CREATE INDEX IF NOT EXISTS idx_clans_server ON clans(server_id);
  CREATE INDEX IF NOT EXISTS idx_clan_members_clan ON clan_members(clan_id);
  CREATE INDEX IF NOT EXISTS idx_clan_members_user ON clan_members(user_id);
  CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
  CREATE INDEX IF NOT EXISTS idx_notifications_server ON notifications(server_id);
`);

// Insert default servers
console.log('🌍 Inserting default servers...\n');
const serverCheck = db.prepare('SELECT COUNT(*) as count FROM servers').get();
if (serverCheck.count === 0) {
  const insertServer = db.prepare('INSERT INTO servers (id, name, region, created_at) VALUES (?, ?, ?, ?)');
  const now = Date.now();
  
  const defaultServers = [
    { id: 'na-official-1', name: 'NA Official 1', region: 'North America' },
    { id: 'na-official-2', name: 'NA Official 2', region: 'North America' },
    { id: 'eu-official-1', name: 'EU Official 1', region: 'Europe' },
    { id: 'eu-official-2', name: 'EU Official 2', region: 'Europe' },
    { id: 'asia-official-1', name: 'Asia Official 1', region: 'Asia' },
    { id: 'oceania-official-1', name: 'Oceania Official 1', region: 'Oceania' },
  ];

  for (const server of defaultServers) {
    insertServer.run(server.id, server.name, server.region, now);
    console.log(`  ✓ ${server.name} (${server.region})`);
  }
} else {
  console.log('  ℹ Servers already exist, skipping...');
}

// Close database
db.close();

console.log('\n✅ Database initialization complete!');
console.log(`📍 Database location: ${DB_PATH}\n`);