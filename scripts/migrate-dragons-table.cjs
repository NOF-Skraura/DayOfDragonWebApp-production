/**
 * Migration Script: Add new dragon fields
 * This script adds the following columns to the dragons table:
 * - skin (TEXT NOT NULL)
 * - is_dominant (INTEGER DEFAULT 0)
 * - purity (TEXT)
 * - stats (TEXT)
 * 
 * Usage: node scripts/migrate-dragons-table.js
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

console.log('🔄 Migrating dragons table...\n');

try {
  const db = new Database(DB_PATH);
  
  // Check if columns already exist
  const tableInfo = db.pragma('table_info(dragons)');
  const existingColumns = tableInfo.map(col => col.name);
  
  const columnsToAdd = [
    { name: 'skin', definition: 'TEXT NOT NULL DEFAULT "Melastenic"' },
    { name: 'is_dominant', definition: 'INTEGER NOT NULL DEFAULT 0' },
    { name: 'purity', definition: 'TEXT' },
    { name: 'stats', definition: 'TEXT' }
  ];
  
  let migrationsNeeded = [];
  
  for (const col of columnsToAdd) {
    if (!existingColumns.includes(col.name)) {
      migrationsNeeded.push(col);
    }
  }
  
  if (migrationsNeeded.length === 0) {
    console.log('✓ All columns already exist. No migration needed.');
    db.close();
    process.exit(0);
  }
  
  console.log(`Found ${migrationsNeeded.length} column(s) to add:\n`);
  
  for (const col of migrationsNeeded) {
    console.log(`  ⏳ Adding column: ${col.name}...`);
    try {
      db.exec(`ALTER TABLE dragons ADD COLUMN ${col.name} ${col.definition}`);
      console.log(`  ✓ Successfully added ${col.name}`);
    } catch (error) {
      console.error(`  ✗ Error adding ${col.name}: ${error.message}`);
    }
  }
  
  db.close();
  
  console.log('\n✅ Migration complete!');
  
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}