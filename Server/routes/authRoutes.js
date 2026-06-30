import { Router } from 'express';
import { register, login, getMe, changePassword, forgotPassword, resetPassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { registerValidator, loginValidator, changePasswordValidator, forgotPasswordValidator, resetPasswordValidator } from '../validators/authValidator.js';

const router = Router();

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePasswordValidator, changePassword);
router.post('/forgot-password', forgotPasswordValidator, forgotPassword);
router.post('/reset-password', resetPasswordValidator, resetPassword);

export default router;
