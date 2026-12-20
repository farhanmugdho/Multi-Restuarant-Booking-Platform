import { Router } from 'express';
import {
  listRestaurants, nearbyRestaurants, filterOptions, getRestaurant, availability, createRestaurant,
  myRestaurants, updateRestaurant, deleteRestaurant, addReview,
} from '../controllers/restaurantController.js';
import { travelTimes } from '../controllers/googlePlacesController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.get('/', listRestaurants);
router.get('/nearby', nearbyRestaurants);
router.get('/filters', filterOptions);
router.get('/travel-time', travelTimes);
router.get('/mine', protect, authorize('owner'), myRestaurants);
router.post('/', protect, authorize('owner'), createRestaurant);
router.get('/:id', getRestaurant);
router.get('/:id/availability', availability);
router.put('/:id', protect, authorize('owner'), updateRestaurant);
router.delete('/:id', protect, authorize('owner'), deleteRestaurant);
router.post('/:id/reviews', protect, authorize('customer'), addReview);
export default router;
