import { Router } from 'express';
import { createShareLink, getSharedItem, getMyShares, deleteShare } from '../controllers/shareController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createShareLink);
router.get('/my', protect, getMyShares);
router.get('/:token', getSharedItem);
router.delete('/:id', protect, deleteShare);

export default router;
