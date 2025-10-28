import express from 'express';
import { getDb, generateId } from '../database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all clans for a server
router.get('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const clans = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM clan_members WHERE clan_id = c.id) as member_count
      FROM clans c
      WHERE c.server_id = ? AND c.is_public = 1
      ORDER BY c.created_at DESC
    `).all(serverId);

    res.json(clans);
  } catch (error) {
    next(error);
  }
});

// Get user's clan
router.get('/my-clan', authenticateToken, (req, res, next) => {
  try {
    const { serverId } = req.query;
    if (!serverId) {
      return res.status(400).json({ error: 'Server ID is required' });
    }

    const db = getDb();
    const clan = db.prepare(`
      SELECT c.*, cm.role as user_role,
        (SELECT COUNT(*) FROM clan_members WHERE clan_id = c.id) as member_count
      FROM clans c
      INNER JOIN clan_members cm ON c.id = cm.clan_id
      WHERE cm.user_id = ? AND c.server_id = ?
    `).get(req.user.userId, serverId);

    if (!clan) {
      return res.status(404).json({ error: 'You are not in a clan on this server' });
    }

    // Get member and chieftain IDs
    const members = db.prepare(`
      SELECT user_id, role FROM clan_members WHERE clan_id = ?
    `).all(clan.id);

    const memberIds = members.filter(m => m.role === 'member').map(m => m.user_id);
    const chieftainIds = members.filter(m => m.role === 'chieftain').map(m => m.user_id);

    // Return clan with proper structure
    res.json({
      ...clan,
      memberIds,
      chieftainIds,
    });
  } catch (error) {
    next(error);
  }
});

// Get clan by ID
router.get('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const clan = db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM clan_members WHERE clan_id = c.id) as member_count
      FROM clans c
      WHERE c.id = ?
    `).get(req.params.id);

    if (!clan) {
      return res.status(404).json({ error: 'Clan not found' });
    }

    // Get member and chieftain IDs
    const members = db.prepare(`
      SELECT user_id, role FROM clan_members WHERE clan_id = ?
    `).all(clan.id);

    const memberIds = members.filter(m => m.role === 'member').map(m => m.user_id);
    const chieftainIds = members.filter(m => m.role === 'chieftain').map(m => m.user_id);

    // Return clan with proper structure
    res.json({
      ...clan,
      memberIds,
      chieftainIds,
    });
  } catch (error) {
    next(error);
  }
});

// Get clan members
router.get('/:id/members', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();
    const members = db.prepare(`
      SELECT cm.*, u.display_name, u.email
      FROM clan_members cm
      INNER JOIN users u ON cm.user_id = u.id
      WHERE cm.clan_id = ?
      ORDER BY 
        CASE cm.role
          WHEN 'chief' THEN 1
          WHEN 'chieftain' THEN 2
          ELSE 3
        END,
        cm.joined_at ASC
    `).all(req.params.id);

    res.json(members);
  } catch (error) {
    next(error);
  }
});

// Create clan
router.post('/', authenticateToken, (req, res, next) => {
  try {
    const { serverId, name, tag, description, isPublic } = req.body;

    if (!serverId || !name || !tag) {
      return res.status(400).json({ error: 'Server ID, name, and tag are required' });
    }

    const db = getDb();

    // Check if user is already in a clan on this server
    const existingMembership = db.prepare(`
      SELECT cm.clan_id
      FROM clan_members cm
      INNER JOIN clans c ON cm.clan_id = c.id
      WHERE cm.user_id = ? AND c.server_id = ?
    `).get(req.user.userId, serverId);

    if (existingMembership) {
      return res.status(400).json({ error: 'You are already in a clan on this server' });
    }

    const clanId = generateId();
    const now = Date.now();

    // Create clan
    db.prepare(`
      INSERT INTO clans (id, server_id, name, tag, description, is_public, chief_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(clanId, serverId, name, tag, description || null, isPublic ? 1 : 0, req.user.userId, now, now);

    // Add creator as chief
    db.prepare(`
      INSERT INTO clan_members (clan_id, user_id, role, joined_at)
      VALUES (?, ?, 'chief', ?)
    `).run(clanId, req.user.userId, now);

    const clan = db.prepare('SELECT * FROM clans WHERE id = ?').get(clanId);
    // Return clan with empty member arrays (only chief, no regular members or chieftains yet)
    res.status(201).json({
      ...clan,
      memberIds: [],
      chieftainIds: [],
    });
  } catch (error) {
    next(error);
  }
});

// Update clan
router.put('/:id', authenticateToken, (req, res, next) => {
  try {
    const { name, tag, description, isPublic } = req.body;
    const db = getDb();

    // Check if user is chief
    const membership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!membership || membership.role !== 'chief') {
      return res.status(403).json({ error: 'Only the chief can update clan settings' });
    }

    const now = Date.now();
    db.prepare(`
      UPDATE clans 
      SET name = ?, tag = ?, description = ?, is_public = ?, updated_at = ?
      WHERE id = ?
    `).run(name, tag, description || null, isPublic ? 1 : 0, now, req.params.id);

    const clan = db.prepare('SELECT * FROM clans WHERE id = ?').get(req.params.id);
    
    // Get member and chieftain IDs
    const members = db.prepare(`
      SELECT user_id, role FROM clan_members WHERE clan_id = ?
    `).all(clan.id);

    const memberIds = members.filter(m => m.role === 'member').map(m => m.user_id);
    const chieftainIds = members.filter(m => m.role === 'chieftain').map(m => m.user_id);

    res.json({
      ...clan,
      memberIds,
      chieftainIds,
    });
  } catch (error) {
    next(error);
  }
});

// Delete clan
router.delete('/:id', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check if user is chief
    const membership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!membership || membership.role !== 'chief') {
      return res.status(403).json({ error: 'Only the chief can delete the clan' });
    }

    // Delete clan members first (foreign key constraint)
    db.prepare('DELETE FROM clan_members WHERE clan_id = ?').run(req.params.id);
    
    // Delete clan
    db.prepare('DELETE FROM clans WHERE id = ?').run(req.params.id);

    res.json({ message: 'Clan deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Add member to clan
router.post('/:id/members', authenticateToken, (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const db = getDb();

    // Check if requester has permission (chief or chieftain)
    const requesterMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!requesterMembership || !['chief', 'chieftain'].includes(requesterMembership.role)) {
      return res.status(403).json({ error: 'Only chief or chieftains can add members' });
    }

    // Check if user is already a member
    const existingMembership = db.prepare(`
      SELECT clan_id FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, userId);

    if (existingMembership) {
      return res.status(400).json({ error: 'User is already a member of this clan' });
    }

    const now = Date.now();
    db.prepare(`
      INSERT INTO clan_members (clan_id, user_id, role, joined_at)
      VALUES (?, ?, 'member', ?)
    `).run(req.params.id, userId, now);

    res.json({ message: 'Member added successfully' });
  } catch (error) {
    next(error);
  }
});

