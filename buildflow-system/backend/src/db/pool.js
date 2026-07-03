import pg from 'pg';
import { config } from '../config/index.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: Number(process.env.DB_POOL_MAX || 20),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[db] Unexpected pool error', err);
});

export async function query(text, params = []) {
  const started = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - started;
    if (duration > 250) {
      console.warn(`[db] Slow query (${duration}ms):`, text.substring(0, 120));
    }
    return result;
  } catch (err) {
    console.error('[db] Query error:', err.message);
    throw err;
  }
}

export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function testConnection() {
  try {
    const result = await pool.query('SELECT 1 AS ok');
    return result.rows[0].ok === 1;
  } catch {
    return false;
  }
}

export async function closePool() {
  await pool.end();
}
