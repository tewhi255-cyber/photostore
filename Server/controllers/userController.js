import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function updateProfile(req, res, next) {
  try {
    const { full_name, username, email } = req.body;
    const updates = [];
    const values = [];

    if (full_name) { updates.push('full_name = ?'); values.push(full_name); }
    if (username) { updates.push('username = ?'); values.push(username); }
    if (email) { updates.push('email = ?'); values.push(email); }

    if (!updates.length) return sendResponse(res, 400, false, 'No fields to update');

    values.push(req.user.id);
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);

    const [user] = await pool.query('SELECT id, full_name, username, email, role, profile_picture, storage_used, storage_limit, created_at FROM users WHERE id = ?', [req.user.id]);
    sendResponse(res, 200, true, 'Profile updated', user[0]);
  } catch (error) { next(error); }
}

export async function updateProfilePicture(req, res, next) {
  try {
    if (!req.file) return sendResponse(res, 400, false, 'No file uploaded');
    const profile_picture = `/uploads/${req.file.filename}`;
    await pool.query('UPDATE users SET profile_picture = ? WHERE id = ?', [profile_picture, req.user.id]);
    sendResponse(res, 200, true, 'Profile picture updated', { profile_picture });
  } catch (error) { next(error); }
}

export async function deleteAccount(req, res, next) {
  try {
    const { password } = req.body;
    const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(password, rows[0].password);
    if (!isMatch) return sendResponse(res, 400, false, 'Password incorrect');

    await pool.query('UPDATE users SET is_active = FALSE WHERE id = ?', [req.user.id]);
    sendResponse(res, 200, true, 'Account deactivated');
  } catch (error) { next(error); }
}

export async function getAllUsers(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query('SELECT id, full_name, username, email, role, profile_picture, storage_used, storage_limit, is_active, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
    const [count] = await pool.query('SELECT COUNT(*) as total FROM users');
    sendResponse(res, 200, true, 'Users fetched', rows, { page, limit, total: count[0].total });
  } catch (error) { next(error); }
}

export async function toggleUserStatus(req, res, next) {
  try {
    const [user] = await pool.query('SELECT is_active FROM users WHERE id = ?', [req.params.id]);
    if (!user.length) return sendResponse(res, 404, false, 'User not found');
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [!user[0].is_active, req.params.id]);
    sendResponse(res, 200, true, 'User status updated');
  } catch (error) { next(error); }
}

export async function deleteUser(req, res, next) {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'User deleted');
  } catch (error) { next(error); }
}
