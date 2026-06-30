import pool from '../config/database.js';
import { sendResponse } from '../utils/helpers.js';

export async function getCategories(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT c.*, (SELECT COUNT(*) FROM images WHERE category_id = c.id AND is_deleted = FALSE) as image_count FROM categories c ORDER BY c.name ASC');
    sendResponse(res, 200, true, 'Categories fetched', rows);
  } catch (error) { next(error); }
}

export async function createCategory(req, res, next) {
  try {
    const { name } = req.body;
    if (!name) return sendResponse(res, 400, false, 'Category name required');
    const [result] = await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
    const [category] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    sendResponse(res, 201, true, 'Category created', category[0]);
  } catch (error) { next(error); }
}

export async function deleteCategory(req, res, next) {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    sendResponse(res, 200, true, 'Category deleted');
  } catch (error) { next(error); }
}
