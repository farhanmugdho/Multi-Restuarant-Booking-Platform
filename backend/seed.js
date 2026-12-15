// Run once: npm run seed  -> creates the admin account from .env
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL || 'admin@quickdine.com';
if (await User.findOne({ email })) {
  console.log('Admin already exists:', email);
} else {
  await User.create({ name: 'Admin', email, password: process.env.ADMIN_PASSWORD || 'admin123', role: 'admin' });
  console.log('Admin created:', email);
}
await mongoose.disconnect();
