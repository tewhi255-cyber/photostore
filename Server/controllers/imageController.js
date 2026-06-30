import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import pool from '../config/database.js';
import { validationResult } from 'express-validator';
import { sendResponse, parseTags } from '../utils/helpers.js';

export async function uploadImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) return sendResponse(res, 400, false, 'No files uploaded');

    const results = [];
    for (const file of req.files) {
      let metadata;
      try { metadata = await sharp(file.path).metadata(); } catch { metadata = { width: 0, height: 0 }; }

      const thumbnailDir = path.join(process.env.UPLOAD_DIR || 'uploads', 'thumbnails');
      if (!fs.existsSync(thumbnailDir)) fs.mkdirSync(thumbnailDir, { recursive: true });
      const thumbnailName = `thumb_${file.filename}`;
      const thumbnailPath = path.join(thumbnailDir, thumbnailName);

      try {
        await sharp(file.path).resize(300, 300, { fit: 'cover' }).toFile(thumbnailPath);
      } catch { }

      const [result] = await pool.query(
        'INSERT INTO images (user_id, title, filename, original_name, path, thumbnail_path, mime_type, file_size, width, height, category_id, tags, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [req.user.id, req.body.title || file.originalname, file.filename, file.originalname, `/uploads/${file.filename}`, `/uploads/thumbnails/${thumbnailName}`, file.mimetype, file.size, metadata.width, metadata.height, req.body.category_id || null, req.body.tags || null, req.body.description || null]
      );

      const [image] = await pool.query('SELECT * FROM images WHERE id = ?', [result.insertId]);
      results.push(image[0]);

      await pool.query('UPDATE users SET storage_used = storage_used + ? WHERE id = ?', [file.size, req.user.id]);
    }

    sendResponse(res, 201, true, `${results.length} image(s) uploaded`, results);
  } catch (error) { next(error); }
}

export async function getImages(req, res, next) {
  try {
    const { page = 1, limit = 20, search, category, type, sort = 'newest', min_size, max_size, start_date, end_date, deleted } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let baseQuery;
    const params = [];

    if (deleted === 'true') {
      baseQuery = 'SELECT i.*, c.name as category_name FROM images i LEFT JOIN categories c ON i.category_id = c.id WHERE i.user_id = ? AND i.is_deleted = TRUE';
    } else {
      baseQuery = 'SELECT i.*, c.name as category_name FROM images i LEFT JOIN categories c ON i.category_id = c.id WHERE i.user_id = ? AND i.is_deleted = FALSE';
    }

    params.push(req.user.id);

    if (search) {
      baseQuery += ' AND (i.title LIKE ? OR i.description LIKE ? OR i.original_name LIKE ? OR i.tags LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }
    if (category) { baseQuery += ' AND i.category_id = ?'; params.push(category); }
    if (type) { baseQuery += ' AND i.mime_type = ?'; params.push(type); }
    if (min_size) { baseQuery += ' AND i.file_size >= ?'; params.push(min_size); }
    if (max_size) { baseQuery += ' AND i.file_size <= ?'; params.push(max_size); }
    if (start_date) { baseQuery += ' AND i.created_at >= ?'; params.push(start_date); }
    if (end_date) { baseQuery += ' AND i.created_at <= ?'; params.push(end_date); }

    const sortMap = {
      newest: 'i.created_at DESC',
      oldest: 'i.created_at ASC',
      name: 'i.title ASC',
      file_size: 'i.file_size DESC',
      most_viewed: 'i.view_count DESC'
    };
    const orderBy = sortMap[sort] || 'i.created_at DESC';
    baseQuery += ` ORDER BY ${orderBy}`;

    const [countResult] = await pool.query(baseQuery.replace(/SELECT i\.\*.*FROM/, 'SELECT COUNT(*) as total FROM'), params);
    baseQuery += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [rows] = await pool.query(baseQuery, params);
    sendResponse(res, 200, true, 'Images fetched', rows, { page: parseInt(page), limit: parseInt(limit), total: countResult[0].total });
  } catch (error) { next(error); }
}

export async function getImage(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT i.*, c.name as category_name FROM images i LEFT JOIN categories c ON i.category_id = c.id WHERE i.id = ?', [req.params.id]);
    if (!rows.length) return sendResponse(res, 404, false, 'Image not found');

    await pool.query('UPDATE images SET view_count = view_count + 1 WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Image fetched', rows[0]);
  } catch (error) { next(error); }
}

export async function updateImage(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const [existing] = await pool.query('SELECT * FROM images WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!existing.length) return sendResponse(res, 404, false, 'Image not found');

    const { title, description, tags, category_id } = req.body;
    const updates = [];
    const values = [];

    if (title !== undefined) { updates.push('title = ?'); values.push(title); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }
    if (tags !== undefined) { updates.push('tags = ?'); values.push(tags); }
    if (category_id !== undefined) { updates.push('category_id = ?'); values.push(category_id); }

    if (updates.length) {
      values.push(req.params.id);
      await pool.query(`UPDATE images SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    const [image] = await pool.query('SELECT i.*, c.name as category_name FROM images i LEFT JOIN categories c ON i.category_id = c.id WHERE i.id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Image updated', image[0]);
  } catch (error) { next(error); }
}

export async function deleteImage(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM images WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!rows.length) return sendResponse(res, 404, false, 'Image not found');

    await pool.query('UPDATE images SET is_deleted = TRUE, deleted_at = NOW() WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Image moved to trash');
  } catch (error) { next(error); }
}

export async function restoreImage(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM images WHERE id = ? AND user_id = ? AND is_deleted = TRUE', [req.params.id, req.user.id]);
    if (!rows.length) return sendResponse(res, 404, false, 'Image not found in trash');

    await pool.query('UPDATE images SET is_deleted = FALSE, deleted_at = NULL WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Image restored');
  } catch (error) { next(error); }
}

export async function permanentDeleteImage(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM images WHERE id = ? AND user_id = ? AND is_deleted = TRUE', [req.params.id, req.user.id]);
    if (!rows.length) return sendResponse(res, 404, false, 'Image not found in trash');

    const image = rows[0];
    const filePath = path.join(process.env.UPLOAD_DIR || 'uploads', path.basename(image.path));
    const thumbPath = image.thumbnail_path ? path.join(process.env.UPLOAD_DIR || 'uploads', 'thumbnails', path.basename(image.thumbnail_path)) : null;

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    if (thumbPath && fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);

    await pool.query('DELETE FROM images WHERE id = ?', [req.params.id]);
    await pool.query('UPDATE users SET storage_used = GREATEST(storage_used - ?, 0) WHERE id = ?', [image.file_size, req.user.id]);
    sendResponse(res, 200, true, 'Image permanently deleted');
  } catch (error) { next(error); }
}

export async function incrementDownload(req, res, next) {
  try {
    await pool.query('UPDATE images SET download_count = download_count + 1 WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Download counted');
  } catch (error) { next(error); }
}
