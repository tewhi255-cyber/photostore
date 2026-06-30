import { Router } from 'express';
import { uploadImages, getImages, getImage, updateImage, deleteImage, restoreImage, permanentDeleteImage, incrementDownload } from '../controllers/imageController.js';
import { protect } from '../middleware/auth.js';
import { upload, uploadErrorHandler } from '../middleware/upload.js';
import { updateImageValidator } from '../validators/imageValidator.js';

const router = Router();

router.post('/upload', protect, upload.array('images', 20), uploadErrorHandler, uploadImages);
router.get('/', protect, getImages);
router.get('/:id', protect, getImage);
router.put('/:id', protect, updateImageValidator, updateImage);
router.delete('/:id', protect, deleteImage);
router.put('/:id/restore', protect, restoreImage);
router.delete('/:id/permanent', protect, permanentDeleteImage);
router.post('/:id/download', protect, incrementDownload);

export default router;
