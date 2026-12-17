import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/error.js';

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const payload = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, token: sign(u._id) });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (await User.findOne({ email: email.toLowerCase() })) {
    return res.status(400).json({ message: 'This email is already registered' });
  }
  // Only customer and owner can self-register. Admin is created via seed script.
  const safeRole = role === 'owner' ? 'owner' : 'customer';
  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json(payload(user));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await user.matchPassword(password || ''))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(payload(user));
});

export const me = asyncHandler(async (req, res) => res.json(req.user));
