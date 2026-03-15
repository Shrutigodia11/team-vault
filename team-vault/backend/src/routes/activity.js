const router = require('express').Router();
const auth   = require('../middleware/auth');
const db     = require('../config/db');

router.get('/', auth, async (req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 50'
  );
  res.json(rows);
});

module.exports = router;
