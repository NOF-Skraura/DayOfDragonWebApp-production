/**
 * Migration Script: Add Notifications Table
 * Safe migration that preserves existing data
 * Usage: node scripts/migrate-add-notifications.cjs
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🚀 Adding notifications table...\n');

try {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Check if table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name='notifications'
  `).get();

  if (tableExists) {
    console.log('✅ Notifications table already exists!');
  } else {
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

    console.log('  ✓ Creating indexes');
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_server ON notifications(server_id);
    `);
  }

  db.close();
  console.log('\n✅ Migration complete!');
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}