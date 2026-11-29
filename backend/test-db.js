
import pool from './src/config/db.js';

try {
    const [rows] = await pool.query(
        'SELECT DATABASE() AS database_name, VERSION() AS mysql_version'
    );

    console.log('Database connection successful!');
    console.log(rows[0]);
} catch (error) {
    console.error('Database connection failed:', error.message);
} finally {
    await pool.end();
}
