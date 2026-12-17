import { Router } from 'express';
import { createBooking, myBookings, ownerBookings, updateStatus } from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', protect, authorize('customer'), createBooking);
router.get('/my', protect, authorize('customer'), myBookings);
router.get('/owner', protect, authorize('owner'), ownerBookings);
router.patch('/:id/status', protect, updateStatus);
export default router;
