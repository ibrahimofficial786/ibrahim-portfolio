import fs from 'node:fs';
import path from 'node:path';
import { createClient as createTursoWebClient } from '@libsql/client/web';
import { DEFAULT_PORTFOLIO } from '../shared/defaultPortfolio.js';
import { hashPassword } from './auth.js';

async function createLocalSqliteAdapter(dbPath) {
  const { DatabaseSync } = await import('node:sqlite');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const rawDb = new DatabaseSync(dbPath);
  rawDb.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const execOne = (item) => {
    const sql = typeof item === 'string' ? item : item.sql;
    const args = typeof item === 'string' ? [] : item.args || [];
    const trimmed = sql.trim();
    const isQuery = /^(SELECT|PRAGMA|WITH)\b/i.test(trimmed) && !/^PRAGMA\s+\w+\s*=/i.test(trimmed);
    const stmt = rawDb.prepare(sql);
    if (isQuery) {
      const rows = stmt.all(...args);
      return { rows, rowsAffected: 0, lastInsertRowid: 0n };
    }
    const info = stmt.run(...args);
    return {
      rows: [],
      rowsAffected: Number(info.changes || 0),
      lastInsertRowid: info.lastInsertRowid ?? 0n,
    };
  };

  return {
    async execute(item) {
      return execOne(item);
    },
    async executeMultiple(sqlText) {
      rawDb.exec(sqlText);
    },
    async batch(statements) {
      rawDb.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map((st) => execOne(st));
        rawDb.exec('COMMIT');
        return results;
      } catch (err) {
        rawDb.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

function getDatabaseConfig() {
  const remoteUrl = (process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || '').trim();
  const authToken = (
    process.env.TURSO_AUTH_TOKEN ||
    process.env.DATABASE_AUTH_TOKEN ||
    ''
  ).trim();

  if (remoteUrl) {
    return {
      url: remoteUrl,
      authToken: authToken || undefined,
      mode: 'turso',
    };
  }

  if (process.env.VERCEL === '1') {
    throw new Error(
      'TURSO_DATABASE_URL is not configured on Vercel. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.'
    );
  }

  const dataDir = path.resolve(process.cwd(), 'server', 'data');
  const dbPath = process.env.PORTFOLIO_DB_PATH
    ? path.resolve(process.env.PORTFOLIO_DB_PATH)
    : path.join(dataDir, 'portfolio.db');

  return {
    dbPath,
    mode: 'local-sqlite',
  };
}

let clientInstance = null;
let clientPromise = null;
let dbMode = 'local-sqlite';
let initPromise = null;

export function getDbMode() {
  return dbMode;
}

export async function getClient() {
  if (clientInstance) return clientInstance;
  if (!clientPromise) {
    clientPromise = (async () => {
      const cfg = getDatabaseConfig();
      dbMode = cfg.mode;
      if (cfg.mode === 'turso') {
        clientInstance = createTursoWebClient({
          url: cfg.url,
          ...(cfg.authToken ? { authToken: cfg.authToken } : {}),
        });
      } else {
        clientInstance = await createLocalSqliteAdapter(cfg.dbPath);
      }
      return clientInstance;
    })();
  }
  return clientPromise;
}

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function addColumnIfMissing(client, table, column, definition) {
  const info = await client.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((r) => String(r.name) === column);
  if (!exists) {
    await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function ensureDatabaseReady() {
  if (!initPromise) {
    initPromise = (async () => {
      const client = await getClient();

      await client.executeMultiple(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version TEXT PRIMARY KEY,
          applied_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS personal_info (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          name TEXT NOT NULL,
          headline TEXT NOT NULL,
          intro TEXT NOT NULL,
          cycling_roles TEXT NOT NULL DEFAULT '[]',
          location TEXT NOT NULL DEFAULT '',
          availability TEXT NOT NULL DEFAULT '',
          photo_url TEXT NOT NULL DEFAULT '',
          about_heading TEXT NOT NULL DEFAULT '',
          about_paragraphs TEXT NOT NULL DEFAULT '[]',
          created_at TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS about_highlights (
          id TEXT PRIMARY KEY,
          personal_id INTEGER NOT NULL DEFAULT 1 REFERENCES personal_info(id) ON DELETE CASCADE,
          label TEXT NOT NULL,
          value TEXT NOT NULL,
          detail TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS skills (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'Programming',
          proficiency INTEGER NOT NULL DEFAULT 70,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS projects (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'AI & ML',
          description TEXT NOT NULL,
          technologies TEXT NOT NULL DEFAULT '[]',
          achievement TEXT NOT NULL DEFAULT '',
          github_url TEXT NOT NULL DEFAULT '',
          demo_url TEXT NOT NULL DEFAULT '',
          image_url TEXT NOT NULL DEFAULT '',
          published INTEGER NOT NULL DEFAULT 1,
          featured INTEGER NOT NULL DEFAULT 1,
          year TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS achievements (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          organization TEXT NOT NULL DEFAULT '',
          date TEXT NOT NULL DEFAULT '',
          description TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT '',
          certificate_url TEXT NOT NULL DEFAULT '',
          certificate_type TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS certifications (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          issuer TEXT NOT NULL DEFAULT '',
          date TEXT NOT NULL DEFAULT '',
          credential_url TEXT NOT NULL DEFAULT '',
          file_url TEXT NOT NULL DEFAULT '',
          file_type TEXT NOT NULL DEFAULT '',
          file_name TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS education (
          id TEXT PRIMARY KEY,
          institution TEXT NOT NULL,
          degree TEXT NOT NULL,
          field TEXT NOT NULL DEFAULT '',
          period TEXT NOT NULL DEFAULT '',
          cgpa TEXT NOT NULL DEFAULT '',
          location TEXT NOT NULL DEFAULT '',
          details TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS social_links (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          email TEXT NOT NULL DEFAULT '',
          github TEXT NOT NULL DEFAULT '',
          linkedin TEXT NOT NULL DEFAULT '',
          website TEXT NOT NULL DEFAULT '',
          x TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS website_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          mode TEXT NOT NULL DEFAULT 'dark',
          accent_preset TEXT NOT NULL DEFAULT 'royal',
          custom_accent TEXT NOT NULL DEFAULT '#2563EB',
          use_custom_accent INTEGER NOT NULL DEFAULT 0,
          enable_animated_bg INTEGER NOT NULL DEFAULT 1,
          glass_intensity TEXT NOT NULL DEFAULT 'subtle',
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

      // Forward-compatible column migrations on existing local SQLite DBs
      await addColumnIfMissing(client, 'personal_info', 'created_at', "TEXT NOT NULL DEFAULT ''");
      await addColumnIfMissing(client, 'about_highlights', 'personal_id', 'INTEGER NOT NULL DEFAULT 1');
      await addColumnIfMissing(client, 'skills', 'created_at', "TEXT NOT NULL DEFAULT ''");
      await addColumnIfMissing(client, 'skills', 'updated_at', "TEXT NOT NULL DEFAULT ''");
      await addColumnIfMissing(client, 'projects', 'category', "TEXT NOT NULL DEFAULT 'AI & ML'");
      await addColumnIfMissing(client, 'projects', 'published', 'INTEGER NOT NULL DEFAULT 1');

      // Migrate legacy theme_settings -> website_settings if present
      const legacyThemeTable = await client.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='theme_settings'"
      );
      const wsExisting = await client.execute('SELECT id FROM website_settings WHERE id = 1');
      if (legacyThemeTable.rows.length > 0 && wsExisting.rows.length === 0) {
        const oldRow = await client.execute('SELECT * FROM theme_settings WHERE id = 1');
        if (oldRow.rows.length > 0) {
          const r = oldRow.rows[0];
          await client.execute({
            sql: `INSERT INTO website_settings (
              id, mode, accent_preset, custom_accent, use_custom_accent, enable_animated_bg, glass_intensity, updated_at
            ) VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
              r.mode || 'dark',
              r.accent_preset === 'indigo' ? 'royal' : r.accent_preset || 'royal',
              r.custom_accent || '#2563EB',
              Number(r.use_custom_accent || 0),
              Number(r.enable_animated_bg ?? 1),
              r.glass_intensity || 'subtle',
              r.updated_at || new Date().toISOString(),
            ],
          });
        }
      }

      // Seed initial portfolio if personal_info is empty
      const existingPersonal = await client.execute('SELECT id FROM personal_info WHERE id = 1');
      if (existingPersonal.rows.length === 0) {
        await writeFullPortfolioToTables(structuredClone(DEFAULT_PORTFOLIO));
      }

      // Ensure migration version recorded
      await client.execute({
        sql: 'INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        args: ['002_turso_midnight_luxury', new Date().toISOString()],
      });

      // Optional env admin bootstrap
      const envUser = process.env.ADMIN_USERNAME?.trim();
      const envPass = process.env.ADMIN_PASSWORD;
      if (envUser && envPass && envPass.length >= 6) {
        const existingAdmin = await client.execute({
          sql: 'SELECT id FROM admin_users WHERE username = ?',
          args: [envUser],
        });
        if (existingAdmin.rows.length === 0) {
          await client.execute({
            sql: 'INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)',
            args: [envUser, hashPassword(envPass), new Date().toISOString()],
          });
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function writeFullPortfolioToTables(portfolioData) {
  const client = await getClient();
  const now = new Date().toISOString();
  const profile = portfolioData.profile || DEFAULT_PORTFOLIO.profile;
  const about = portfolioData.about || DEFAULT_PORTFOLIO.about;
  const social = portfolioData.social || DEFAULT_PORTFOLIO.social;
  const theme = portfolioData.theme || DEFAULT_PORTFOLIO.theme;

  const statements = [
    {
      sql: `INSERT INTO personal_info (
        id, name, headline, intro, cycling_roles, location, availability,
        photo_url, about_heading, about_paragraphs, created_at, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        headline = excluded.headline,
        intro = excluded.intro,
        cycling_roles = excluded.cycling_roles,
        location = excluded.location,
        availability = excluded.availability,
        photo_url = excluded.photo_url,
        about_heading = excluded.about_heading,
        about_paragraphs = excluded.about_paragraphs,
        updated_at = excluded.updated_at`,
      args: [
        profile.name || 'S Ibrahim Khaleel',
        profile.headline || '',
        profile.intro || '',
        JSON.stringify(profile.cyclingRoles || []),
        profile.location || '',
        profile.availability || '',
        profile.photoUrl || '',
        about.heading || '',
        JSON.stringify(about.paragraphs || []),
        now,
        now,
      ],
    },
    { sql: 'DELETE FROM about_highlights', args: [] },
    ...(about.highlights || []).map((h, idx) => ({
      sql: 'INSERT INTO about_highlights (id, personal_id, label, value, detail, sort_order) VALUES (?, 1, ?, ?, ?, ?)',
      args: [h.id || `hl-${idx + 1}`, h.label || '', h.value || '', h.detail || '', idx],
    })),
    { sql: 'DELETE FROM skills', args: [] },
    ...(portfolioData.skills || []).map((s, idx) => ({
      sql: 'INSERT INTO skills (id, name, category, proficiency, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [
        s.id || `sk-${idx + 1}`,
        s.name || '',
        s.category || 'Programming',
        Math.max(0, Math.min(100, Number(s.proficiency) || 0)),
        idx,
        now,
        now,
      ],
    })),
    { sql: 'DELETE FROM projects', args: [] },
    ...(portfolioData.projects || []).map((p, idx) => ({
      sql: `INSERT INTO projects (
        id, title, subtitle, category, description, technologies, achievement,
        github_url, demo_url, image_url, published, featured, year, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.id || `proj-${idx + 1}`,
        p.title || '',
        p.subtitle || '',
        p.category || 'AI & ML',
        p.description || '',
        JSON.stringify(p.technologies || []),
        p.achievement || '',
        p.githubUrl || '',
        p.demoUrl || '',
        p.imageUrl || '',
        p.published === false ? 0 : 1,
        p.featured === false ? 0 : 1,
        p.year || '',
        idx,
        now,
        now,
      ],
    })),
    { sql: 'DELETE FROM achievements', args: [] },
    ...(portfolioData.achievements || []).map((a, idx) => ({
      sql: `INSERT INTO achievements (
        id, title, organization, date, description, category,
        certificate_url, certificate_type, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        a.id || `ach-${idx + 1}`,
        a.title || '',
        a.organization || '',
        a.date || '',
        a.description || '',
        a.category || '',
        a.certificateUrl || '',
        a.certificateType || '',
        idx,
        now,
        now,
      ],
    })),
    { sql: 'DELETE FROM certifications', args: [] },
    ...(portfolioData.certifications || []).map((c, idx) => ({
      sql: `INSERT INTO certifications (
        id, title, issuer, date, credential_url, file_url, file_type, file_name,
        sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        c.id || `cert-${idx + 1}`,
        c.title || '',
        c.issuer || '',
        c.date || '',
        c.credentialUrl || '',
        c.fileUrl || '',
        c.fileType || '',
        c.fileName || '',
        idx,
        now,
        now,
      ],
    })),
    { sql: 'DELETE FROM education', args: [] },
    ...(portfolioData.education || []).map((e, idx) => ({
      sql: `INSERT INTO education (
        id, institution, degree, field, period, cgpa, location, details,
        sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        e.id || `edu-${idx + 1}`,
        e.institution || '',
        e.degree || '',
        e.field || '',
        e.period || '',
        e.cgpa || '',
        e.location || '',
        e.details || '',
        idx,
        now,
        now,
      ],
    })),
    {
      sql: `INSERT INTO social_links (id, email, github, linkedin, website, x, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         email = excluded.email,
         github = excluded.github,
         linkedin = excluded.linkedin,
         website = excluded.website,
         x = excluded.x,
         updated_at = excluded.updated_at`,
      args: [
        social.email || '',
        social.github || '',
        social.linkedin || '',
        social.website || '',
        social.x || '',
        now,
      ],
    },
    {
      sql: `INSERT INTO website_settings (
        id, mode, accent_preset, custom_accent, use_custom_accent, enable_animated_bg, glass_intensity, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        mode = excluded.mode,
        accent_preset = excluded.accent_preset,
        custom_accent = excluded.custom_accent,
        use_custom_accent = excluded.use_custom_accent,
        enable_animated_bg = excluded.enable_animated_bg,
        glass_intensity = excluded.glass_intensity,
        updated_at = excluded.updated_at`,
      args: [
        theme.mode || 'dark',
        theme.accentPreset || 'royal',
        theme.customAccent || '#2563EB',
        theme.useCustomAccent ? 1 : 0,
        theme.enableAnimatedBg === false ? 0 : 1,
        theme.glassIntensity || 'subtle',
        now,
      ],
    },
  ];

  await client.batch(statements, 'write');
  return now;
}

// Row mappers
function mapProjectRow(r) {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle || '',
    category: r.category || 'AI & ML',
    description: r.description,
    technologies: safeJsonParse(r.technologies, []),
    achievement: r.achievement || '',
    githubUrl: r.github_url || '',
    demoUrl: r.demo_url || '',
    imageUrl: r.image_url || '',
    published: r.published === undefined ? true : Boolean(r.published),
    featured: Boolean(r.featured),
    year: r.year || '',
  };
}

function mapSkillRow(r) {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    proficiency: Number(r.proficiency),
  };
}

function mapAchievementRow(r) {
  return {
    id: r.id,
    title: r.title,
    organization: r.organization || '',
    date: r.date || '',
    description: r.description || '',
    category: r.category || '',
    certificateUrl: r.certificate_url || '',
    certificateType: r.certificate_type || '',
  };
}

function mapCertificationRow(r) {
  return {
    id: r.id,
    title: r.title,
    issuer: r.issuer || '',
    date: r.date || '',
    credentialUrl: r.credential_url || '',
    fileUrl: r.file_url || '',
    fileType: r.file_type || '',
    fileName: r.file_name || '',
  };
}

function mapEducationRow(r) {
  return {
    id: r.id,
    institution: r.institution,
    degree: r.degree,
    field: r.field || '',
    period: r.period || '',
    cgpa: r.cgpa || '',
    location: r.location || '',
    details: r.details || '',
  };
}

export async function getPortfolio() {
  await ensureDatabaseReady();
  const client = await getClient();

  const [pRes, hlRes, skillRes, projRes, achRes, certRes, eduRes, socRes, wsRes] = await Promise.all([
    client.execute('SELECT * FROM personal_info WHERE id = 1'),
    client.execute('SELECT * FROM about_highlights ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM skills ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM projects ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM achievements ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM certifications ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM education ORDER BY sort_order ASC'),
    client.execute('SELECT * FROM social_links WHERE id = 1'),
    client.execute('SELECT * FROM website_settings WHERE id = 1'),
  ]);

  const pRow = pRes.rows[0];
  const socRow = socRes.rows[0];
  const wsRow = wsRes.rows[0];

  const data = {
    profile: pRow
      ? {
          name: pRow.name,
          headline: pRow.headline,
          intro: pRow.intro,
          cyclingRoles: safeJsonParse(pRow.cycling_roles, []),
          location: pRow.location || '',
          availability: pRow.availability || '',
          photoUrl: pRow.photo_url || '',
        }
      : structuredClone(DEFAULT_PORTFOLIO.profile),
    about: {
      heading: pRow?.about_heading || DEFAULT_PORTFOLIO.about.heading,
      paragraphs: pRow ? safeJsonParse(pRow.about_paragraphs, []) : DEFAULT_PORTFOLIO.about.paragraphs,
      highlights: hlRes.rows.map((h) => ({
        id: h.id,
        label: h.label,
        value: h.value,
        detail: h.detail || '',
      })),
    },
    skills: skillRes.rows.map(mapSkillRow),
    projects: projRes.rows.map(mapProjectRow),
    achievements: achRes.rows.map(mapAchievementRow),
    certifications: certRes.rows.map(mapCertificationRow),
    education: eduRes.rows.map(mapEducationRow),
    social: socRow
      ? {
          email: socRow.email || '',
          github: socRow.github || '',
          linkedin: socRow.linkedin || '',
          website: socRow.website || '',
          x: socRow.x || '',
        }
      : structuredClone(DEFAULT_PORTFOLIO.social),
    theme: wsRow
      ? {
          mode: wsRow.mode,
          accentPreset: wsRow.accent_preset,
          customAccent: wsRow.custom_accent,
          useCustomAccent: Boolean(wsRow.use_custom_accent),
          enableAnimatedBg: Boolean(wsRow.enable_animated_bg),
          glassIntensity: wsRow.glass_intensity,
        }
      : structuredClone(DEFAULT_PORTFOLIO.theme),
  };

  return {
    data,
    updatedAt: pRow?.updated_at || new Date().toISOString(),
  };
}

export async function savePortfolio(portfolioData) {
  await ensureDatabaseReady();
  const updatedAt = await writeFullPortfolioToTables(portfolioData);
  const { data } = await getPortfolio();
  return { data, updatedAt };
}

export async function resetPortfolio() {
  return savePortfolio(structuredClone(DEFAULT_PORTFOLIO));
}

export async function getProfileAndAbout() {
  const { data, updatedAt } = await getPortfolio();
  return { profile: data.profile, about: data.about, updatedAt };
}

export async function updateProfileAndAbout({ profile, about }) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();

  const statements = [
    {
      sql: `UPDATE personal_info SET
        name = ?, headline = ?, intro = ?, cycling_roles = ?, location = ?,
        availability = ?, photo_url = ?, about_heading = ?, about_paragraphs = ?, updated_at = ?
       WHERE id = 1`,
      args: [
        profile.name,
        profile.headline,
        profile.intro,
        JSON.stringify(profile.cyclingRoles || []),
        profile.location || '',
        profile.availability || '',
        profile.photoUrl || '',
        about.heading || '',
        JSON.stringify(about.paragraphs || []),
        now,
      ],
    },
  ];

  if (Array.isArray(about.highlights)) {
    statements.push({ sql: 'DELETE FROM about_highlights', args: [] });
    about.highlights.forEach((h, idx) => {
      statements.push({
        sql: 'INSERT INTO about_highlights (id, personal_id, label, value, detail, sort_order) VALUES (?, 1, ?, ?, ?, ?)',
        args: [h.id, h.label, h.value, h.detail, idx],
      });
    });
  }

  await client.batch(statements, 'write');
  return getProfileAndAbout();
}

export async function getSocialLinks() {
  return (await getPortfolio()).data.social;
}

export async function updateSocialLinks(social) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  await client.execute({
    sql: 'UPDATE social_links SET email = ?, github = ?, linkedin = ?, website = ?, x = ?, updated_at = ? WHERE id = 1',
    args: [social.email, social.github, social.linkedin, social.website, social.x, now],
  });
  return getSocialLinks();
}

export async function getThemeSettings() {
  return (await getPortfolio()).data.theme;
}

export async function updateThemeSettings(theme) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  await client.execute({
    sql: `UPDATE website_settings SET
      mode = ?, accent_preset = ?, custom_accent = ?, use_custom_accent = ?,
      enable_animated_bg = ?, glass_intensity = ?, updated_at = ?
     WHERE id = 1`,
    args: [
      theme.mode,
      theme.accentPreset,
      theme.customAccent,
      theme.useCustomAccent ? 1 : 0,
      theme.enableAnimatedBg ? 1 : 0,
      theme.glassIntensity,
      now,
    ],
  });
  return getThemeSettings();
}

// Skills CRUD
export async function listSkills() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT * FROM skills ORDER BY sort_order ASC');
  return res.rows.map(mapSkillRow);
}

export async function createSkill(skill) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const maxRes = await client.execute('SELECT COALESCE(MAX(sort_order), -1) as m FROM skills');
  const maxOrder = Number(maxRes.rows[0]?.m ?? -1);
  await client.execute({
    sql: 'INSERT INTO skills (id, name, category, proficiency, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [skill.id, skill.name, skill.category, skill.proficiency, maxOrder + 1, now, now],
  });
  const rowRes = await client.execute({ sql: 'SELECT * FROM skills WHERE id = ?', args: [skill.id] });
  return mapSkillRow(rowRes.rows[0]);
}

export async function updateSkill(id, skill) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const res = await client.execute({
    sql: 'UPDATE skills SET name = ?, category = ?, proficiency = ?, updated_at = ? WHERE id = ?',
    args: [skill.name, skill.category, skill.proficiency, now, id],
  });
  if (res.rowsAffected === 0) return null;
  const rowRes = await client.execute({ sql: 'SELECT * FROM skills WHERE id = ?', args: [id] });
  return mapSkillRow(rowRes.rows[0]);
}

export async function deleteSkill(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({ sql: 'DELETE FROM skills WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

// Projects CRUD & Reorder
export async function listProjects() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT * FROM projects ORDER BY sort_order ASC');
  return res.rows.map(mapProjectRow);
}

export async function createProject(proj) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const minRes = await client.execute('SELECT COALESCE(MIN(sort_order), 1) as m FROM projects');
  const minOrder = Number(minRes.rows[0]?.m ?? 1);
  await client.execute({
    sql: `INSERT INTO projects (
      id, title, subtitle, category, description, technologies, achievement,
      github_url, demo_url, image_url, published, featured, year, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      proj.id,
      proj.title,
      proj.subtitle,
      proj.category,
      proj.description,
      JSON.stringify(proj.technologies || []),
      proj.achievement,
      proj.githubUrl,
      proj.demoUrl,
      proj.imageUrl,
      proj.published ? 1 : 0,
      proj.featured ? 1 : 0,
      proj.year,
      minOrder - 1,
      now,
      now,
    ],
  });
  const rowRes = await client.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [proj.id] });
  return mapProjectRow(rowRes.rows[0]);
}

export async function updateProject(id, proj) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const res = await client.execute({
    sql: `UPDATE projects SET
      title = ?, subtitle = ?, category = ?, description = ?, technologies = ?, achievement = ?,
      github_url = ?, demo_url = ?, image_url = ?, published = ?, featured = ?, year = ?, updated_at = ?
     WHERE id = ?`,
    args: [
      proj.title,
      proj.subtitle,
      proj.category,
      proj.description,
      JSON.stringify(proj.technologies || []),
      proj.achievement,
      proj.githubUrl,
      proj.demoUrl,
      proj.imageUrl,
      proj.published ? 1 : 0,
      proj.featured ? 1 : 0,
      proj.year,
      now,
      id,
    ],
  });
  if (res.rowsAffected === 0) return null;
  const rowRes = await client.execute({ sql: 'SELECT * FROM projects WHERE id = ?', args: [id] });
  return mapProjectRow(rowRes.rows[0]);
}

export async function deleteProject(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({ sql: 'DELETE FROM projects WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

export async function reorderProjects(orderedIds) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const stmts = orderedIds.map((id, idx) => ({
    sql: 'UPDATE projects SET sort_order = ?, updated_at = ? WHERE id = ?',
    args: [idx, now, String(id)],
  }));
  if (stmts.length > 0) {
    await client.batch(stmts, 'write');
  }
  return listProjects();
}

// Achievements CRUD
export async function listAchievements() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT * FROM achievements ORDER BY sort_order ASC');
  return res.rows.map(mapAchievementRow);
}

export async function createAchievement(ach) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const minRes = await client.execute('SELECT COALESCE(MIN(sort_order), 1) as m FROM achievements');
  const minOrder = Number(minRes.rows[0]?.m ?? 1);
  await client.execute({
    sql: `INSERT INTO achievements (
      id, title, organization, date, description, category,
      certificate_url, certificate_type, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      ach.id,
      ach.title,
      ach.organization,
      ach.date,
      ach.description,
      ach.category,
      ach.certificateUrl,
      ach.certificateType,
      minOrder - 1,
      now,
      now,
    ],
  });
  const rowRes = await client.execute({ sql: 'SELECT * FROM achievements WHERE id = ?', args: [ach.id] });
  return mapAchievementRow(rowRes.rows[0]);
}

export async function updateAchievement(id, ach) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const res = await client.execute({
    sql: `UPDATE achievements SET
      title = ?, organization = ?, date = ?, description = ?, category = ?,
      certificate_url = ?, certificate_type = ?, updated_at = ?
     WHERE id = ?`,
    args: [
      ach.title,
      ach.organization,
      ach.date,
      ach.description,
      ach.category,
      ach.certificateUrl,
      ach.certificateType,
      now,
      id,
    ],
  });
  if (res.rowsAffected === 0) return null;
  const rowRes = await client.execute({ sql: 'SELECT * FROM achievements WHERE id = ?', args: [id] });
  return mapAchievementRow(rowRes.rows[0]);
}

export async function deleteAchievement(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({ sql: 'DELETE FROM achievements WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

// Certifications CRUD
export async function listCertifications() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT * FROM certifications ORDER BY sort_order ASC');
  return res.rows.map(mapCertificationRow);
}

export async function createCertification(cert) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const minRes = await client.execute('SELECT COALESCE(MIN(sort_order), 1) as m FROM certifications');
  const minOrder = Number(minRes.rows[0]?.m ?? 1);
  await client.execute({
    sql: `INSERT INTO certifications (
      id, title, issuer, date, credential_url, file_url, file_type, file_name,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      cert.id,
      cert.title,
      cert.issuer,
      cert.date,
      cert.credentialUrl,
      cert.fileUrl,
      cert.fileType,
      cert.fileName,
      minOrder - 1,
      now,
      now,
    ],
  });
  const rowRes = await client.execute({ sql: 'SELECT * FROM certifications WHERE id = ?', args: [cert.id] });
  return mapCertificationRow(rowRes.rows[0]);
}

export async function updateCertification(id, cert) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const res = await client.execute({
    sql: `UPDATE certifications SET
      title = ?, issuer = ?, date = ?, credential_url = ?,
      file_url = ?, file_type = ?, file_name = ?, updated_at = ?
     WHERE id = ?`,
    args: [
      cert.title,
      cert.issuer,
      cert.date,
      cert.credentialUrl,
      cert.fileUrl,
      cert.fileType,
      cert.fileName,
      now,
      id,
    ],
  });
  if (res.rowsAffected === 0) return null;
  const rowRes = await client.execute({ sql: 'SELECT * FROM certifications WHERE id = ?', args: [id] });
  return mapCertificationRow(rowRes.rows[0]);
}

export async function deleteCertification(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({ sql: 'DELETE FROM certifications WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

// Education CRUD
export async function listEducation() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT * FROM education ORDER BY sort_order ASC');
  return res.rows.map(mapEducationRow);
}

export async function createEducation(edu) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const maxRes = await client.execute('SELECT COALESCE(MAX(sort_order), -1) as m FROM education');
  const maxOrder = Number(maxRes.rows[0]?.m ?? -1);
  await client.execute({
    sql: `INSERT INTO education (
      id, institution, degree, field, period, cgpa, location, details,
      sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      edu.id,
      edu.institution,
      edu.degree,
      edu.field,
      edu.period,
      edu.cgpa,
      edu.location,
      edu.details,
      maxOrder + 1,
      now,
      now,
    ],
  });
  const rowRes = await client.execute({ sql: 'SELECT * FROM education WHERE id = ?', args: [edu.id] });
  return mapEducationRow(rowRes.rows[0]);
}

export async function updateEducation(id, edu) {
  await ensureDatabaseReady();
  const client = await getClient();
  const now = new Date().toISOString();
  const res = await client.execute({
    sql: `UPDATE education SET
      institution = ?, degree = ?, field = ?, period = ?, cgpa = ?,
      location = ?, details = ?, updated_at = ?
     WHERE id = ?`,
    args: [
      edu.institution,
      edu.degree,
      edu.field,
      edu.period,
      edu.cgpa,
      edu.location,
      edu.details,
      now,
      id,
    ],
  });
  if (res.rowsAffected === 0) return null;
  const rowRes = await client.execute({ sql: 'SELECT * FROM education WHERE id = ?', args: [id] });
  return mapEducationRow(rowRes.rows[0]);
}

export async function deleteEducation(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({ sql: 'DELETE FROM education WHERE id = ?', args: [id] });
  return res.rowsAffected > 0;
}

// Admin users & contact messages
export async function getAdminCount() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute('SELECT COUNT(*) as count FROM admin_users');
  return Number(res.rows[0]?.count ?? 0);
}

export async function findAdminByUsername(username) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({
    sql: 'SELECT id, username, password_hash, created_at FROM admin_users WHERE username = ?',
    args: [username],
  });
  return res.rows[0] || null;
}

export async function createAdminUser(username, password) {
  await ensureDatabaseReady();
  const now = new Date().toISOString();
  const hash = hashPassword(password);
  await (await getClient()).execute({
    sql: 'INSERT INTO admin_users (username, password_hash, created_at) VALUES (?, ?, ?)',
    args: [username, hash, now],
  });
  return { username, createdAt: now };
}

export async function updateAdminPassword(username, newPassword) {
  await ensureDatabaseReady();
  const hash = hashPassword(newPassword);
  const res = await (await getClient()).execute({
    sql: 'UPDATE admin_users SET password_hash = ? WHERE username = ?',
    args: [hash, username],
  });
  return res.rowsAffected > 0;
}

export async function createContactMessage({ name, email, subject, message }) {
  await ensureDatabaseReady();
  const now = new Date().toISOString();
  const res = await (await getClient()).execute({
    sql: 'INSERT INTO contact_messages (name, email, subject, message, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)',
    args: [name, email, subject, message, now],
  });
  return {
    id: Number(res.lastInsertRowid),
    name,
    email,
    subject,
    message,
    isRead: false,
    createdAt: now,
  };
}

export async function listContactMessages() {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute(
    'SELECT id, name, email, subject, message, is_read, created_at FROM contact_messages ORDER BY id DESC'
  );
  return res.rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  }));
}

export async function markContactMessageRead(id, isRead) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({
    sql: 'UPDATE contact_messages SET is_read = ? WHERE id = ?',
    args: [isRead ? 1 : 0, id],
  });
  return res.rowsAffected > 0;
}

export async function deleteContactMessage(id) {
  await ensureDatabaseReady();
  const res = await (await getClient()).execute({
    sql: 'DELETE FROM contact_messages WHERE id = ?',
    args: [id],
  });
  return res.rowsAffected > 0;
}
