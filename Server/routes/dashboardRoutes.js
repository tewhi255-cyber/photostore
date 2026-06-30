import { Router } from 'express';
import { getDashboardStats, getAdminStats } from '../controllers/dashboardController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/stats', protect, getDashboardStats);
router.get('/admin', protect, adminOnly, getAdminStats);

export default router;
