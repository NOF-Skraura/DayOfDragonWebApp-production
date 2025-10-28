/**
 * Migration Script: Add last_login column to users table
 */

const Database = require('../server/node_modules/better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🔧 Adding last_login column to users table...\n');

try {
  const db = new Database(DB_PATH);
  
  // Check if column already exists
  const tableInfo = db.prepare("PRAGMA table_info(users)").all();
  const hasLastLogin = tableInfo.some(col => col.name === 'last_login');
  
  if (hasLastLogin) {
    console.log('✓ Column last_login already exists');
  } else {
    // Add the column
    db.exec('ALTER TABLE users ADD COLUMN last_login INTEGER');
    console.log('✓ Added last_login column to users table');
  }
  
  db.close();
  console.log('\n✅ Migration complete!\n');
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}