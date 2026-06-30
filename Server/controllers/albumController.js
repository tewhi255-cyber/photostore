import pool from '../config/database.js';
import { validationResult } from 'express-validator';
import { sendResponse } from '../utils/helpers.js';

export async function createAlbum(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const { name, description } = req.body;
    const [result] = await pool.query('INSERT INTO albums (user_id, name, description) VALUES (?, ?, ?)', [req.user.id, name, description]);
    const [album] = await pool.query('SELECT * FROM albums WHERE id = ?', [result.insertId]);
    sendResponse(res, 201, true, 'Album created', album[0]);
  } catch (error) { next(error); }
}

export async function getAlbums(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT a.*, (SELECT COUNT(*) FROM album_images WHERE album_id = a.id) as image_count FROM albums a WHERE a.user_id = ? ORDER BY a.updated_at DESC',
      [req.user.id]
    );
    sendResponse(res, 200, true, 'Albums fetched', rows);
  } catch (error) { next(error); }
}

export async function getAlbum(req, res, next) {
  try {
    const [album] = await pool.query('SELECT a.*, (SELECT COUNT(*) FROM album_images WHERE album_id = a.id) as image_count FROM albums a WHERE a.id = ? AND a.user_id = ?', [req.params.id, req.user.id]);
    if (!album.length) return sendResponse(res, 404, false, 'Album not found');
    sendResponse(res, 200, true, 'Album fetched', album[0]);
  } catch (error) { next(error); }
}

export async function updateAlbum(req, res, next) {
  try {
    const { name, description } = req.body;
    const updates = [];
    const values = [];
    if (name) { updates.push('name = ?'); values.push(name); }
    if (description !== undefined) { updates.push('description = ?'); values.push(description); }

    if (!updates.length) return sendResponse(res, 400, false, 'No fields to update');
    values.push(req.params.id, req.user.id);

    await pool.query(`UPDATE albums SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
    const [album] = await pool.query('SELECT * FROM albums WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Album updated', album[0]);
  } catch (error) { next(error); }
}

export async function deleteAlbum(req, res, next) {
  try {
    await pool.query('DELETE FROM albums WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    sendResponse(res, 200, true, 'Album deleted');
  } catch (error) { next(error); }
}

export async function addImagesToAlbum(req, res, next) {
  try {
    const { image_ids } = req.body;
    if (!image_ids || !image_ids.length) return sendResponse(res, 400, false, 'No images provided');

    const [album] = await pool.query('SELECT * FROM albums WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!album.length) return sendResponse(res, 404, false, 'Album not found');

    let added = 0;
    for (const imageId of image_ids) {
      try {
        await pool.query('INSERT IGNORE INTO album_images (album_id, image_id) VALUES (?, ?)', [req.params.id, imageId]);
        added++;
      } catch { }
    }

    sendResponse(res, 200, true, `${added} image(s) added to album`);
  } catch (error) { next(error); }
}

export async function removeImageFromAlbum(req, res, next) {
  try {
    await pool.query('DELETE FROM album_images WHERE album_id = ? AND image_id = ?', [req.params.id, req.params.imageId]);
    sendResponse(res, 200, true, 'Image removed from album');
  } catch (error) { next(error); }
}

export async function getAlbumImages(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT i.*, c.name as category_name FROM album_images ai JOIN images i ON ai.image_id = i.id LEFT JOIN categories c ON i.category_id = c.id WHERE ai.album_id = ? AND i.user_id = ? AND i.is_deleted = FALSE ORDER BY ai.added_at DESC',
      [req.params.id, req.user.id]
    );
    sendResponse(res, 200, true, 'Album images fetched', rows);
  } catch (error) { next(error); }
}

export async function updateAlbumCover(req, res, next) {
  try {
    const { image_id } = req.body;
    await pool.query('UPDATE albums SET cover_image_id = ? WHERE id = ? AND user_id = ?', [image_id, req.params.id, req.user.id]);
    sendResponse(res, 200, true, 'Cover updated');
  } catch (error) { next(error); }
}

export async function shareAlbum(req, res, next) {
  try {
    const { password, expires_in_hours } = req.body;
    const [album] = await pool.query('SELECT * FROM albums WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!album.length) return sendResponse(res, 404, false, 'Album not found');

    const { v4: uuidv4 } = await import('uuid');
    const token = uuidv4();
    const expiresAt = expires_in_hours ? new Date(Date.now() + expires_in_hours * 3600000) : null;
    const hashedPassword = password ? await (await import('bcrypt')).hash(password, 12) : null;

    await pool.query('UPDATE albums SET share_token = ?, is_shared = TRUE, share_expires = ?, share_password = ? WHERE id = ?', [token, expiresAt, hashedPassword, req.params.id]);
    sendResponse(res, 200, true, 'Album shared', { share_token: token, share_url: `/shared/album/${token}` });
  } catch (error) { next(error); }
}

export async function stopSharingAlbum(req, res, next) {
  try {
    await pool.query('UPDATE albums SET share_token = NULL, is_shared = FALSE, share_expires = NULL, share_password = NULL WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    sendResponse(res, 200, true, 'Album sharing stopped');
  } catch (error) { next(error); }
}
