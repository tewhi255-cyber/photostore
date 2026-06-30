import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function createShareLink(req, res, next) {
  try {
    const { image_id, album_id, password, expires_in_hours } = req.body;
    if (!image_id && !album_id) return sendResponse(res, 400, false, 'Image or album required');

    const token = uuidv4();
    const expiresAt = expires_in_hours ? new Date(Date.now() + expires_in_hours * 3600000) : null;
    const hashedPassword = password ? await bcrypt.hash(password, 12) : null;

    await pool.query(
      'INSERT INTO shares (user_id, image_id, album_id, token, is_password_protected, password, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, image_id || null, album_id || null, token, !!password, hashedPassword, expiresAt]
    );

    sendResponse(res, 201, true, 'Share link created', { token, share_url: `/shared/${token}` });
  } catch (error) { next(error); }
}

export async function getSharedItem(req, res, next) {
  try {
    const [share] = await pool.query('SELECT * FROM shares WHERE token = ? AND (expires_at IS NULL OR expires_at > NOW())', [req.params.token]);
    if (!share.length) return sendResponse(res, 404, false, 'Share link not found or expired');

    const s = share[0];
    if (s.is_password_protected && req.query.password) {
      const valid = await bcrypt.compare(req.query.password, s.password);
      if (!valid) return sendResponse(res, 401, false, 'Invalid password');
    }

    await pool.query('UPDATE shares SET view_count = view_count + 1 WHERE id = ?', [s.id]);

    if (s.image_id) {
      const [image] = await pool.query('SELECT i.*, u.full_name as uploaded_by FROM images i JOIN users u ON i.user_id = u.id WHERE i.id = ? AND i.is_deleted = FALSE', [s.image_id]);
      return sendResponse(res, 200, true, 'Shared image', image[0]);
    }

    if (s.album_id) {
      const [album] = await pool.query('SELECT * FROM albums WHERE id = ?', [s.album_id]);
      const [images] = await pool.query(
        'SELECT i.* FROM album_images ai JOIN images i ON ai.image_id = i.id WHERE ai.album_id = ? AND i.is_deleted = FALSE',
        [s.album_id]
      );
      return sendResponse(res, 200, true, 'Shared album', { album: album[0], images });
    }
  } catch (error) { next(error); }
}

export async function getMyShares(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT s.*, i.title as image_title, a.name as album_name FROM shares s LEFT JOIN images i ON s.image_id = i.id LEFT JOIN albums a ON s.album_id = a.id WHERE s.user_id = ? ORDER BY s.created_at DESC',
      [req.user.id]
    );
    sendResponse(res, 200, true, 'Shares fetched', rows);
  } catch (error) { next(error); }
}

export async function deleteShare(req, res, next) {
  try {
    await pool.query('DELETE FROM shares WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    sendResponse(res, 200, true, 'Share link deleted');
  } catch (error) { next(error); }
}
