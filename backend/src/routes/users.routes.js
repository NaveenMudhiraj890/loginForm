const { Router } = require('express');
const { pool } = require('../config/db');
const { authenticateJwt, authorizeRoles } = require('../middleware/auth.middleware');

const router = Router();

// List users with pagination and simple search
router.get('/', authenticateJwt, authorizeRoles('Admin'), async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = (page - 1) * limit;
    const q = (req.query.q || '').trim();

    let where = '';
    let params = [];
    if (q) {
      where = 'WHERE name LIKE ? OR email LIKE ? OR role LIKE ?';
      const like = `%${q}%`;
      params = [like, like, like];
    }

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM users ${where}`, params);
    const total = countRows[0]?.total || 0;

    const [rows] = await pool.query(
      `SELECT id, name, email, role, is_active, created_at
       FROM users ${where}
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({ page, limit, total, data: rows });
  } catch (_err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Update role / active status
router.patch('/:id', authenticateJwt, authorizeRoles('Admin'), async (req, res) => {
  const userId = Number(req.params.id);
  if (!Number.isFinite(userId)) return res.status(400).json({ message: 'Invalid user id' });
  const { role, is_active } = req.body || {};
  if (role && !['Admin', 'Member', 'Student'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  try {
    const updates = [];
    const params = [];
    if (typeof is_active === 'number' || typeof is_active === 'boolean') {
      updates.push(' is_active = ? ');
      params.push(Boolean(is_active) ? 1 : 0);
    }
    if (role) {
      updates.push(' role = ? ');
      params.push(role);
    }
    if (updates.length === 0) return res.status(400).json({ message: 'No changes provided' });
    params.push(userId);
    await pool.query(`UPDATE users SET ${updates.join(',')} WHERE id = ?`, params);
    const [rows] = await pool.query('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?', [userId]);
    res.json(rows[0]);
  } catch (_err) {
    res.status(500).json({ message: 'Failed to update user' });
  }
});

module.exports = router;


