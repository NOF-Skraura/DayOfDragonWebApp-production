import express from 'express';
import { getDb } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all servers
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const servers = db.prepare('SELECT * FROM servers ORDER BY name').all();
    res.json(servers);
  } catch (error) {
    next(error);
  }
});

export default router;