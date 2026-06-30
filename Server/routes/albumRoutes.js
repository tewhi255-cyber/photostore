import { Router } from 'express';
import { createAlbum, getAlbums, getAlbum, updateAlbum, deleteAlbum, addImagesToAlbum, removeImageFromAlbum, getAlbumImages, updateAlbumCover, shareAlbum, stopSharingAlbum } from '../controllers/albumController.js';
import { protect } from '../middleware/auth.js';
import { albumValidator } from '../validators/imageValidator.js';

const router = Router();

router.post('/', protect, albumValidator, createAlbum);
router.get('/', protect, getAlbums);
router.get('/:id', protect, getAlbum);
router.put('/:id', protect, updateAlbum);
router.delete('/:id', protect, deleteAlbum);
router.post('/:id/images', protect, addImagesToAlbum);
router.delete('/:id/images/:imageId', protect, removeImageFromAlbum);
router.get('/:id/images', protect, getAlbumImages);
router.put('/:id/cover', protect, updateAlbumCover);
router.post('/:id/share', protect, shareAlbum);
router.delete('/:id/share', protect, stopSharingAlbum);

export default router;
