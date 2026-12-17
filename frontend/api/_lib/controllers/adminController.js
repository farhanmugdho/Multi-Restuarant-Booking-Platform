import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/error.js';

export const stats = asyncHandler(async (req, res) => {
  const [users, restaurants, bookings, pending] = await Promise.all([
    User.countDocuments(),
    Restaurant.countDocuments(),
    Booking.countDocuments(),
    Restaurant.countDocuments({ isApproved: false }),
  ]);
  res.json({ users, restaurants, bookings, pending });
});

export const allRestaurants = asyncHandler(async (req, res) => {
  res.json(await Restaurant.find().populate('owner', 'name email').sort('-createdAt'));
});

export const setApproval = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { isApproved: !!req.body.isApproved },
    { new: true }
  );
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  res.json(restaurant);
});
