import Booking from '../models/Booking.js';
import Restaurant from '../models/Restaurant.js';
import { asyncHandler } from '../middleware/error.js';

export const createBooking = asyncHandler(async (req, res) => {
  const { restaurantId, date, timeSlot, note } = req.body;
  const guests = Number(req.body.guests);

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isApproved) {
    return res.status(404).json({ message: 'Restaurant not found' });
  }
  if (!date || !timeSlot || !guests || guests < 1) {
    return res.status(400).json({ message: 'Date, time slot and guests are required' });
  }
  if (!restaurant.timeSlots.includes(timeSlot)) {
    return res.status(400).json({ message: 'This time slot is not offered' });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (date < today) return res.status(400).json({ message: 'You cannot book a past date' });

  const tablesNeeded = Math.ceil(guests / restaurant.seatsPerTable);
  const used = await Booking.aggregate([
    { $match: { restaurant: restaurant._id, date, timeSlot, status: { $in: ['pending', 'confirmed'] } } },
    { $group: { _id: null, tables: { $sum: '$tablesUsed' } } },
  ]);
  const usedTables = used[0]?.tables || 0;
  if (usedTables + tablesNeeded > restaurant.totalTables) {
    return res.status(400).json({ message: 'Not enough tables free in this slot. Try another time.' });
  }

  const booking = await Booking.create({
    user: req.user._id,
    restaurant: restaurant._id,
    date,
    timeSlot,
    guests,
    tablesUsed: tablesNeeded,
    note,
  });
  res.status(201).json(booking);
});

export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('restaurant', 'name city image address')
    .sort('-createdAt');
  res.json(bookings);
});

// Owner: all bookings for restaurants they own
export const ownerBookings = asyncHandler(async (req, res) => {
  const mine = await Restaurant.find({ owner: req.user._id }).select('_id');
  const bookings = await Booking.find({ restaurant: { $in: mine.map((r) => r._id) } })
    .populate('restaurant', 'name')
    .populate('user', 'name email')
    .sort('-createdAt');
  res.json(bookings);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('restaurant', 'owner');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  const isOwner = booking.restaurant.owner.equals(req.user._id);
  const isCustomer = booking.user.equals(req.user._id);

  if (isCustomer && status === 'cancelled') {
    // customer may cancel own booking
  } else if (isOwner && ['confirmed', 'rejected', 'cancelled'].includes(status)) {
    // owner may confirm / reject / cancel
  } else {
    return res.status(403).json({ message: 'You cannot make this change' });
  }
  booking.status = status;
  await booking.save();
  res.json(booking);
});
