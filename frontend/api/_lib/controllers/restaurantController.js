import Restaurant from '../models/Restaurant.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/error.js';

const pick = (body) => {
  const f = {};
  ['name', 'description', 'cuisine', 'city', 'address', 'phone', 'image', 'timeSlots', 'totalTables', 'seatsPerTable', 'menu'].forEach(
    (k) => body[k] !== undefined && (f[k] = body[k])
  );
  return f;
};

// Public: approved restaurants with search + filters
export const listRestaurants = asyncHandler(async (req, res) => {
  const { q, city, cuisine } = req.query;
  const filter = { isApproved: true };
  if (q) filter.name = { $regex: q, $options: 'i' };
  if (city) filter.city = { $regex: `^${city}$`, $options: 'i' };
  if (cuisine) filter.cuisine = { $regex: `^${cuisine}$`, $options: 'i' };
  const restaurants = await Restaurant.find(filter).sort('-rating -createdAt');
  res.json(restaurants);
});

// Dropdown values for filters
export const filterOptions = asyncHandler(async (req, res) => {
  const [cities, cuisines] = await Promise.all([
    Restaurant.distinct('city', { isApproved: true }),
    Restaurant.distinct('cuisine', { isApproved: true }),
  ]);
  res.json({ cities, cuisines });
});

export const getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant || !restaurant.isApproved) {
    return res.status(404).json({ message: 'Restaurant not found' });
  }
  const reviews = await Review.find({ restaurant: restaurant._id }).populate('user', 'name').sort('-createdAt');
  res.json({ restaurant, reviews });
});

// Remaining tables per slot for a date
export const availability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  if (!date) return res.status(400).json({ message: 'date is required (YYYY-MM-DD)' });

  const used = await Booking.aggregate([
    { $match: { restaurant: restaurant._id, date, status: { $in: ['pending', 'confirmed'] } } },
    { $group: { _id: '$timeSlot', tables: { $sum: '$tablesUsed' } } },
  ]);
  const usedMap = Object.fromEntries(used.map((u) => [u._id, u.tables]));
  res.json(
    restaurant.timeSlots.map((slot) => ({
      slot,
      tablesLeft: Math.max(restaurant.totalTables - (usedMap[slot] || 0), 0),
    }))
  );
});

export const createRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.create({ ...pick(req.body), owner: req.user._id, isApproved: false });
  res.status(201).json(restaurant);
});

export const myRestaurants = asyncHandler(async (req, res) => {
  res.json(await Restaurant.find({ owner: req.user._id }).sort('-createdAt'));
});

export const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ _id: req.params.id, owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  Object.assign(restaurant, pick(req.body));
  await restaurant.save();
  res.json(restaurant);
});

export const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  await Promise.all([Booking.deleteMany({ restaurant: restaurant._id }), Review.deleteMany({ restaurant: restaurant._id })]);
  res.json({ message: 'Restaurant deleted' });
});

export const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, restaurant: restaurant._id },
    { rating, comment },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const stats = await Review.aggregate([
    { $match: { restaurant: restaurant._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  restaurant.rating = Math.round((stats[0]?.avg || 0) * 10) / 10;
  restaurant.numReviews = stats[0]?.n || 0;
  await restaurant.save();
  res.status(201).json(review);
});
