import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import {
  SESSION_COOKIE_NAME,
  checkRateLimit,
  clearRateLimit,
  clearSessionCookie,
  createSessionToken,
  parseCookies,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import {
  createAdminUser,
  createContactMessage,
  deleteContactMessage,
  findAdminByUsername,
  getAdminCount,
  getPortfolio,
  listContactMessages,
  markContactMessageRead,
  resetPortfolio,
  savePortfolio,
  updateAdminPassword,
} from './db.js';

// Load .env if it exists (Node 20.12+ built-in)
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Ignore malformed optional .env
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(express.json({ limit: '5mb' }));

// Optional CORS headers if deployed across separate origins
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

if (allowedOrigins.length > 0) {
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
}

// Serve uploaded assets safely
app.use('/uploads', (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.query.download === '1') {
    const fileName = path.basename(req.path);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  }
  next();
});
app.use('/uploads', express.static(UPLOADS_DIR));

// File upload configuration
const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const base = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || 'asset';
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    cb(null, `${base}-${stamp}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Upload PNG, JPG, WEBP, GIF, SVG, or PDF.'));
    }
    cb(null, true);
  },
});

function getAuthSession(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(token);
}

function requireAdmin(req, res, next) {
  const session = getAuthSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please log in as admin.' });
  }
  req.adminUser = session.sub;
  next();
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'sqlite',
    timestamp: new Date().toISOString(),
  });
});

// Auth endpoints
app.get('/api/auth/status', (req, res) => {
  const session = getAuthSession(req);
  const adminCount = getAdminCount();
  res.json({
    authenticated: Boolean(session),
    needsSetup: adminCount === 0,
    username: session?.sub || null,
  });
});

app.post('/api/auth/setup', (req, res) => {
  if (getAdminCount() > 0) {
    return res.status(403).json({ error: 'Admin account already configured. Please sign in.' });
  }

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');

  if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
    return res.status(400).json({
      error: 'Username must be 3–40 characters (letters, numbers, ., _, -).',
    });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  createAdminUser(username, password);
  const token = createSessionToken(username);
  setSessionCookie(res, token);

  res.status(201).json({
    ok: true,
    username,
    message: 'Admin account created and signed in.',
  });
});

app.post('/api/auth/login', (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Too many login attempts. Please wait ${rate.retryAfterSeconds}s and try again.`,
    });
  }

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const admin = findAdminByUsername(username);
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  clearRateLimit(ip);
  const token = createSessionToken(admin.username);
  setSessionCookie(res, token);

  res.json({
    ok: true,
    username: admin.username,
  });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  const admin = findAdminByUsername(req.adminUser);
  if (!admin || !verifyPassword(currentPassword, admin.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  updateAdminPassword(req.adminUser, newPassword);
  res.json({ ok: true, message: 'Password updated successfully.' });
});

// Portfolio content endpoints
app.get('/api/portfolio', (_req, res) => {
  const { data, updatedAt } = getPortfolio();
  res.json({ portfolio: data, updatedAt });
});

app.put('/api/portfolio', requireAdmin, (req, res) => {
  const payload = req.body?.portfolio ?? req.body;
  if (!payload || typeof payload !== 'object' || !payload.profile || !Array.isArray(payload.projects)) {
    return res.status(400).json({ error: 'Invalid portfolio payload.' });
  }
  const saved = savePortfolio(payload);
  res.json({ portfolio: saved.data, updatedAt: saved.updatedAt });
});

app.post('/api/portfolio/reset', requireAdmin, (_req, res) => {
  const reset = resetPortfolio();
  res.json({ portfolio: reset.data, updatedAt: reset.updatedAt });
});

// Media & Document Upload endpoints
app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided.' });
    }
    res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
  });
});

app.delete('/api/upload', requireAdmin, (req, res) => {
  const targetUrl = String(req.body?.url || '');
  if (!targetUrl.startsWith('/uploads/')) {
    return res.status(400).json({ error: 'Invalid upload path.' });
  }
  const fileName = path.basename(targetUrl);
  const fullPath = path.join(UPLOADS_DIR, fileName);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
  res.json({ ok: true });
});

// Contact form endpoint (real validation + SQLite persistence)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/contact', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name (2–100 characters).' });
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (subject.length < 3 || subject.length > 160) {
    return res.status(400).json({ error: 'Please enter a subject (3–160 characters).' });
  }
  if (message.length < 10 || message.length > 4000) {
    return res.status(400).json({ error: 'Please enter a message (10–4000 characters).' });
  }

  const saved = createContactMessage({ name, email, subject, message });
  res.status(201).json({
    ok: true,
    id: saved.id,
    createdAt: saved.createdAt,
    message: 'Your message has been delivered and recorded.',
  });
});

app.get('/api/messages', requireAdmin, (_req, res) => {
  const messages = listContactMessages();
  res.json({ messages });
});

app.patch('/api/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  const updated = markContactMessageRead(id, Boolean(req.body?.isRead));
  if (!updated) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

app.delete('/api/messages/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  const deleted = deleteContactMessage(id);
  if (!deleted) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Portfolio API server running on http://localhost:${PORT}`);
});
