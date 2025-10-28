import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import dragonRoutes from './routes/dragons.js';
import nestRoutes from './routes/nests.js';
import crystalRoutes from './routes/crystals.js';
import clanRoutes from './routes/clans.js';
import userRoutes from './routes/users.js';
import serverRoutes from './routes/servers.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dragons', dragonRoutes);
app.use('/api/nests', nestRoutes);
app.use('/api/crystals', crystalRoutes);
app.use('/api/clans', clanRoutes);
app.use('/api/users', userRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Day of Dragons API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`🐉 Day of Dragons API server running on http://localhost:${PORT}`);
});