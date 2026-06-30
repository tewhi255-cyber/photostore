import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function getNotifications(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [req.user.id]);
    const [unread] = await pool.query('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE', [req.user.id]);
    sendResponse(res, 200, true, 'Notifications fetched', rows, { unread: unread[0].count });
  } catch (error) { next(error); }
}

export async function markAsRead(req, res, next) {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    sendResponse(res, 200, true, 'Notification marked as read');
  } catch (error) { next(error); }
}

export async function markAllAsRead(req, res, next) {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.user.id]);
    sendResponse(res, 200, true, 'All notifications marked as read');
  } catch (error) { next(error); }
}

export async function createNotification(userId, type, message) {
  try {
    await pool.query('INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)', [userId, type, message]);
  } catch { }
}
