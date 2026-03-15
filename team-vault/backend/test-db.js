const db = require('./src/config/db');
db.query('SELECT NOW()')
  .then(r => console.log('DB Connection OK:', r.rows[0]))
  .catch(e => console.error('DB Error:', e.message));
