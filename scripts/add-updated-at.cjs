/**
 * Migration Script: Add updated_at column to users table
 * This script adds the missing updated_at column to existing databases
 */

const Database = require('../server/node_modules/better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🔧 Adding updated_at column to users table...\n');

try {
  const db = new Database(DB_PATH);
  
  // Check if column exists
  const tableInfo = db.prepare("PRAGMA table_info(users)").all();
  const hasUpdatedAt = tableInfo.some(col => col.name === 'updated_at');
  
  if (hasUpdatedAt) {
    console.log('✅ Column updated_at already exists!');
  } else {
    // Add the updated_at column with default value
    db.exec(`
      ALTER TABLE users 
      ADD COLUMN updated_at INTEGER NOT NULL DEFAULT ${Date.now()}
    `);
    console.log('✅ Successfully added updated_at column!');
  }
  
  db.close();
  console.log('\n🎉 Migration complete!\n');
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}