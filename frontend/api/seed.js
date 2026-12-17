// One-time setup endpoint for the admin account and demo listings.
// Call GET/POST https://<your-app>.vercel.app/api/seed?secret=<SETUP_SECRET>
// The endpoint stays hidden (404) unless SETUP_SECRET is configured in Vercel.
// Idempotent: safe to call repeatedly.

import dotenv from 'dotenv';
dotenv.config();

import connectDB from './_lib/config/db.js';
import User from './_lib/models/User.js';
import Restaurant from './_lib/models/Restaurant.js';

// Illustrative listings from the implementation guide. Coordinates are
// approximate area centres, NOT verified branch pins. Clearly marked as demo.
const DEMO_RESTAURANTS = [
  { name: 'Restaurant A (Demo)', city: 'Mirpur DOHS', cuisine: 'Biryani', address: 'Mirpur DOHS, Dhaka', lat: 23.8170, lng: 90.3560 },
  { name: 'Restaurant B (Demo)', city: 'Mirpur 12', cuisine: 'Chinese', address: 'Mirpur 12, Dhaka', lat: 23.8220, lng: 90.3590 },
  { name: 'Restaurant C (Demo)', city: 'Pallabi', cuisine: 'Pizza', address: 'Pallabi, Dhaka', lat: 23.8280, lng: 90.3570 },
  { name: 'Restaurant D (Demo)', city: 'Mirpur 11', cuisine: 'Fast Food', address: 'Mirpur 11, Dhaka', lat: 23.8090, lng: 90.3610 },
];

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
    let admin = await User.findOne({ email });
    const adminCreated = !admin;
    if (!admin) {
      admin = await User.create({
        name: 'Admin',
        email,
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'admin',
      });
    }

    let created = 0;
    let updated = 0;
    for (const d of DEMO_RESTAURANTS) {
      const doc = {
        owner: admin._id,
        description: 'DEMO LISTING — illustrative data from the implementation guide. Coordinates are approximate area centres, not verified branch locations. Availability and reviews are simulated.',
        cuisine: d.cuisine,
        city: d.city,
        address: d.address,
        phone: '',
        image: '',
        timeSlots: ['12:00', '13:00', '14:00', '19:00', '20:00', '21:00'],
        totalTables: 10,
        seatsPerTable: 4,
        menu: [],
        isApproved: true,
        isDemo: true,
        rating: 0,
        numReviews: 0,
        location: { type: 'Point', coordinates: [d.lng, d.lat] },
      };
      const result = await Restaurant.updateOne(
        { name: d.name, isDemo: true },
        { $set: doc },
        { upsert: true, runValidators: true }
      );
      if (result.upsertedCount) created += 1;
      else if (result.modifiedCount) updated += 1;
    }

    return res.status(adminCreated || created ? 201 : 200).json({
      message: 'Setup complete',
      email,
      adminCreated,
      demoCreated: created,
      demoUpdated: updated,
      demoTotal: DEMO_RESTAURANTS.length,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}
