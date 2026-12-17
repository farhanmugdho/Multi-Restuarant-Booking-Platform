// One-time setup endpoint for the admin account and curated restaurant listings.
// Call GET/POST https://<your-app>.vercel.app/api/seed?secret=<SETUP_SECRET>
// The endpoint stays hidden (404) unless SETUP_SECRET is configured in Vercel.
// Idempotent: safe to call repeatedly.

import dotenv from 'dotenv';
dotenv.config();

import connectDB from './_lib/config/db.js';
import User from './_lib/models/User.js';
import Restaurant from './_lib/models/Restaurant.js';

// Real, publicly listed restaurants around Mirpur DOHS / Mirpur 12 / Pallabi /
// Mirpur 11. Names, addresses, phones and coordinates were collected from
// public directory listings. Booking availability and reviews are simulated.
const SEED_RESTAURANTS = [
  { key: 'dohs-01', name: 'Bengal Biriyani', cuisine: 'Biryani', city: 'Mirpur DOHS', address: 'Mirpur DOHS Commercial Complex, Road No. 9, Mirpur, Dhaka 1216', phone: '+8801886679986', lat: 23.838101, lng: 90.375622, rating: 4.5, numReviews: 13 },
  { key: 'dohs-02', name: 'Bismillah Biriyani House', cuisine: 'Biryani', city: 'Mirpur DOHS', address: '3449 Shagufta New Road, Mirpur DOHS, Dhaka 1216', phone: '+8801774477133', lat: 23.837191, lng: 90.376293, rating: 4.1, numReviews: 202, placeId: 'ChIJtTQa6WvHVTcRkDXGc9OIn7o' },
  { key: 'm12-01', name: "Sultan's Dine (Mirpur 12)", cuisine: 'Bangladeshi', city: 'Mirpur 12', address: 'Holding No. 5, Nur Islam Mollah Avenue, Mirpur 12 Bus Stand, Dhaka 1216', phone: '+8809610916250', lat: 23.827956, lng: 90.363498, rating: 3.2, numReviews: 344, mapsUrl: 'https://maps.app.goo.gl/ApXv66eksxeQRQWs6' },
  { key: 'pal-01', name: 'Food Engineering Pallabi', cuisine: 'Chinese', city: 'Pallabi', address: 'House 45, Road No. 7, Mirpur, Dhaka 1216', phone: '+8801841286325', lat: 23.827262, lng: 90.364452, rating: 4.3, numReviews: 180 },
  { key: 'pal-02', name: 'Banolata Coffee Shop and Restaurant', cuisine: 'Chinese', city: 'Pallabi', address: '2/12, Begum Rokeya Avenue, Pallabi, Mirpur, Dhaka', phone: '+8801741499505', lat: 23.8243, lng: 90.364059, rating: 4.1, numReviews: 1061 },
  { key: 'm11-01', name: 'Shawarma House (Mirpur 11.5)', cuisine: 'Fast Food', city: 'Mirpur 11', address: 'Pallabi Bus Stand, 11.5 Begum Rokeya Avenue, Mirpur, Dhaka 1216', phone: '+8801706311011', lat: 23.824562, lng: 90.364075, rating: 3.9, numReviews: 1118 },
  { key: 'pal-03', name: 'Galleria Restaurant and Cafe', cuisine: 'Multi-cuisine', city: 'Pallabi', address: '2nd Floor, City Club Market, Road No. 01, Pallabi, Dhaka 1216', phone: '+8801994606060', lat: 23.822985, lng: 90.364513, rating: 4.1, numReviews: 849 },
  { key: 'pal-04', name: 'Pallabi Hotel & Restaurant', cuisine: 'Bangladeshi', city: 'Pallabi', address: 'Pallabi, Mirpur, Dhaka 1216', phone: '', lat: 23.824458, lng: 90.361924, rating: 3.8, numReviews: 467 },
  { key: 'm11-02', name: 'Delicious Cuisine (Mirpur 11)', cuisine: 'Chinese', city: 'Mirpur 11', address: 'Block A, House 18, Main Road No. 3, Mirpur, Dhaka 1216', phone: '+8801958474573', lat: 23.817362, lng: 90.365964, rating: 4.0, numReviews: 892, placeId: 'ChIJK3zPxGbBVTcRrO7PbnSZyDg' },
  { key: 'pal-05', name: 'Ghoroa Mor', cuisine: 'Bangladeshi', city: 'Pallabi', address: '1209 Road No. 16, Pallabi, Dhaka 1216', phone: '', lat: 23.82347, lng: 90.353375, rating: 4.4, numReviews: 130 },
  { key: 'm10-01', name: 'Rabbani Hotel & Restaurant (Mirpur 10)', cuisine: 'Bangladeshi', city: 'Mirpur 10', address: 'Plot 55, Avenue 1, Block B, Mirpur 10 Roundabout, Dhaka 1216', phone: '+8801721320411', lat: 23.81016, lng: 90.37182, rating: 4.1, numReviews: 10857, placeId: 'ChIJ6ahridXAVTcRhKCNSksPfpI' },
  { key: 'm10-02', name: "Khana's Mirpur", cuisine: 'Fast Food', city: 'Mirpur 10', address: 'Block C, Avenue 5, Mirpur, Dhaka 1216', phone: '+8801784638599', lat: 23.81010, lng: 90.36634, rating: 4.2, numReviews: 3325 },
];

// Build a Google Maps link that opens the real business listing, not a bare
// coordinate pin. A verified place ID opens the exact place; otherwise we
// search by name + address so Maps resolves to the restaurant itself.
const buildMapsUrl = (d) => {
  if (d.mapsUrl) return d.mapsUrl;
  const parts = [d.name, d.address].filter(Boolean);
  const text = () => parts.join(', ').toLowerCase();
  if (d.city && !text().includes(d.city.toLowerCase())) parts.push(d.city);
  if (!text().includes('dhaka')) parts.push('Dhaka');
  const base = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(', '))}`;
  return d.placeId ? `${base}&query_place_id=${encodeURIComponent(d.placeId)}` : base;
};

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

    // Remove the earlier placeholder "Restaurant A-D" records.
    const removed = await Restaurant.deleteMany({ isDemo: true, seedKey: { $exists: false } });

    let created = 0;
    let updated = 0;
    for (const d of SEED_RESTAURANTS) {
      const doc = {
        owner: admin._id,
        name: d.name,
        description: 'Listing details are sourced from public restaurant directories. Booking availability and reviews on QuickDine are simulated — please verify directly with the restaurant.',
        cuisine: d.cuisine,
        city: d.city,
        address: d.address,
        phone: d.phone,
        image: '',
        timeSlots: ['12:00', '13:00', '14:00', '19:00', '20:00', '21:00'],
        totalTables: 10,
        seatsPerTable: 4,
        menu: [],
        isApproved: true,
        isDemo: true,
        seedKey: d.key,
        rating: d.rating,
        numReviews: d.numReviews,
        location: { type: 'Point', coordinates: [d.lng, d.lat] },
        mapsUrl: buildMapsUrl(d),
      };
      const result = await Restaurant.updateOne(
        { seedKey: d.key },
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
      placeholdersRemoved: removed.deletedCount || 0,
      created,
      updated,
      total: SEED_RESTAURANTS.length,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}
