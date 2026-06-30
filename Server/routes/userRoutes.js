import { Router } from 'express';
import { updateProfile, updateProfilePicture, deleteAccount, getAllUsers, toggleUserStatus, deleteUser } from '../controllers/userController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/', protect, adminOnly, getAllUsers);
router.put('/profile', protect, updateProfile);
router.put('/profile-picture', protect, upload.single('profile_picture'), updateProfilePicture);
router.delete('/account', protect, deleteAccount);
router.put('/:id/toggle-status', protect, adminOnly, toggleUserStatus);
router.delete('/:id', protect, adminOnly, deleteUser);

export default router;
