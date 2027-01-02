# S Ibrahim Khaleel — Editorial AI & ML Portfolio

A light editorial studio personal portfolio and full-stack Admin CMS built for **S Ibrahim Khaleel** (B.Tech Computer Science and Engineering – Artificial Intelligence and Machine Learning, Kuppam Engineering College, India).

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Framer Motion, React Router DOM, Lucide React (`Space Grotesk`, `Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`)
- **Backend:** Node.js 24, Express 5, Multer (`memoryStorage`) + file magic-byte validation (`JPG`, `JPEG`, `PNG`, `WEBP`, `PDF`)
- **Database:** `@libsql/client` supporting **Turso** (`libsql://...`) in production and local SQLite (`server/data/portfolio.db`) in development
- **File Storage:** **Vercel Blob** (`@vercel/blob`) in production; local `server/uploads/` in offline development
- **Security:** `scrypt` salted password hashing, `HttpOnly` + `Secure` HMAC-SHA256 session cookies, rate-limited login, parameterized queries, and server-side validation

## Database Tables

Managed in [server/db.js](server/db.js) with automatic schema migrations (`schema_migrations`):
- `personal_info` & `about_highlights`
- `skills` (with category, proficiency description, description, and `sort_order`)
- `projects` (with `category`, `published`, `featured`, `sort_order`)
- `achievements` (with optional photo, certificate attachment, and supporting link)
- `certifications` (with photo/PDF file URL, file type, filename, `credential_id`, `credential_url`, `published`, `sort_order`)
- `education`
- `social_links` (email, GitHub, LinkedIn, website, X, and custom ordered `custom_links`)
- `website_settings` (theme mode, accent preset, custom hex, animated background, and SEO title/description/keywords)
- `contact_messages` & `admin_users`

---

## Local Development

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173`
- Admin Dashboard: `http://localhost:5173/admin`
- Health Check: `http://localhost:5000/api/health`

Without `TURSO_DATABASE_URL` (or `DATABASE_URL`) in `.env`, the backend automatically uses local `server/data/portfolio.db`.

---

## Required Environment Variables (inspected from `server/db.js`, `server/index.js`, `server/auth.js`)

| Variable | Purpose | Notes |
|---|---|---|
| `TURSO_DATABASE_URL` (or `DATABASE_URL`) | Hosted Turso libSQL URL | `server/db.js` checks `TURSO_DATABASE_URL \|\| DATABASE_URL`. Required when `VERCEL=1`. |
| `TURSO_AUTH_TOKEN` (or `DATABASE_AUTH_TOKEN`) | Turso Read/Write auth token | `server/db.js` checks `TURSO_AUTH_TOKEN \|\| DATABASE_AUTH_TOKEN`. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob storage token | Used server-side only in `server/index.js` for persistent photo & PDF uploads. |
| `SESSION_SECRET` | HMAC-SHA256 cookie signing secret | Minimum 32 chars (64-char hex recommended). Required in Vercel for persistent sessions. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Optional initial admin bootstrap | If omitted, `/admin` guides you through first-time secure account setup. |
| `PORT` | Local API port | Defaults to `5000`. |

---

## Deployment on Vercel

1. **Database (Turso):** Ensure `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (or `DATABASE_URL` / `DATABASE_AUTH_TOKEN`) are configured in Vercel Project Settings. To copy existing local data into Turso safely:
   ```bash
   npm run db:migrate-turso
   ```
2. **Storage (Vercel Blob):** Create and connect a Blob store in Vercel Storage to provision `BLOB_READ_WRITE_TOKEN`.
3. **Deploy:** Commit and push to GitHub once approved; Vercel builds with `npm run build` (`dist/`) and routes `/api/*` through [api/index.js](api/index.js) and [vercel.json](vercel.json).
4. **Verify:** Check `https://<your-domain>/api/health` returns `{ "ok": true, "database": "turso", "blobConfigured": true }`.