// Remove member from clan
router.delete('/:id/members/:userId', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check if requester has permission
    const requesterMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!requesterMembership) {
      return res.status(403).json({ error: 'You are not a member of this clan' });
    }

    // Get target member's role
    const targetMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.params.userId);

    if (!targetMembership) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Chiefs can't be removed
    if (targetMembership.role === 'chief') {
      return res.status(400).json({ error: 'Cannot remove the chief' });
    }

    // Only chief and chieftains can remove members
    if (!['chief', 'chieftain'].includes(requesterMembership.role)) {
      return res.status(403).json({ error: 'Only chief or chieftains can remove members' });
    }

    db.prepare('DELETE FROM clan_members WHERE clan_id = ? AND user_id = ?')
      .run(req.params.id, req.params.userId);

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    next(error);
  }
});

// Leave clan
router.post('/:id/leave', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check membership
    const membership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!membership) {
      return res.status(404).json({ error: 'You are not a member of this clan' });
    }

    // Chiefs can't leave (must transfer leadership or delete clan)
    if (membership.role === 'chief') {
      return res.status(400).json({ error: 'Chiefs cannot leave. Transfer leadership or delete the clan.' });
    }

    db.prepare('DELETE FROM clan_members WHERE clan_id = ? AND user_id = ?')
      .run(req.params.id, req.user.userId);

    res.json({ message: 'Left clan successfully' });
  } catch (error) {
    next(error);
  }
});

// Promote member to chieftain
router.post('/:id/members/:userId/promote', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check if requester is chief
    const requesterMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!requesterMembership || requesterMembership.role !== 'chief') {
      return res.status(403).json({ error: 'Only the chief can promote members' });
    }

    // Check target member
    const targetMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.params.userId);

    if (!targetMembership) {
      return res.status(404).json({ error: 'Member not found' });
    }

    if (targetMembership.role !== 'member') {
      return res.status(400).json({ error: 'Can only promote regular members' });
    }

    db.prepare('UPDATE clan_members SET role = ? WHERE clan_id = ? AND user_id = ?')
      .run('chieftain', req.params.id, req.params.userId);

    res.json({ message: 'Member promoted to chieftain' });
  } catch (error) {
    next(error);
  }
});

// Demote chieftain to member
router.post('/:id/members/:userId/demote', authenticateToken, (req, res, next) => {
  try {
    const db = getDb();

    // Check if requester is chief
    const requesterMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.user.userId);

    if (!requesterMembership || requesterMembership.role !== 'chief') {
      return res.status(403).json({ error: 'Only the chief can demote chieftains' });
    }

    // Check target member
    const targetMembership = db.prepare(`
      SELECT role FROM clan_members WHERE clan_id = ? AND user_id = ?
    `).get(req.params.id, req.params.userId);

    if (!targetMembership) {
      return res.status(404).json({ error: 'Member not found' });
    }

    if (targetMembership.role !== 'chieftain') {
      return res.status(400).json({ error: 'Can only demote chieftains' });
    }

    db.prepare('UPDATE clan_members SET role = ? WHERE clan_id = ? AND user_id = ?')
      .run('member', req.params.id, req.params.userId);

    res.json({ message: 'Chieftain demoted to member' });
  } catch (error) {
    next(error);
  }
});

export default router;