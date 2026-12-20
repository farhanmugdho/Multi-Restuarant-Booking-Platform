import { Router } from 'express';
import { enrichPlaces } from '../controllers/googlePlacesController.js';

const router = Router();
router.get('/places/enrich', enrichPlaces);
router.post('/places/enrich', enrichPlaces);
export default router;
