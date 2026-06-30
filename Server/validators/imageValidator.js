import { body } from 'express-validator';

export const updateImageValidator = [
  body('title').optional().trim().isLength({ max: 200 }).withMessage('Title must be under 200 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be under 1000 characters'),
  body('tags').optional().trim(),
  body('category_id').optional().isInt().withMessage('Invalid category')
];

export const albumValidator = [
  body('name').trim().notEmpty().withMessage('Album name is required').isLength({ max: 200 }).withMessage('Name must be under 200 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be under 500 characters')
];
