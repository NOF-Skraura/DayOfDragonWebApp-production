#!/usr/bin/env node
/**
 * Migration Script: Add Admin and Feature Toggle System
 * Run this script to add admin functionality and feature toggles
 * Usage: node scripts/migrate-add-admin.cjs
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'dayofdragons.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

try {
  // Add is_admin column to users table
  const hasAdminColumn = db.prepare("PRAGMA table_info(users)").all().some(col => col.name === 'is_admin');
  
  if (!hasAdminColumn) {
    console.log('Adding is_admin column to users table...');
    db.prepare('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0').run();
    console.log('✓ Added is_admin column');
  } else {
    console.log('✓ is_admin column already exists');
  }

  // Create feature_toggles table
  const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='feature_toggles'").get();
  
  if (!tableExists) {
    console.log('Creating feature_toggles table...');
    db.prepare(`
      CREATE TABLE feature_toggles (
        id TEXT PRIMARY KEY,
        feature_name TEXT NOT NULL UNIQUE,
        enabled INTEGER NOT NULL DEFAULT 1,
        toggled_by TEXT,
        toggled_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `).run();
    console.log('✓ Created feature_toggles table');
  } else {
    console.log('✓ feature_toggles table already exists');
  }

  // Create admin_action_logs table for auditing
  const logsTableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_action_logs'").get();
  
  if (!logsTableExists) {
    console.log('Creating admin_action_logs table...');
    db.prepare(`
      CREATE TABLE admin_action_logs (
        id TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL,
        action TEXT NOT NULL,
        feature_name TEXT,
        old_value TEXT,
        new_value TEXT,
        timestamp INTEGER NOT NULL,
        FOREIGN KEY (admin_id) REFERENCES users(id)
      )
    `).run();
    console.log('✓ Created admin_action_logs table');
  } else {
    console.log('✓ admin_action_logs table already exists');
  }

  // Initialize default feature toggles
  const features = ['Dashboard', 'Dragons', 'Crystals', 'Notifications', 'Clan', 'Nests'];
  const now = Date.now();
  
  for (const feature of features) {
    const exists = db.prepare('SELECT id FROM feature_toggles WHERE feature_name = ?').get(feature);
    if (!exists) {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      db.prepare(`
        INSERT INTO feature_toggles (id, feature_name, enabled, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(id, feature, 1, now, now);
      console.log(`✓ Initialized feature toggle for ${feature}`);
    }
  }

  // Set the specified user as admin
  const adminEmail = 'romain.isnel@free.fr';
  const adminUser = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  
  if (adminUser) {
    db.prepare('UPDATE users SET is_admin = 1 WHERE email = ?').run(adminEmail);
    console.log(`✓ Set ${adminEmail} as admin`);
  } else {
    console.log(`⚠ User ${adminEmail} not found. You can set them as admin after they sign up.`);
  }

  console.log('\n✅ Migration completed successfully!');
  process.exit(0);
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
} finally {
  db.close();
}