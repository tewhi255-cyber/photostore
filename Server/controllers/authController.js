import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database.js';
import { validationResult } from 'express-validator';
import { sendResponse, generateToken } from '../utils/helpers.js';

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const { full_name, username, email, password } = req.body;

    const [existing] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length) return sendResponse(res, 400, false, 'Username or email already exists');

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query('INSERT INTO users (full_name, username, email, password) VALUES (?, ?, ?, ?)', [full_name, username, email, hashedPassword]);

    const token = generateToken(result.insertId);
    const [user] = await pool.query('SELECT id, full_name, username, email, role, profile_picture, created_at FROM users WHERE id = ?', [result.insertId]);

    sendResponse(res, 201, true, 'Registration successful', { user: user[0], token });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const { credential, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? OR username = ?', [credential, credential]);
    if (!rows.length) return sendResponse(res, 401, false, 'Invalid credentials');

    const user = rows[0];
    if (!user.is_active) return sendResponse(res, 401, false, 'Account deactivated');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return sendResponse(res, 401, false, 'Invalid credentials');

    const token = generateToken(user.id);
    const { password: _, ...userData } = user;
    sendResponse(res, 200, true, 'Login successful', { user: userData, token });
  } catch (error) { next(error); }
}

export async function getMe(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT id, full_name, username, email, role, profile_picture, storage_used, storage_limit, notification_preferences, created_at FROM users WHERE id = ?', [req.user.id]);
    sendResponse(res, 200, true, 'User fetched', rows[0]);
  } catch (error) { next(error); }
}

export async function changePassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(req.body.current_password, rows[0].password);
    if (!isMatch) return sendResponse(res, 400, false, 'Current password is incorrect');

    const hashedPassword = await bcrypt.hash(req.body.new_password, 12);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
    sendResponse(res, 200, true, 'Password changed successfully');
  } catch (error) { next(error); }
}

export async function forgotPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [req.body.email]);
    if (!rows.length) return sendResponse(res, 200, true, 'If email exists, reset link sent');

    const token = uuidv4();
    const expires = new Date(Date.now() + 3600000);
    await pool.query('UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?', [token, expires, rows[0].id]);
    sendResponse(res, 200, true, 'Password reset link sent to email');
  } catch (error) { next(error); }
}

export async function resetPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return sendResponse(res, 400, false, errors.array()[0].msg);

    const [rows] = await pool.query('SELECT id FROM users WHERE reset_password_token = ? AND reset_password_expires > NOW()', [req.body.token]);
    if (!rows.length) return sendResponse(res, 400, false, 'Invalid or expired token');

    const hashedPassword = await bcrypt.hash(req.body.password, 12);
    await pool.query('UPDATE users SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?', [hashedPassword, rows[0].id]);
    sendResponse(res, 200, true, 'Password reset successful');
  } catch (error) { next(error); }
}
