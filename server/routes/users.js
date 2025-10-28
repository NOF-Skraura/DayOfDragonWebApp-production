import express from 'express';
import { getDb } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const user = db.prepare(`
      SELECT id, email, display_name, created_at, last_login, current_server_id, privacy_settings
      FROM users WHERE id = ?
    `).get(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Parse privacy settings
    if (user.privacy_settings) {
      user.privacy_settings = JSON.parse(user.privacy_settings);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/:id', authenticateToken, (req, res, next) => {
  try {
    // Users can only update their own profile
    if (req.params.id !== req.user.userId) {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }

    const { displayName } = req.body;
    const db = getDb();

    if (displayName) {
      db.prepare('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?')
        .run(displayName, Date.now(), req.params.id);
    }

    const user = db.prepare(`
      SELECT id, email, display_name, created_at, last_login, current_server_id, privacy_settings
      FROM users WHERE id = ?
    `).get(req.params.id);

    if (user.privacy_settings) {
      user.privacy_settings = JSON.parse(user.privacy_settings);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Update privacy settings
router.put('/:id/privacy', authenticateToken, (req, res, next) => {
  try {
    // Users can only update their own settings
    if (req.params.id !== req.user.userId) {
      return res.status(403).json({ error: 'You can only update your own privacy settings' });
    }

    const { privacySettings } = req.body;
    const db = getDb();

    db.prepare('UPDATE users SET privacy_settings = ?, updated_at = ? WHERE id = ?')
      .run(JSON.stringify(privacySettings), Date.now(), req.params.id);

    res.json({ message: 'Privacy settings updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Update current server
router.put('/:id/server', authenticateToken, (req, res, next) => {
  try {
    // Users can only update their own server
    if (req.params.id !== req.user.userId) {
      return res.status(403).json({ error: 'You can only update your own server' });
    }

    const { serverId } = req.body;
    const db = getDb();

    db.prepare('UPDATE users SET current_server_id = ?, updated_at = ? WHERE id = ?')
      .run(serverId, Date.now(), req.params.id);

    res.json({ message: 'Current server updated successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;