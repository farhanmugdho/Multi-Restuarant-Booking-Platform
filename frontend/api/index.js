// Vercel serverless entry point for the TableVexa REST API.
// The whole Express app is bundled into a single Vercel Function and every
// /api/* request is routed here by vercel.json. The frontend calls the same
// origin, so no second server (or CORS setup) is required in production.

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import connectDB from './_lib/config/db.js';
import authRoutes from './_lib/routes/auth.js';
import restaurantRoutes from './_lib/routes/restaurants.js';
import bookingRoutes from './_lib/routes/bookings.js';
import adminRoutes from './_lib/routes/admin.js';
import googleRoutes from './_lib/routes/google.js';
import { errorHandler } from './_lib/middleware/error.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// These respond even when MongoDB is unreachable, so the API/frontend link can
// be verified independently of the database. /api/health reports DB status
// separately with a short timeout.
app.get(['/api', '/'], (req, res) =>
  res.json({ message: 'TableVexa API running', api: 'connected' })
);

app.get('/api/health', async (req, res) => {
  try {
    await Promise.race([
      connectDB(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('DB check timed out')), 5000)),
    ]);
    res.json({ message: 'TableVexa API running', api: 'connected', db: 'connected' });
  } catch (err) {
    res.status(503).json({ message: 'API running', api: 'connected', db: 'disconnected', error: err.message });
  }
});

// Vercel functions are reused between requests. Make sure the MongoDB
// connection is ready before any controller touches Mongoose.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/google', googleRoutes);

// Some routing setups hand the rewritten path to the function without the
// original "/api" prefix. Mounting the same routers at the root keeps the API
// working in those cases too (vercel dev is known to do this).
app.use('/auth', authRoutes);
app.use('/restaurants', restaurantRoutes);
app.use('/bookings', bookingRoutes);
app.use('/admin', adminRoutes);
app.use('/google', googleRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

export default app;
