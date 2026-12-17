import { Router } from 'express';
import { stats, allRestaurants, setApproval } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/stats', stats);
router.get('/restaurants', allRestaurants);
router.patch('/restaurants/:id/approve', setApproval);
export default router;
