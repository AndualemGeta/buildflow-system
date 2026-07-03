import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '../../..');

async function runSql(file) {
  const sql = fs.readFileSync(path.join(root, file), 'utf8');
  await pool.query(sql);
  console.log(`Applied ${file}`);
}

try {
  await runSql('database/schema.sql');
  await runSql('database/seed.sql');
  console.log('Database initialized.');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
