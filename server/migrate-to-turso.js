import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ensureDatabaseReady, getClient } from './db.js';

// Load local .env if present
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Ignore malformed .env
  }
}

async function migrateLocalToTurso() {
  const remoteUrl = (process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || '').trim();
  const authToken = (
    process.env.TURSO_AUTH_TOKEN ||
    process.env.DATABASE_AUTH_TOKEN ||
    ''
  ).trim();

  if (!remoteUrl || !authToken) {
    console.error(
      'Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN. Set both in .env before running migration.'
    );
    process.exit(1);
  }

  const localPath = path.resolve(process.cwd(), 'server', 'data', 'portfolio.db');
  if (!fs.existsSync(localPath)) {
    console.log('No local server/data/portfolio.db found. Initializing Turso schema directly...');
    await ensureDatabaseReady();
    console.log('Turso schema and default seed initialized successfully.');
    return;
  }

  await ensureDatabaseReady();
  const turso = await getClient();
  const local = new DatabaseSync(localPath);

  const tables = [
    'personal_info',
    'about_highlights',
    'skills',
    'projects',
    'achievements',
    'certifications',
    'education',
    'social_links',
    'website_settings',
    'admin_users',
    'contact_messages',
  ];

  for (const table of tables) {
    const exists = local
      .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
      .get(table);
    if (!exists) continue;

    const rows = local.prepare(`SELECT * FROM ${table}`).all();
    if (rows.length === 0) continue;

    const cols = Object.keys(rows[0]);
    const placeholders = cols.map(() => '?').join(', ');
    const sql = `INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`;

    const stmts = rows.map((row) => ({
      sql,
      args: cols.map((c) => row[c] ?? null),
    }));

    await turso.batch(stmts, 'write');
    console.log(`Migrated ${rows.length} row(s) into Turso table "${table}".`);
  }

  local.close();
  console.log('Local SQLite -> Turso migration completed safely without modifying local data.');
}

migrateLocalToTurso().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
