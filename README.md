# S Ibrahim Khaleel — Editable AI & ML Portfolio

A Midnight Luxury Technology personal portfolio and secure Admin CMS for **S Ibrahim Khaleel** (B.Tech – Computer Science and Engineering (Artificial Intelligence and Machine Learning), Kuppam Engineering College).

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Framer Motion, React Router DOM, Lucide React (`Space Grotesk` + `Inter`)
- **Backend:** Node.js 24, Express 5, Multer (`memoryStorage`)
- **Database:** `@libsql/client` supporting **Turso** (`libsql://...`) in production and local SQLite (`file:server/data/portfolio.db`) in development
- **File Storage:** **Vercel Blob** (`@vercel/blob`) in production; local `server/uploads/` in offline development
- **Security:** `scrypt` salted password hashing, `HttpOnly` + `Secure` HMAC-SHA256 session cookies, rate-limited login, parameterized libSQL queries, and strict server-side input validation

## Database Schema

Initialized automatically in [server/db.js](server/db.js):
- `personal_info` & `about_highlights`
- `skills` (Programming, Web Development, AI & ML, Tools)
- `projects` (with `category`, `published`, `sort_order`, `created_at`, `updated_at`)
- `achievements`
- `certifications`
- `education`
- `social_links`
- `website_settings`
- `contact_messages`
- `admin_users`
- `schema_migrations`

---

## Local Development

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173`
- Admin Dashboard: `http://localhost:5173/admin`
- Health Check: `http://localhost:5000/api/health`

Without `DATABASE_URL` in `.env`, the backend automatically uses local `server/data/portfolio.db`.

---

## Turso + Vercel Blob + Vercel Production Setup

### 1. Turso Database URL & Auth Token
Your Turso database URL is:
`libsql://myportfolio-ibrahim81.aws-ap-south-1.turso.io`

To obtain your authentication token:
- **Via Turso Dashboard:** Open [https://turso.tech](https://turso.tech) → select `myportfolio-ibrahim81` → **Create Token** (Read & Write) → copy the token.
- **Via Turso CLI:**
  ```bash
  turso auth login
  turso db show --url myportfolio-ibrahim81
  turso db tokens create myportfolio-ibrahim81
  ```

### 2. Migrate Existing Local Data to Turso (Optional / Safe)
Add `DATABASE_URL` and `DATABASE_AUTH_TOKEN` to your local `.env`, then run:
```bash
npm run db:migrate-turso
```
This copies your existing local `server/data/portfolio.db` records (including your admin user and edits) into Turso without overwriting local files.

### 3. Configure Vercel Blob Storage
1. Open your project in the **Vercel Dashboard** → **Storage** tab → **Create Database** → **Blob**.
2. Connect the Blob store to your project (Production, Preview, Development).
3. Vercel automatically provisions `BLOB_READ_WRITE_TOKEN`.

### 4. Configure Vercel Environment Variables
In **Vercel Dashboard → Project Settings → Environment Variables**, add:
- `DATABASE_URL` = `libsql://myportfolio-ibrahim81.aws-ap-south-1.turso.io`
- `DATABASE_AUTH_TOKEN` = `<your Turso token>`
- `BLOB_READ_WRITE_TOKEN` = `<your Vercel Blob token>`
- `SESSION_SECRET` = `<random 64-char hex string>` (e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

### 5. Test Production Database Connection & Redeploy
1. Locally test against Turso by placing the env vars in `.env` and visiting `http://localhost:5000/api/health` (`"database": "turso"`).
2. Commit and push to GitHub (`git push origin main`) to trigger automatic Vercel redeployment (using [vercel.json](vercel.json) and [api/index.js](api/index.js)).
3. Verify `https://<your-vercel-domain>/api/health` returns `{ "ok": true, "database": "turso", "blobConfigured": true }`.
Portfolio deployment update
