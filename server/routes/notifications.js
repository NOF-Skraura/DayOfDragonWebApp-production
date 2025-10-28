import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all notifications for a user on a server
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const notifications = db.prepare(`
      SELECT 
        id, 
        user_id as userId, 
        server_id as serverId, 
        title as name, 
        message as conditionJson, 
        type, 
        enabled, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM notifications 
      WHERE user_id = ? AND server_id = ?
      ORDER BY created_at DESC
    `).all(req.user.userId, serverId);

    // Parse condition JSON
    const parsedNotifications = notifications.map(notif => ({
      ...notif,
      condition: notif.conditionJson ? JSON.parse(notif.conditionJson) : {},
      conditionJson: undefined
    }));

    res.json(parsedNotifications);
  } catch (error) {
    next(error);
  }
});

// Create a new notification
router.post('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId, name, type, enabled, condition } = req.body;

    if (!serverId || !name || !type) {
      return res.status(400).json({ error: 'Server ID, name, and type are required' });
    }

    const db = getDb();
    const notificationId = generateId();
    const now = Date.now();

    db.prepare(`
      INSERT INTO notifications (id, user_id, server_id, title, message, type, enabled, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      notificationId,
      req.user.userId,
      serverId,
      name,
      JSON.stringify(condition || {}),
      type,
      enabled !== false ? 1 : 0,
      now,
      now
    );

    const notification = db.prepare(`
      SELECT 
        id, 
        user_id as userId, 
        server_id as serverId, 
        title as name, 
        message as conditionJson, 
        type, 
        enabled, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM notifications 
      WHERE id = ?
    `).get(notificationId);

    const parsed = {
      ...notification,
      condition: notification.conditionJson ? JSON.parse(notification.conditionJson) : {},
      conditionJson: undefined
    };

    res.status(201).json(parsed);
  } catch (error) {
    next(error);
  }
});

// Update a notification
router.put('/:id', authenticateToken, (req, res, next) => {
  try {
    const { name, type, enabled, condition } = req.body;
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM notifications WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const now = Date.now();
    db.prepare(`
      UPDATE notifications 
      SET title = ?, message = ?, type = ?, enabled = ?, updated_at = ?
      WHERE id = ?
    `).run(
      name,
      JSON.stringify(condition || {}),
      type,
      enabled ? 1 : 0,
      now,
      req.params.id
    );

    const notification = db.prepare(`
      SELECT 
        id, 
        user_id as userId, 
        server_id as serverId, 
        title as name, 
        message as conditionJson, 
        type, 
        enabled, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM notifications 
      WHERE id = ?
    `).get(req.params.id);

    const parsed = {
      ...notification,
      condition: notification.conditionJson ? JSON.parse(notification.conditionJson) : {},
      conditionJson: undefined
    };

    res.json(parsed);
  } catch (error) {
    next(error);
  }
});

// Delete a notification
router.delete('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM notifications WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    db.prepare('DELETE FROM notifications WHERE id = ?').run(req.params.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Toggle notification enabled status
router.patch('/:id/toggle', authenticateToken, (req, res, next) => {
  try {
    const { enabled } = req.body;
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id, enabled FROM notifications WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const now = Date.now();
    db.prepare(`
      UPDATE notifications 
      SET enabled = ?, updated_at = ?
      WHERE id = ?
    `).run(
      enabled ? 1 : 0,
      now,
      req.params.id
    );

    const notification = db.prepare(`
      SELECT 
        id, 
        user_id as userId, 
        server_id as serverId, 
        title as name, 
        message as conditionJson, 
        type, 
        enabled, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM notifications 
      WHERE id = ?
    `).get(req.params.id);

    const parsed = {
      ...notification,
      condition: notification.conditionJson ? JSON.parse(notification.conditionJson) : {},
      conditionJson: undefined
    };

    res.json(parsed);
  } catch (error) {
    next(error);
  }
});

export default router;