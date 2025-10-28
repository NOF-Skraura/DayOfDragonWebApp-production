import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all dragons for current user and server
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const dragons = db.prepare(`
      SELECT 
        id, 
        owner_id as ownerId, 
        server_id as serverId, 
        name, 
        species, 
        gender, 
        skin, 
        is_dominant as isDominant, 
        purity, 
        stats, 
        is_adult as isAdult, 
        is_favorite as isFavorite, 
        notes, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM dragons 
      WHERE owner_id = ? AND server_id = ?
      ORDER BY created_at DESC
    `).all(req.user.userId, serverId);

    res.json(dragons);
  } catch (error) {
    next(error);
  }
});

// Get all dragons from all users on a specific server
router.get('/explore/all', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const dragons = db.prepare(`
      SELECT 
        d.id, 
        d.owner_id as ownerId, 
        d.server_id as serverId, 
        d.name, 
        d.species, 
        d.gender, 
        d.skin, 
        d.is_dominant as isDominant, 
        d.purity, 
        d.stats, 
        d.is_adult as isAdult, 
        d.is_favorite as isFavorite, 
        d.notes, 
        d.created_at as createdAt, 
        d.updated_at as updatedAt,
        u.display_name as ownerName
      FROM dragons d
      JOIN users u ON d.owner_id = u.id
      WHERE d.server_id = ?
      ORDER BY d.created_at DESC
    `).all(serverId);

    res.json(dragons);
  } catch (error) {
    next(error);
  }
});

// Get dragon by ID
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const dragon = db.prepare(`
      SELECT 
        id, 
        owner_id as ownerId, 
        server_id as serverId, 
        name, 
        species, 
        gender, 
        skin, 
        is_dominant as isDominant, 
        purity, 
        stats, 
        is_adult as isAdult, 
        is_favorite as isFavorite, 
        notes, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM dragons 
      WHERE id = ? AND owner_id = ?
    `).get(req.params.id, req.user.userId);

    if (!dragon) {
      return res.status(404).json({ error: 'Dragon not found' });
    }

    res.json(dragon);
  } catch (error) {
    next(error);
  }
});

// Create dragon
router.post('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId, name, species, gender, skin, isDominant, purity, stats, isAdult, isFavorite, notes } = req.body;

    if (!serverId || !species || !gender || !skin) {
      return res.status(400).json({ error: 'Server ID, species, gender, and skin are required' });
    }

    const db = getDb();
    const dragonId = generateId();
    const now = Date.now();

    db.prepare(`
      INSERT INTO dragons (id, owner_id, server_id, name, species, gender, skin, is_dominant, purity, stats, is_adult, is_favorite, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      dragonId,
      req.user.userId,
      serverId,
      name || null,
      species,
      gender,
      skin,
      isDominant ? 1 : 0,
      purity || null,
      stats || null,
      isAdult ? 1 : 0,
      isFavorite ? 1 : 0,
      notes || null,
      now,
      now
    );

    const dragon = db.prepare(`
      SELECT 
        id, 
        owner_id as ownerId, 
        server_id as serverId, 
        name, 
        species, 
        gender, 
        skin, 
        is_dominant as isDominant, 
        purity, 
        stats, 
        is_adult as isAdult, 
        is_favorite as isFavorite, 
        notes, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM dragons 
      WHERE id = ?
    `).get(dragonId);
    res.status(201).json(dragon);
  } catch (error) {
    next(error);
  }
});

// Update dragon
router.put('/:id', authenticateToken, (req, res, next) => {
  try {
    const { name, species, gender, skin, isDominant, purity, stats, isAdult, isFavorite, notes } = req.body;
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM dragons WHERE id = ? AND owner_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Dragon not found' });
    }

    const now = Date.now();
    db.prepare(`
      UPDATE dragons 
      SET name = ?, species = ?, gender = ?, skin = ?, is_dominant = ?, purity = ?, stats = ?, is_adult = ?, is_favorite = ?, notes = ?, updated_at = ?
      WHERE id = ?
    `).run(
      name || null,
      species,
      gender,
      skin,
      isDominant ? 1 : 0,
      purity || null,
      stats || null,
      isAdult ? 1 : 0,
      isFavorite ? 1 : 0,
      notes || null,
      now,
      req.params.id
    );

    const dragon = db.prepare(`
      SELECT 
        id, 
        owner_id as ownerId, 
        server_id as serverId, 
        name, 
        species, 
        gender, 
        skin, 
        is_dominant as isDominant, 
        purity, 
        stats, 
        is_adult as isAdult, 
        is_favorite as isFavorite, 
        notes, 
        created_at as createdAt, 
        updated_at as updatedAt
      FROM dragons 
      WHERE id = ?
    `).get(req.params.id);
    res.json(dragon);
  } catch (error) {
    next(error);
  }
});

// Delete dragon
router.delete('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check ownership
    const existing = db.prepare('SELECT id FROM dragons WHERE id = ? AND owner_id = ?')
      .get(req.params.id, req.user.userId);

    if (!existing) {
      return res.status(404).json({ error: 'Dragon not found' });
    }

    db.prepare('DELETE FROM dragons WHERE id = ?').run(req.params.id);
    res.json({ message: 'Dragon deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;