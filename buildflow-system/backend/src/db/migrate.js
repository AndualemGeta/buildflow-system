import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '../../..');

const MIGRATIONS_DIR = path.join(root, 'database');

async function runSqlFile(file) {
  const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
  await pool.query(sql);
  console.log(`[migrate] Applied ${file}`);
}

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function getAppliedMigrations() {
  const result = await pool.query('SELECT filename FROM schema_migrations ORDER BY filename');
  return new Set(result.rows.map((r) => r.filename));
}

async function recordMigration(filename) {
  await pool.query('INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING', [filename]);
}

async function runMigrations() {
  await ensureMigrationsTable();
  const applied = await getAppliedMigrations();

  const sqlFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql') && f !== 'seed.sql')
    .sort();

  for (const file of sqlFiles) {
    if (!applied.has(file)) {
      console.log(`[migrate] Running ${file}...`);
      await runSqlFile(file);
      await recordMigration(file);
    } else {
      console.log(`[migrate] Already applied: ${file}`);
    }
  }

  console.log('[migrate] Schema migrations complete.');
}

async function runSeed() {
  const seedPath = path.join(MIGRATIONS_DIR, 'seed.sql');
  if (fs.existsSync(seedPath)) {
    await runSqlFile('seed.sql');
    console.log('[migrate] Seed data applied.');
  }
}

async function main() {
  const mode = process.argv[2] || 'migrate';

  try {
    if (mode === 'seed') {
      await runSeed();
    } else if (mode === 'reset') {
      await pool.query('DROP TABLE IF EXISTS schema_migrations CASCADE');
      await runMigrations();
      await runSeed();
    } else {
      await runMigrations();
    }
    console.log('[migrate] Done.');
  } catch (error) {
    console.error('[migrate] Error:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
