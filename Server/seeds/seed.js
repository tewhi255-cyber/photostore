import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import { initDatabase } from '../config/database.js';

async function seed() {
  try {
    await initDatabase();
    console.log('Database initialized');

    const adminPassword = await bcrypt.hash('admin123', 12);
    const userPassword = await bcrypt.hash('user123', 12);

    await pool.query(
      'INSERT IGNORE INTO users (full_name, username, email, password, role, storage_limit) VALUES (?, ?, ?, ?, ?, ?)',
      ['Admin User', 'admin', 'admin@photostore.com', adminPassword, 'admin', 1073741824]
    );

    await pool.query(
      'INSERT IGNORE INTO users (full_name, username, email, password, role, storage_limit) VALUES (?, ?, ?, ?, ?, ?)',
      ['Test User', 'testuser', 'user@photostore.com', userPassword, 'user', 524288000]
    );

    const categories = ['Nature', 'Travel', 'Food', 'People', 'Technology', 'Art', 'Sports', 'Fashion', 'Animals', 'Architecture'];
    for (const name of categories) {
      await pool.query('INSERT IGNORE INTO categories (name) VALUES (?)', [name]);
    }

    console.log('Seed data created successfully');
    console.log('Admin: admin@photostore.com / admin123');
    console.log('User: user@photostore.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
