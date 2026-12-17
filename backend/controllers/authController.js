import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/error.js';

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const payload = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, token: sign(u._id) });

const CODE_MINUTES = 10;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;

const hashCode = (code) => crypto.createHash('sha256').update(String(code)).digest('hex');
const freshCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const demoMode = () =>
  process.env.EMAIL_DEMO_MODE === 'true' ||
  (!process.env.RESEND_API_KEY && !process.env.GMAIL_APP_PASSWORD);

// Store only a hash of the code. In demo mode there is no email provider, so
// the code is returned in the response and written to the deployment logs.
const issueCode = async (user) => {
  const code = freshCode();
  user.verificationCode = hashCode(code);
  user.verificationExpires = new Date(Date.now() + CODE_MINUTES * 60 * 1000);
  user.verificationAttempts = 0;
  user.verificationSentAt = new Date();
  await user.save();
  if (demoMode()) console.log(`[email-demo] Verification code for ${user.email}: ${code}`);
  return code;
};

const codeResponse = (res, user, code, status = 201) => {
  const body = {
    message: `We sent a 6-digit code to ${user.email}`,
    email: user.email,
    requiresVerification: true,
  };
  if (demoMode()) body.demoCode = code;
  return res.status(status).json(body);
};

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
  const user = await User.create({ name, email, password, role: safeRole, isVerified: false });
  const code = await issueCode(user);
  return codeResponse(res, user, code);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const email = (req.body.email || '').toLowerCase();
  const code = String(req.body.code || '').trim();
  const user = await User.findOne({ email });
  if (!user || user.isVerified) {
    return res.status(400).json({ message: 'Invalid or expired verification code' });
  }
  if (!user.verificationCode || !user.verificationExpires || user.verificationExpires < new Date()) {
    return res.status(400).json({ message: 'Verification code expired. Request a new one.' });
  }
  if (user.verificationAttempts >= MAX_ATTEMPTS) {
    return res.status(400).json({ message: 'Too many attempts. Request a new code.' });
  }
  if (hashCode(code) !== user.verificationCode) {
    user.verificationAttempts += 1;
    await user.save();
    return res.status(400).json({ message: 'Invalid verification code' });
  }
  user.isVerified = true;
  user.verificationCode = null;
  user.verificationExpires = null;
  user.verificationAttempts = 0;
  await user.save();
  return res.json({ message: 'Email verified', ...payload(user) });
});

export const resendCode = asyncHandler(async (req, res) => {
  const email = (req.body.email || '').toLowerCase();
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'No account found for that email' });
  if (user.isVerified) return res.status(400).json({ message: 'Email is already verified. Please log in.' });
  if (user.verificationSentAt && Date.now() - user.verificationSentAt.getTime() < RESEND_SECONDS * 1000) {
    return res.status(429).json({ message: 'Please wait a minute before requesting another code' });
  }
  const code = await issueCode(user);
  return codeResponse(res, user, code, 200);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await user.matchPassword(password || ''))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  if (user.isVerified === false) {
    return res.status(403).json({
      message: 'Please verify your email before logging in',
      requiresVerification: true,
      email: user.email,
    });
  }
  res.json(payload(user));
});

export const me = asyncHandler(async (req, res) => res.json(req.user));
