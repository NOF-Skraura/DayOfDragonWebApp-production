import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'day-of-dragons-secret-key-change-in-production';
const TOKEN_EXPIRY = '7d';

// Sign up
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, displayName } = req.body;

    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Email, password, and display name are required' });
    }

    const db = getDb();

    // Check if user exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userId = generateId();
    const now = Date.now();

    db.prepare(`
      INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at, last_login)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, email, passwordHash, displayName, now, now, now);

    // Generate token
    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    const user = {
      id: userId,
      uid: userId,
      email,
      displayName,
      createdAt: now,
      lastLogin: now,
      isAdmin: false,
    };

    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
});

// Sign in
router.post('/signin', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = getDb();

    // Find user
    const row = db.prepare(`
      SELECT id, email, password_hash, display_name, created_at, last_login, is_admin
      FROM users WHERE email = ?
    `).get(email);

    if (!row) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, row.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update last login
    const now = Date.now();
    db.prepare('UPDATE users SET last_login = ?, updated_at = ? WHERE id = ?').run(now, now, row.id);

    // Generate token
    const token = jwt.sign({ userId: row.id, email: row.email }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

    const user = {
      id: row.id,
      uid: row.id,
      email: row.email,
      displayName: row.display_name,
      createdAt: row.created_at,
      lastLogin: now,
      isAdmin: row.is_admin === 1,
    };

    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

// Get current user (verify token)
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const db = getDb();

    const row = db.prepare(`
      SELECT id, email, display_name, created_at, last_login, is_admin
      FROM users WHERE id = ?
    `).get(req.user.userId);

    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = {
      id: row.id,
      uid: row.id,
      email: row.email,
      displayName: row.display_name,
      createdAt: row.created_at,
      lastLogin: row.last_login,
      isAdmin: row.is_admin === 1,
    };

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// Change password
router.post('/change-password', authenticateToken, async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old password and new password are required' });
    }

    const db = getDb();

    // Get current password hash
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.userId);
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify old password
    const isValid = await bcrypt.compare(oldPassword, row.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    // Update password
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newPasswordHash, Date.now(), req.user.userId);

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;