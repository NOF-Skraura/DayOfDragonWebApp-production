import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all crystals for a server
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const crystals = db.prepare(`
      SELECT c.id, c.server_id, c.reporter_id as reportedBy, c.color, c.location, c.created_at as reportedAt, 'active' as status, u.display_name as reporter_name
      FROM crystals c
      LEFT JOIN users u ON c.reporter_id = u.id
      WHERE c.server_id = ?
      ORDER BY c.created_at DESC
    `).all(serverId);

    res.json(crystals);
  } catch (error) {
    next(error);
  }
});

// Get crystal by ID
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const crystal = db.prepare(`
      SELECT c.id, c.server_id, c.reporter_id as reportedBy, c.color, c.location, c.created_at as reportedAt, 'active' as status, u.display_name as reporter_name
      FROM crystals c
      LEFT JOIN users u ON c.reporter_id = u.id
      WHERE c.id = ?
    `).get(req.params.id);

    if (!crystal) {
      return res.status(404).json({ error: 'Crystal not found' });
    }

    res.json(crystal);
  } catch (error) {
    next(error);
  }
});

// Create crystal
router.post('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId, color, location } = req.body;

    if (!serverId || !color || !location) {
      return res.status(400).json({ error: 'Server ID, color, and location are required' });
    }

    const db = getDb();
    const crystalId = generateId();
    const now = Date.now();

    db.prepare(`
      INSERT INTO crystals (id, server_id, reporter_id, color, location, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(crystalId, serverId, req.user.userId, color, location, now);

    const crystal = db.prepare(`
      SELECT c.id, c.server_id, c.reporter_id as reportedBy, c.color, c.location, c.created_at as reportedAt, 'active' as status, u.display_name as reporter_name
      FROM crystals c
      LEFT JOIN users u ON c.reporter_id = u.id
      WHERE c.id = ?
    `).get(crystalId);

    res.status(201).json(crystal);
  } catch (error) {
    next(error);
  }
});

// Delete crystal (by any authenticated user or reporter)
router.delete('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check if crystal exists
    const existing = db.prepare('SELECT id, reporter_id FROM crystals WHERE id = ?')
      .get(req.params.id);

    if (!existing) {
      return res.status(404).json({ error: 'Crystal not found' });
    }

    // Allow deletion by reporter or any authenticated user (for collected/expired marking)
    db.prepare('DELETE FROM crystals WHERE id = ?').run(req.params.id);
    res.json({ message: 'Crystal deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;