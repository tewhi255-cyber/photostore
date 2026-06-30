import { Router } from 'express';
import { toggleFavorite, getFavorites } from '../controllers/favoriteController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/:imageId', protect, toggleFavorite);
router.get('/', protect, getFavorites);

export default router;
