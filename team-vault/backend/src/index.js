require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes     = require('./routes/auth');
const credRoutes     = require('./routes/credentials');
const userRoutes     = require('./routes/users');
const activityRoutes = require('./routes/activity');

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());

app.use('/api/auth',        authRoutes);
app.use('/api/credentials', credRoutes);
app.use('/api/users',       userRoutes);
app.use('/api/activity',    activityRoutes);
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Team Vault API running on :${PORT}`));
