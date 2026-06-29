import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import mysql from 'mysql2/promise';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '.env') });

const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS ?? '',
  database: process.env.DB_NAME || 'asset_management',
  waitForConnections: true,
  connectionLimit: 10,
};

const pool = mysql.createPool(config);

export function formatDbError(err) {
  const msg = err?.message || String(err);
  if (msg.includes('Access denied')) {
    const hasPassword = Boolean(process.env.DB_PASS);
    if (!hasPassword) {
      return (
        'MySQL rejected login: no password was sent. Open server/.env and set DB_PASS to your MySQL root password (the same one you use in phpMyAdmin / XAMPP). Then restart the backend (npm run dev).'
      );
    }
    return (
      'MySQL rejected login: wrong user or password. Check DB_USER and DB_PASS in server/.env, then restart the backend.'
    );
  }
  if (msg.includes('Unknown database')) {
    return (
      `Database "${config.database}" does not exist. Import database/schema.sql and database/seed.sql in phpMyAdmin, then try again.`
    );
  }
  if (msg.includes('ECONNREFUSED') || msg.includes('connect')) {
    return 'Cannot connect to MySQL. Start MySQL in XAMPP/WAMP, then restart the backend.';
  }
  return msg;
}

export async function testConnection() {
  const conn = await pool.getConnection();
  conn.release();
  return true;
}

export default pool;
