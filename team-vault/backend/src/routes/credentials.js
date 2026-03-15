const router = require('express').Router();
const auth   = require('../middleware/auth');
const db     = require('../config/db');
const crypto = require('crypto');

const ALGO = 'aes-256-cbc';
const KEY  = Buffer.from((process.env.ENCRYPT_KEY || '').padEnd(32, 'x'), 'utf8').slice(0, 32);

function encrypt(text) {
  if (!text) return null;
  const iv  = crypto.randomBytes(16);
  const cip = crypto.createCipheriv(ALGO, KEY, iv);
  const enc = Buffer.concat([cip.update(text, 'utf8'), cip.final()]);
  return iv.toString('hex') + ':' + enc.toString('hex');
}

function decrypt(text) {
  if (!text) return null;
  try {
    const [ivHex, encHex] = text.split(':');
    const iv  = Buffer.from(ivHex, 'hex');
    const enc = Buffer.from(encHex, 'hex');
    const dec = crypto.createDecipheriv(ALGO, KEY, iv);
    return Buffer.concat([dec.update(enc), dec.final()]).toString('utf8');
  } catch { return null; }
}

async function logActivity(userId, userName, action, targetTitle) {
  await db.query(
    'INSERT INTO activity_log (user_id,user_name,action,target_title) VALUES ($1,$2,$3,$4)',
    [userId, userName, action, targetTitle]
  ).catch(() => {});
}

router.get('/', auth, async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT c.*,
        u.name AS created_by_name,
        ARRAY(SELECT user_id FROM credential_viewers WHERE credential_id=c.id) AS viewers
      FROM credentials c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.expiry_at IS NULL OR c.expiry_at > NOW()
      ORDER BY c.created_at DESC
    `);
    const result = rows
      .filter(c => {
        if (req.user.role === 'admin') return true;
        if (c.visibility === 'all') return true;
        if (c.visibility === 'personal') return c.created_by === req.user.id;
        return c.viewers.includes(req.user.id);
      })
      .map(c => ({ ...c, password: undefined }));
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT c.*,
        u.name AS created_by_name,
        ARRAY(SELECT user_id FROM credential_viewers WHERE credential_id=c.id) AS viewers
      FROM credentials c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id=$1
    `, [req.params.id]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (c.visibility === 'specific' && req.user.role !== 'admin' && !c.viewers.includes(req.user.id))
      return res.status(403).json({ error: 'Access denied' });
    if (c.visibility === 'personal' && req.user.role !== 'admin' && c.created_by !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });
    await logActivity(req.user.id, req.user.name, 'viewed', c.title);
    res.json({ ...c, password: decrypt(c.password) });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  const { type, title, subtitle, ip, port, username, password, url, notes, tag, visibility, expiry_at, viewers = [] } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const { rows } = await db.query(`
      INSERT INTO credentials (type,title,subtitle,ip,port,username,password,url,notes,tag,visibility,expiry_at,created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *
    `, [type, title, subtitle, ip, port, username, encrypt(password), url, notes, tag, visibility, expiry_at || null, req.user.id]);
    const cred = rows[0];
    if (visibility === 'specific' && viewers.length) {
      for (const uid of viewers) {
        await db.query('INSERT INTO credential_viewers VALUES ($1,$2) ON CONFLICT DO NOTHING', [cred.id, uid]);
      }
    }
    // For personal credentials, no viewers needed - only creator can access
    await logActivity(req.user.id, req.user.name, 'added', title);
    res.status(201).json({ ...cred, password: undefined });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { type, title, subtitle, ip, port, username, password, url, notes, tag, visibility, expiry_at, viewers = [] } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  try {
    const { rows } = await db.query('SELECT * FROM credentials WHERE id=$1', [req.params.id]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && c.created_by !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });
    
    const { rows: updatedRows } = await db.query(`
      UPDATE credentials SET type=$1,title=$2,subtitle=$3,ip=$4,port=$5,username=$6,password=$7,url=$8,notes=$9,tag=$10,visibility=$11,expiry_at=$12
      WHERE id=$13 RETURNING *
    `, [type, title, subtitle, ip, port, username, encrypt(password), url, notes, tag, visibility, expiry_at || null, req.params.id]);
    
    const updated = updatedRows[0];
    
    // Update viewers if visibility is specific
    if (visibility === 'specific') {
      await db.query('DELETE FROM credential_viewers WHERE credential_id=$1', [req.params.id]);
      for (const uid of viewers) {
        await db.query('INSERT INTO credential_viewers VALUES ($1,$2) ON CONFLICT DO NOTHING', [req.params.id, uid]);
      }
    } else if (visibility !== 'specific') {
      // Clear viewers if visibility changed from specific to something else
      await db.query('DELETE FROM credential_viewers WHERE credential_id=$1', [req.params.id]);
    }
    
    await logActivity(req.user.id, req.user.name, 'updated', title);
    res.json({ ...updated, password: undefined });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM credentials WHERE id=$1', [req.params.id]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && c.created_by !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });
    await db.query('DELETE FROM credentials WHERE id=$1', [req.params.id]);
    await logActivity(req.user.id, req.user.name, 'deleted', c.title);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Generate share link
