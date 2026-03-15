const router    = require('express').Router();
const auth      = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const db        = require('../config/db');

router.get('/', auth, adminOnly, async (req, res) => {
  const { rows } = await db.query('SELECT id,name,email,role,created_at FROM users ORDER BY created_at');
  res.json(rows);
});

router.patch('/:id/role', auth, adminOnly, async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role))
    return res.status(400).json({ error: 'Invalid role' });
  const { rows } = await db.query(
    'UPDATE users SET role=$1 WHERE id=$2 RETURNING id,name,email,role',
    [role, req.params.id]
  );
  res.json(rows[0]);
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  await db.query('DELETE FROM users WHERE id=$1', [req.params.id]);
  res.json({ success: true });
});

module.exports = router;
