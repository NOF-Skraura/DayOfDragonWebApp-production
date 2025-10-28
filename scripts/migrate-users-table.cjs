/**
 * Migration Script: Add missing columns to users table
 */

const Database = require('../server/node_modules/better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🔧 Migrating users table...\n');

try {
  const db = new Database(DB_PATH);
  
  // Check existing columns
  const tableInfo = db.prepare("PRAGMA table_info(users)").all();
  const existingColumns = tableInfo.map(col => col.name);
  
  console.log('Current columns:', existingColumns.join(', '));
  console.log('');
  
  // Add missing columns
  const columnsToAdd = [
    { name: 'last_login', type: 'INTEGER', added: false },
    { name: 'current_server_id', type: 'TEXT', added: false },
    { name: 'privacy_settings', type: 'TEXT', default: '\'{"profileVisibility":"public","showDragons":true,"showNests":true}\'', added: false }
  ];
  
  for (const column of columnsToAdd) {
    if (!existingColumns.includes(column.name)) {
      const sql = column.default 
        ? `ALTER TABLE users ADD COLUMN ${column.name} ${column.type} DEFAULT ${column.default}`
        : `ALTER TABLE users ADD COLUMN ${column.name} ${column.type}`;
      
      db.exec(sql);
      console.log(`✓ Added ${column.name} column`);
      column.added = true;
    } else {
      console.log(`✓ Column ${column.name} already exists`);
    }
  }
  
  db.close();
  
  const addedCount = columnsToAdd.filter(c => c.added).length;
  if (addedCount > 0) {
    console.log(`\n✅ Migration complete! Added ${addedCount} column(s)\n`);
  } else {
    console.log('\n✅ All columns already exist, no migration needed\n');
  }
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}