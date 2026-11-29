import pool from './db.js';

try {
    const [rows] = await pool.query('SELECT DATABASE() AS database_name');

    console.log('MySQL Connected Successfully!');
    console.log('Database:', rows[0].database_name);
} catch (error) {
    console.error('MySQL Connection Failed:', error.message);
} finally {
    await pool.end();
}