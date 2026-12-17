// One-time setup endpoint for the admin account.
// Call POST https://<your-app>.vercel.app/api/seed?secret=<SETUP_SECRET>
// The endpoint stays hidden (404) unless SETUP_SECRET is configured in Vercel.

import dotenv from 'dotenv';
dotenv.config();

import connectDB from './_lib/config/db.js';
import User from './_lib/models/User.js';
import Restaurant from './_lib/models/Restaurant.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const secret = req.query.secret || req.headers['x-setup-secret'];
  if (!process.env.SETUP_SECRET || secret !== process.env.SETUP_SECRET) {
    return res.status(404).json({ message: 'Not found' });
  }

  try {
    await connectDB();
    // Ensure the geospatial index exists so /restaurants/nearby works.
    await Restaurant.collection.createIndex({ location: '2dsphere' });
    const email = (process.env.ADMIN_EMAIL || 'admin@quickdine.com').toLowerCase();

    if (await User.findOne({ email })) {
      return res.json({ message: 'Admin already exists', email });
    }

    await User.create({
      name: 'Admin',
      email,
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
    });
    return res.status(201).json({ message: 'Admin created', email });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}
