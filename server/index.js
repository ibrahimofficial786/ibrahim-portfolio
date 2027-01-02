import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { del, put } from '@vercel/blob';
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
  createAchievement,
  createAdminUser,
  createCertification,
  createContactMessage,
  createEducation,
  createProject,
  createSkill,
  deleteAchievement,
  deleteCertification,
  deleteContactMessage,
  deleteEducation,
  deleteProject,
  deleteSkill,
  ensureDatabaseReady,
  findAdminByUsername,
  getAdminCount,
  getDbMode,
  getPortfolio,
  getProfileAndAbout,
  getSocialLinks,
  getThemeSettings,
  listAchievements,
  listCertifications,
  listContactMessages,
  listEducation,
  listProjects,
  listSkills,
  markContactMessageRead,
  reorderCertifications,
  reorderProjects,
  reorderSkills,
  resetPortfolio,
  savePortfolio,
  updateAchievement,
  updateAdminPassword,
  updateCertification,
  updateEducation,
  updateProfileAndAbout,
  updateProject,
  updateSkill,
  updateSocialLinks,
  updateThemeSettings,
} from './db.js';
import {
  validateAchievementPayload,
  validateCertificationPayload,
  validateEducationPayload,
  validateProfilePayload,
  validateProjectPayload,
  validateSkillPayload,
  validateSocialPayload,
  validateThemePayload,
} from './validators.js';

// Load local .env when present (Node 20.12+ built-in)
const envPath = path.resolve(process.cwd(), '.env');
if (!process.env.VERCEL && fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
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

app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));

// Optional CORS headers for split-origin deployments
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

// Local development static uploads serving (production uses Vercel Blob CDN URLs)
if (!process.env.VERCEL) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  app.use('/uploads', (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use('/uploads', express.static(UPLOADS_DIR));
}

// Memory storage for Multer (works cleanly on both Vercel serverless & local dev)
const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);

function verifyFileMagicBytes(buffer, mimetype) {
  if (!buffer || buffer.length < 4) return false;
  if (mimetype === 'image/png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimetype === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimetype === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Upload JPG, JPEG, PNG, WEBP, or PDF.'));
    }
    cb(null, true);
  },
});