router.post('/:id/share', auth, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM credentials WHERE id=$1', [req.params.id]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && c.created_by !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    const { maxViews = 1, expiresHours = 24 } = req.body;
    const expiresAt = new Date(Date.now() + expiresHours * 60 * 60 * 1000);
    const shareToken = crypto.randomBytes(32).toString('hex');

    const { rows: [share] } = await db.query(
      `INSERT INTO share_links (credential_id, share_token, created_by, expires_at, max_views) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.params.id, shareToken, req.user.id, expiresAt, maxViews]
    );

    await logActivity(req.user.id, req.user.name, 'shared', c.title);
    res.json({ 
      shareUrl: `${process.env.FRONTEND_URL}/shared/${shareToken}`,
      expiresAt: share.expires_at,
      maxViews: share.max_views
    });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get shared credential (public access)
router.get('/shared/:token', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT sl.*, c.title, c.type, c.subtitle, c.ip, c.port, c.username, c.password, c.url, c.notes, c.tag, c.expiry_at, u.name as created_by_name
       FROM share_links sl 
       JOIN credentials c ON sl.credential_id = c.id 
       JOIN users u ON c.created_by = u.id
       WHERE sl.share_token = $1 AND sl.is_active = true AND sl.expires_at > NOW()`,
      [req.params.token]
    );

    const share = rows[0];
    if (!share) return res.status(404).json({ error: 'Share link not found or expired' });

    // Check view limit
    if (share.view_count >= share.max_views) {
      await db.query('UPDATE share_links SET is_active = false WHERE id = $1', [share.id]);
      return res.status(404).json({ error: 'Share link expired (view limit reached)' });
    }

    // Increment view count
    await db.query('UPDATE share_links SET view_count = view_count + 1 WHERE id = $1', [share.id]);

    // Decrypt credential data
    const decrypted = {
      title: share.title,
      type: share.type,
      subtitle: share.subtitle,
      ip: share.ip,
      port: share.port,
      username: share.username ? decrypt(share.username) : null,
      password: share.password ? decrypt(share.password) : null,
      url: share.url,
      notes: share.notes,
      tag: share.tag,
      expiry_at: share.expiry_at,
      created_by_name: share.created_by_name,
      view_count: share.view_count + 1,
      max_views: share.max_views,
      expires_at: share.expires_at
    };

    res.json(decrypted);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get share links for a credential
router.get('/:id/shares', auth, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM credentials WHERE id=$1', [req.params.id]);
    const c = rows[0];
    if (!c) return res.status(404).json({ error: 'Not found' });
    if (req.user.role !== 'admin' && c.created_by !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    const { rows: shares } = await db.query(
      `SELECT sl.*, u.name as created_by_name 
       FROM share_links sl 
       JOIN users u ON sl.created_by = u.id 
       WHERE sl.credential_id = $1 
       ORDER BY sl.created_at DESC`,
      [req.params.id]
    );

    res.json(shares.map(s => ({
      ...s,
      shareUrl: `${process.env.FRONTEND_URL}/shared/${s.share_token}`,
      is_expired: s.expires_at < new Date() || !s.is_active || s.view_count >= s.max_views
    })));
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete share link
router.delete('/shares/:shareId', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT sl.*, c.created_by as credential_owner 
       FROM share_links sl 
       JOIN credentials c ON sl.credential_id = c.id 
       WHERE sl.id = $1`,
      [req.params.shareId]
    );

    const share = rows[0];
    if (!share) return res.status(404).json({ error: 'Share not found' });
    if (req.user.role !== 'admin' && share.credential_owner !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    await db.query('UPDATE share_links SET is_active = false WHERE id = $1', [req.params.shareId]);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
