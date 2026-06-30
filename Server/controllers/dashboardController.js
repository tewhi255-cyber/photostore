import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function getDashboardStats(req, res, next) {
  try {
    const userId = req.user.id;

    const [totalImages] = await pool.query('SELECT COUNT(*) as count FROM images WHERE user_id = ? AND is_deleted = FALSE', [userId]);
    const [totalAlbums] = await pool.query('SELECT COUNT(*) as count FROM albums WHERE user_id = ?', [userId]);
    const [totalFavorites] = await pool.query('SELECT COUNT(*) as count FROM favorites f JOIN images i ON f.image_id = i.id WHERE f.user_id = ? AND i.is_deleted = FALSE', [userId]);
    const [storage] = await pool.query('SELECT storage_used, storage_limit FROM users WHERE id = ?', [userId]);
    const [recentImages] = await pool.query('SELECT i.*, c.name as category_name FROM images i LEFT JOIN categories c ON i.category_id = c.id WHERE i.user_id = ? AND i.is_deleted = FALSE ORDER BY i.created_at DESC LIMIT 10', [userId]);

    const [trashCount] = await pool.query('SELECT COUNT(*) as count FROM images WHERE user_id = ? AND is_deleted = TRUE', [userId]);

    const [byCategory] = await pool.query('SELECT c.name, COUNT(i.id) as count FROM categories c LEFT JOIN images i ON c.id = i.category_id AND i.user_id = ? AND i.is_deleted = FALSE GROUP BY c.id, c.name', [userId]);

    const [weeklyUploads] = await pool.query(
      'SELECT DATE(created_at) as date, COUNT(*) as count FROM images WHERE user_id = ? AND is_deleted = FALSE AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) GROUP BY DATE(created_at) ORDER BY date',
      [userId]
    );

    const [byType] = await pool.query(
      'SELECT mime_type, COUNT(*) as count, SUM(file_size) as total_size FROM images WHERE user_id = ? AND is_deleted = FALSE GROUP BY mime_type',
      [userId]
    );

    sendResponse(res, 200, true, 'Dashboard stats', {
      total_images: totalImages[0].count,
      total_albums: totalAlbums[0].count,
      total_favorites: totalFavorites[0].count,
      trash_count: trashCount[0].count,
      storage_used: storage[0].storage_used,
      storage_limit: storage[0].storage_limit,
      recent_images: recentImages,
      by_category: byCategory,
      weekly_uploads: weeklyUploads,
      by_type: byType
    });
  } catch (error) { next(error); }
}

export async function getAdminStats(req, res, next) {
  try {
    const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [activeUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE');
    const [totalImages] = await pool.query('SELECT COUNT(*) as count FROM images WHERE is_deleted = FALSE');
    const [totalStorage] = await pool.query('SELECT SUM(file_size) as total FROM images WHERE is_deleted = FALSE');
    const [totalAlbums] = await pool.query('SELECT COUNT(*) as count FROM albums');
    const [recentUsers] = await pool.query('SELECT id, full_name, username, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 10');
    const [recentImages] = await pool.query('SELECT i.*, u.username FROM images i JOIN users u ON i.user_id = u.id WHERE i.is_deleted = FALSE ORDER BY i.created_at DESC LIMIT 10');

    const [storageByUser] = await pool.query('SELECT u.id, u.username, u.full_name, u.storage_used, u.storage_limit FROM users u ORDER BY u.storage_used DESC LIMIT 10');

    const [imagesByType] = await pool.query('SELECT mime_type, COUNT(*) as count FROM images WHERE is_deleted = FALSE GROUP BY mime_type');

    sendResponse(res, 200, true, 'Admin stats', {
      total_users: totalUsers[0].count,
      active_users: activeUsers[0].count,
      total_images: totalImages[0].count,
      total_storage: totalStorage[0]?.total || 0,
      total_albums: totalAlbums[0].count,
      recent_users: recentUsers,
      recent_images: recentImages,
      storage_by_user: storageByUser,
      images_by_type: imagesByType
    });
  } catch (error) { next(error); }
}
