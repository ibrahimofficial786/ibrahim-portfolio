# Syed Ibrahim Khaleel — Editable AI & ML Portfolio

A modern, dark-first, fully editable personal portfolio website and secure Admin CMS built for **Syed Ibrahim Khaleel** (B.Tech CSE – Artificial Intelligence & Machine Learning, Kuppam Engineering College).

## Key Features

- **Editorial Developer Design**: Minimalist obsidian dark theme with customizable accent colors (`Indigo`, `Cobalt Blue`, `Violet`, `Cyan`, `Emerald`, or custom hex) and optional light mode.
- **Full Public Portfolio**:
  - Hero with animated cycling roles (`AI/ML Enthusiast`, `Python Developer`, `Problem Solver`, `Technology Innovator`), editable profile photograph, downloadable resume, and social links.
  - About Me, Technical Skills (category filtering + honest proficiency indicators), Featured Projects (`RailRoam AI`, `ACCISENSE`, `SIF Sentinel`, plus unlimited additions), Achievements Timeline, Certifications Gallery (image & PDF preview modal), Education, Experience & Activities, Contact Form, and custom 404 page.
- **Secure Admin Dashboard (`/admin`)**:
  - Separate route from the public site.
  - Zero hardcoded credentials in frontend code. Uses `scrypt`-hashed passwords + `HttpOnly` HMAC-SHA256 signed session cookies.
  - First-time `/admin` visit guides you through creating your private admin credentials (or configure `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`).
  - Upload profile photo, PDF resume, project screenshots, achievement certificates, and course certifications directly to `server/uploads/`.
  - View and manage real contact form submissions in the **Inbox Messages** tab.
  - Export/import JSON backups or reset to the default portfolio seed.
- **Persistent SQLite Database + Express Backend**:
  - Built on Node.js 24's built-in `node:sqlite` (`server/data/portfolio.db`) — zero external database installation required.
  - If deployed statically without the Express backend, the contact form honestly informs visitors that the backend is offline (never faking success), and `/admin` offers a documented **Local Browser Editing Mode** backed by `localStorage` + JSON export.

## Prerequisites

- **Node.js 22+** (built and verified on Node.js 24.18.0 with built-in `node:sqlite`).

## Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **(Optional) Configure environment variables**:
   Copy `.env.example` to `.env` if you want to pre-set `PORT`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, or `SESSION_SECRET`.
   If omitted, the server starts on port `5000` and lets you create your admin account securely on your first visit to `/admin`.

3. **Start both the Express API and Vite dev server**:
   ```bash
   npm run dev
   ```
   - Public Portfolio: `http://localhost:5173`
   - Admin Console: `http://localhost:5173/admin`
   - Backend API: `http://localhost:5000/api/health`

4. **Production Build & Single-Server Start**:
   ```bash
   npm run build
   npm start
   ```
   In production mode, Express serves both the API (`/api/*`, `/uploads/*`) and the built React app (`dist/`) on `http://localhost:5000`.