function sanitizeFileName(originalname) {
  const ext = path.extname(originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base =
    path
      .basename(originalname, path.extname(originalname))
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || 'asset';
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${base}-${stamp}${ext}`;
}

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

// Ensure Turso / SQLite schema is initialized before any /api route executes
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (err) {
    next(err);
  }
});

// Health check
app.get('/api/health', async (_req, res) => {
  await ensureDatabaseReady();
  res.json({
    ok: true,
    database: getDbMode(),
    blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    timestamp: new Date().toISOString(),
  });
});

// Auth endpoints
app.get('/api/auth/status', async (req, res) => {
  const session = getAuthSession(req);
  const adminCount = await getAdminCount();
  res.json({
    authenticated: Boolean(session),
    needsSetup: adminCount === 0,
    username: session?.sub || null,
  });
});

app.post('/api/auth/setup', async (req, res) => {
  if ((await getAdminCount()) > 0) {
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

  await createAdminUser(username, password);
  const token = createSessionToken(username);
  setSessionCookie(req, res, token);

  res.status(201).json({
    ok: true,
    username,
    message: 'Admin account created and signed in.',
  });
});

app.post('/api/auth/login', async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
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

  const admin = await findAdminByUsername(username);
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  clearRateLimit(ip);
  const token = createSessionToken(admin.username);
  setSessionCookie(req, res, token);

  res.json({
    ok: true,
    username: admin.username,
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAdmin, async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  const admin = await findAdminByUsername(req.adminUser);
  if (!admin || !verifyPassword(currentPassword, admin.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  await updateAdminPassword(req.adminUser, newPassword);
  res.json({ ok: true, message: 'Password updated successfully.' });
});

// Aggregate Portfolio endpoints
app.get('/api/portfolio', async (_req, res) => {
  const { data, updatedAt } = await getPortfolio();
  res.json({ portfolio: data, updatedAt });
});

app.put('/api/portfolio', requireAdmin, async (req, res) => {
  const payload = req.body?.portfolio ?? req.body;
  if (!payload || typeof payload !== 'object' || !payload.profile || !Array.isArray(payload.projects)) {
    return res.status(400).json({ error: 'Invalid portfolio payload.' });
  }
  const saved = await savePortfolio(payload);
  res.json({ portfolio: saved.data, updatedAt: saved.updatedAt });
});

app.post('/api/portfolio/reset', requireAdmin, async (_req, res) => {
  const reset = await resetPortfolio();
  res.json({ portfolio: reset.data, updatedAt: reset.updatedAt });
});

// Singleton Section Endpoints
app.get('/api/profile', async (_req, res) => {
  res.json(await getProfileAndAbout());
});

app.put('/api/profile', requireAdmin, async (req, res) => {
  const validated = validateProfilePayload(req.body);
  if (validated.error) return res.status(400).json({ error: validated.error });
  res.json(await updateProfileAndAbout(validated.data));
});

app.get('/api/social', async (_req, res) => {
  res.json({ social: await getSocialLinks() });
});

app.put('/api/social', requireAdmin, async (req, res) => {
  const validated = validateSocialPayload(req.body?.social ?? req.body);
  if (validated.error) return res.status(400).json({ error: validated.error });
  res.json({ social: await updateSocialLinks(validated.data) });
});

app.get('/api/theme', async (_req, res) => {
  res.json({ theme: await getThemeSettings() });
});

app.put('/api/theme', requireAdmin, async (req, res) => {
  const validated = validateThemePayload(req.body?.theme ?? req.body);
  res.json({ theme: await updateThemeSettings(validated.data) });
});

// Reorder endpoints (must be registered before /:id routes)
app.put('/api/projects/reorder', requireAdmin, async (req, res) => {
  const orderedIds = req.body?.orderedIds;
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  res.json({ projects: await reorderProjects(orderedIds) });
});

app.put('/api/skills/reorder', requireAdmin, async (req, res) => {
  const orderedIds = req.body?.orderedIds;
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  res.json({ skills: await reorderSkills(orderedIds) });
});

app.put('/api/certifications/reorder', requireAdmin, async (req, res) => {
  const orderedIds = req.body?.orderedIds;
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return res.status(400).json({ error: 'orderedIds array is required.' });
  }
  res.json({ certifications: await reorderCertifications(orderedIds) });
});

// Generic RESTful CRUD Registrar
function registerCrudRoutes(resourcePath, singularKey, pluralKey, handlers) {
  app.get(resourcePath, async (_req, res) => {
    res.json({ [pluralKey]: await handlers.list() });
  });

  app.post(resourcePath, requireAdmin, async (req, res) => {
    const validated = handlers.validate(req.body);
    if (validated.error) return res.status(400).json({ error: validated.error });
    const created = await handlers.create(validated.data);
    res.status(201).json({ [singularKey]: created });
  });

  app.put(`${resourcePath}/:id`, requireAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ error: 'Invalid ID.' });
    const validated = handlers.validate({ ...req.body, id });
    if (validated.error) return res.status(400).json({ error: validated.error });
    const updated = await handlers.update(id, validated.data);
    if (!updated) return res.status(404).json({ error: `${singularKey} not found.` });
    res.json({ [singularKey]: updated });
  });

  app.delete(`${resourcePath}/:id`, requireAdmin, async (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ error: 'Invalid ID.' });
    const deleted = await handlers.remove(id);
    if (!deleted) return res.status(404).json({ error: `${singularKey} not found.` });
    res.json({ ok: true, id });
  });
}

registerCrudRoutes('/api/projects', 'project', 'projects', {
  list: listProjects,
  create: createProject,
  update: updateProject,
  remove: deleteProject,
  validate: validateProjectPayload,
});

registerCrudRoutes('/api/skills', 'skill', 'skills', {
  list: listSkills,
  create: createSkill,
  update: updateSkill,
  remove: deleteSkill,
  validate: validateSkillPayload,
});

registerCrudRoutes('/api/achievements', 'achievement', 'achievements', {
  list: listAchievements,
  create: createAchievement,
  update: updateAchievement,
  remove: deleteAchievement,
  validate: validateAchievementPayload,
});

registerCrudRoutes('/api/certifications', 'certification', 'certifications', {
  list: listCertifications,
  create: createCertification,
  update: updateCertification,
  remove: deleteCertification,
  validate: validateCertificationPayload,
});

registerCrudRoutes('/api/education', 'education', 'educationList', {
  list: listEducation,
  create: createEducation,
  update: updateEducation,
  remove: deleteEducation,
  validate: validateEducationPayload,
});

// Persistent Media & PDF Upload Endpoints (Vercel Blob in production, local disk in dev)
app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided.' });
    }

    if (!verifyFileMagicBytes(req.file.buffer, req.file.mimetype)) {
      return res.status(400).json({
        error: 'File content does not match the declared JPG, PNG, WEBP, or PDF format.',
      });
    }

    const safeName = sanitizeFileName(req.file.originalname);

    try {
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(`portfolio/${safeName}`, req.file.buffer, {
          access: 'public',
          contentType: req.file.mimetype,
          token: process.env.BLOB_READ_WRITE_TOKEN,
        });
        return res.status(201).json({
          url: blob.url,
          fileName: req.file.originalname,
          mimeType: req.file.mimetype,
          size: req.file.size,
          storage: 'vercel-blob',
        });
      }

      if (process.env.VERCEL === '1') {
        return res.status(503).json({
          error:
            'BLOB_READ_WRITE_TOKEN is not configured in Vercel. Enable Vercel Blob storage for persistent file uploads.',
        });
      }

      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      fs.writeFileSync(path.join(UPLOADS_DIR, safeName), req.file.buffer);
      return res.status(201).json({
        url: `/uploads/${safeName}`,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        storage: 'local-disk',
      });
    } catch (uploadErr) {
      console.error('Upload storage error:', uploadErr);
      return res.status(500).json({ error: 'Failed to store uploaded file.' });
    }
  });
});

app.delete('/api/upload', requireAdmin, async (req, res) => {
  const targetUrl = String(req.body?.url || '').trim();
  if (!targetUrl) return res.status(400).json({ error: 'Invalid upload URL.' });

  try {
    if (targetUrl.startsWith('https://') && targetUrl.includes('blob.vercel-storage.com')) {
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        await del(targetUrl, { token: process.env.BLOB_READ_WRITE_TOKEN });
      }
      return res.json({ ok: true });
    }

    if (targetUrl.startsWith('/uploads/') && !process.env.VERCEL) {
      const fileName = path.basename(targetUrl);
      const fullPath = path.join(UPLOADS_DIR, fileName);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
      return res.json({ ok: true });
    }

    return res.json({ ok: true });
  } catch (delErr) {
    console.error('Delete upload error:', delErr);
    return res.status(500).json({ error: 'Failed to remove uploaded file.' });
  }
});

// Contact form endpoint (real validation + Turso/SQLite persistence)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.post('/api/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your full name (2–100 characters).' });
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

  const saved = await createContactMessage({ name, email, subject, message });
  res.status(201).json({
    ok: true,
    id: saved.id,
    createdAt: saved.createdAt,
    message: 'Your message has been delivered and recorded.',
  });
});

app.get('/api/messages', requireAdmin, async (_req, res) => {
  const messages = await listContactMessages();
  res.json({ messages });
});

app.patch('/api/messages/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  const updated = await markContactMessageRead(id, Boolean(req.body?.isRead));
  if (!updated) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

app.delete('/api/messages/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  const deleted = await deleteContactMessage(id);
  if (!deleted) return res.status(404).json({ error: 'Message not found.' });
  res.json({ ok: true });
});

// Serve built frontend in non-Vercel production environments
if (!process.env.VERCEL && fs.existsSync(DIST_DIR)) {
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
  res.status(500).json({ error: err?.message || 'Internal server error.' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Portfolio API server running on http://localhost:${PORT}`);
  });
}

export default app;
