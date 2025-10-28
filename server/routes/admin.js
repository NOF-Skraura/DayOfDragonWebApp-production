import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Middleware to check if user is admin
function checkAdmin(req, res, next) {
  const db = getDb();
  const user = db.prepare('SELECT is_admin FROM users WHERE id = ?').get(req.user.userId);
  
  if (!user || !user.is_admin) {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }
  
  next();
}

// Get all feature toggles
router.get('/features', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    
    // Check if user is admin
    const user = db.prepare('SELECT is_admin FROM users WHERE id = ?').get(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const features = db.prepare('SELECT feature_name, enabled FROM feature_toggles ORDER BY feature_name').all();
    
    res.json({
      isAdmin: user.is_admin === 1,
      features: features.map(f => ({
        name: f.feature_name,
        enabled: f.enabled === 1
      }))
    });
  } catch (error) {
    next(error);
  }
});

// Toggle a feature (admin only)
router.post('/features/:featureName/toggle', authenticateToken, checkAdmin, (req, res, next) => {
  try {
    const { featureName } = req.params;
    const db = getDb();
    
    // Get current state
    const feature = db.prepare('SELECT enabled FROM feature_toggles WHERE feature_name = ?').get(featureName);
    if (!feature) {
      return res.status(404).json({ error: 'Feature not found' });
    }
    
    const newState = feature.enabled === 1 ? 0 : 1;
    const now = Date.now();
    
    // Update feature toggle
    db.prepare(`
      UPDATE feature_toggles 
      SET enabled = ?, toggled_by = ?, toggled_at = ?, updated_at = ?
      WHERE feature_name = ?
    `).run(newState, req.user.userId, now, now, featureName);
    
    // Log the action
    const logId = generateId();
    db.prepare(`
      INSERT INTO admin_action_logs (id, admin_id, action, feature_name, old_value, new_value, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      logId,
      req.user.userId,
      'TOGGLE_FEATURE',
      featureName,
      feature.enabled === 1 ? 'enabled' : 'disabled',
      newState === 1 ? 'enabled' : 'disabled',
      now
    );
    
    res.json({
      featureName,
      enabled: newState === 1,
      message: `Feature ${featureName} has been ${newState === 1 ? 'enabled' : 'disabled'}`
    });
  } catch (error) {
    next(error);
  }
});

// Set feature state explicitly (admin only)
router.put('/features/:featureName/state', authenticateToken, checkAdmin, (req, res, next) => {
  try {
    const { featureName } = req.params;
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'enabled must be a boolean' });
    }
    
    const db = getDb();
    
    // Get current state
    const feature = db.prepare('SELECT enabled FROM feature_toggles WHERE feature_name = ?').get(featureName);
    if (!feature) {
      return res.status(404).json({ error: 'Feature not found' });
    }
    
    const newState = enabled ? 1 : 0;
    const now = Date.now();
    
    // Update feature toggle
    db.prepare(`
      UPDATE feature_toggles 
      SET enabled = ?, toggled_by = ?, toggled_at = ?, updated_at = ?
      WHERE feature_name = ?
    `).run(newState, req.user.userId, now, now, featureName);
    
    // Log the action
    const logId = generateId();
    db.prepare(`
      INSERT INTO admin_action_logs (id, admin_id, action, feature_name, old_value, new_value, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      logId,
      req.user.userId,
      'SET_FEATURE_STATE',
      featureName,
      feature.enabled === 1 ? 'enabled' : 'disabled',
      enabled ? 'enabled' : 'disabled',
      now
    );
    
    res.json({
      featureName,
      enabled: newState === 1,
      message: `Feature ${featureName} is now ${enabled ? 'enabled' : 'disabled'}`
    });
  } catch (error) {
    next(error);
  }
});

// Get admin activity logs (admin only)
router.get('/logs', authenticateToken, checkAdmin, (req, res, next) => {
  try {
    const db = getDb();
    
    const logs = db.prepare(`
      SELECT 
        aal.id,
        aal.action,
        aal.feature_name,
        aal.old_value,
        aal.new_value,
        aal.timestamp,
        u.display_name as admin_name,
        u.email as admin_email
      FROM admin_action_logs aal
      LEFT JOIN users u ON aal.admin_id = u.id
      ORDER BY aal.timestamp DESC
      LIMIT 100
    `).all();
    
    res.json({
      logs: logs.map(log => ({
        id: log.id,
        action: log.action,
        featureName: log.feature_name,
        oldValue: log.old_value,
        newValue: log.new_value,
        timestamp: log.timestamp,
        adminName: log.admin_name,
        adminEmail: log.admin_email
      }))
    });
  } catch (error) {
    next(error);
  }
});

// Check if user is admin
router.get('/is-admin', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT is_admin FROM users WHERE id = ?').get(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ isAdmin: user.is_admin === 1 });
  } catch (error) {
    next(error);
  }
});

export default router;