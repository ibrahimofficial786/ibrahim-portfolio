import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DEFAULT_PORTFOLIO } from '../shared/defaultPortfolio.js';
import { hashPassword } from './auth.js';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'portfolio.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS portfolio_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

function seedInitialData() {
  const existing = db.prepare('SELECT id FROM portfolio_state WHERE id = 1').get();
  if (!existing) {
    db.prepare(
      'INSERT INTO portfolio_state (id, data, updated_at) VALUES (1, ?, ?)'
    ).run(JSON.stringify(DEFAULT_PORTFOLIO), new Date().toISOString());
  }

  const envUser = process.env.ADMIN_USERNAME?.trim();
  const envPass = process.env.ADMIN_PASSWORD;
  if (envUser && envPass && envPass.length >= 6) {
    const existingAdmin = db
      .prepare('SELECT id FROM admin_users WHERE username = ?')
      .get(envUser);
    if (!existingAdmin) {
      db.prepare(
        'INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)'
      ).run(envUser, hashPassword(envPass), new Date().toISOString());
    }
  }
}

seedInitialData();

export function getPortfolio() {
  const row = db
    .prepare('SELECT data, updated_at FROM portfolio_state WHERE id = 1')
    .get();
  if (!row) {
    return { data: structuredClone(DEFAULT_PORTFOLIO), updatedAt: new Date().toISOString() };
  }
  return {
    data: JSON.parse(row.data),
    updatedAt: row.updated_at,
  };
}

export function savePortfolio(portfolioData) {
  const now = new Date().toISOString();
  const serialized = JSON.stringify(portfolioData);
  db.prepare(
    `INSERT INTO portfolio_state (id, data, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
  ).run(serialized, now);
  return { data: portfolioData, updatedAt: now };
}

export function resetPortfolio() {
  return savePortfolio(structuredClone(DEFAULT_PORTFOLIO));
}

export function getAdminCount() {
  const row = db.prepare('SELECT COUNT(*) as count FROM admin_users').get();
  return Number(row?.count ?? 0);
}

export function findAdminByUsername(username) {
  return db
    .prepare('SELECT id, username, password_hash, created_at FROM admin_users WHERE username = ?')
    .get(username);
}

export function createAdminUser(username, password) {
  const now = new Date().toISOString();
  const hash = hashPassword(password);
  db.prepare(
    'INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)'
  ).run(username, hash, now);
  return { username, createdAt: now };
}

export function updateAdminPassword(username, newPassword) {
  const hash = hashPassword(newPassword);
  const result = db
    .prepare('UPDATE admin_users SET password_hash = ? WHERE username = ?')
    .run(hash, username);
  return result.changes > 0;
}

export function createContactMessage({ name, email, subject, message }) {
  const now = new Date().toISOString();
  const result = db
    .prepare(
      'INSERT INTO contact_messages (name, email, subject, message, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)'
    )
    .run(name, email, subject, message, now);
  return {
    id: Number(result.lastInsertRowid),
    name,
    email,
    subject,
    message,
    isRead: false,
    createdAt: now,
  };
}

export function listContactMessages() {
  const rows = db
    .prepare(
      'SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages ORDER BY id DESC'
    )
    .all();
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  }));
}

export function markContactMessageRead(id, isRead) {
  const result = db
    .prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?')
    .run(isRead ? 1 : 0, id);
  return result.changes > 0;
}

export function deleteContactMessage(id) {
  const result = db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  return result.changes > 0;
}
