import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function toggleFavorite(req, res, next) {
  try {
    const [existing] = await pool.query('SELECT * FROM favorites WHERE user_id = ? AND image_id = ?', [req.user.id, req.params.imageId]);
    if (existing.length) {
      await pool.query('DELETE FROM favorites WHERE user_id = ? AND image_id = ?', [req.user.id, req.params.imageId]);
      await pool.query('UPDATE images SET is_favorite = FALSE WHERE id = ?', [req.params.imageId]);
      sendResponse(res, 200, true, 'Removed from favorites', { is_favorite: false });
    } else {
      await pool.query('INSERT INTO favorites (user_id, image_id) VALUES (?, ?)', [req.user.id, req.params.imageId]);
      await pool.query('UPDATE images SET is_favorite = TRUE WHERE id = ?', [req.params.imageId]);
      sendResponse(res, 200, true, 'Added to favorites', { is_favorite: true });
    }
  } catch (error) { next(error); }
}

export async function getFavorites(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const [rows] = await pool.query(
      'SELECT i.*, c.name as category_name FROM favorites f JOIN images i ON f.image_id = i.id LEFT JOIN categories c ON i.category_id = c.id WHERE f.user_id = ? AND i.is_deleted = FALSE ORDER BY f.created_at DESC LIMIT ? OFFSET ?',
      [req.user.id, parseInt(limit), offset]
    );
    const [count] = await pool.query('SELECT COUNT(*) as total FROM favorites WHERE user_id = ?', [req.user.id]);
    sendResponse(res, 200, true, 'Favorites fetched', rows, { page: parseInt(page), limit: parseInt(limit), total: count[0].total });
  } catch (error) { next(error); }
}
