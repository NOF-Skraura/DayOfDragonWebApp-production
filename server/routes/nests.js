import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all nests for current user and server
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const nests = db.prepare(`
      SELECT * FROM nests 
      WHERE owner_id = ? AND server_id = ?
      ORDER BY created_at DESC
    `).all(req.user.userId, serverId);

    res.json(nests);
  } catch (error) {
    next(error);
  }
});

// Get nest by ID
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const nest = db.prepare('SELECT * FROM nests WHERE id = ? AND owner_id = ?')
      .get(req.params.id, req.user.userId);

    if (!nest) {
      return res.status(404).json({ error: 'Nest not found' });
    }

    res.json(nest);
  } catch (error) {
    next(error);
  }
});

// Create nest
router.post('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId, species, fatherId, motherId, eggCount, notes } = req.body;

    if (!serverId || !species || !fatherId || !motherId || !eggCount) {
      return res.status(400).json({ error: 'Server ID, species, father, mother, and egg count are required' });
    }

    const db = getDb();
    const nestId = generateId();
    const now = Date.now();

    db.prepare(`
      INSERT INTO nests (id, owner_id, server_id, species, father_id, mother_id, egg_count, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      nestId,
      req.user.userId,
      serverId,
      species,
      fatherId,
      motherId,
      eggCount,
      notes || null,
      now,
      now
    );

    const nest = db.prepare('SELECT * FROM nests WHERE id = ?').get(nestId);
    res.status(201).json(nest);
  } catch (error) {
    next(error);
  }
});

// Update nest
router.put('/:id', authenticateToken, (req, res, next) => {
  try {
    const { eggCount, notes } = req.body;
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM nests WHERE id = ? AND owner_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Nest not found' });
    }

    const now = Date.now();
    db.prepare(`
      UPDATE nests 
      SET egg_count = ?, notes = ?, updated_at = ?
      WHERE id = ?
    `).run(eggCount, notes || null, now, req.params.id);

    const nest = db.prepare('SELECT * FROM nests WHERE id = ?').get(req.params.id);
    res.json(nest);
  } catch (error) {
    next(error);
  }
});

// Delete nest
router.delete('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM nests WHERE id = ? AND owner_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Nest not found' });
    }

    db.prepare('DELETE FROM nests WHERE id = ?').run(req.params.id);
    res.json({ message: 'Nest deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;