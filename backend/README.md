# Abroadly Spring Boot Backend — Personal Single-Owner ($0 Free Hosting)

Hardened **single-owner** Spring Boot 3.4 (Java 21) REST API with **owner Email + BCrypt Password Sign-In** (no Google Cloud Console setup needed!), simple PostgreSQL schema (Flyway migrations), rate limiting, and safe file upload/download.

## Security Protections Included
- **No Plain-Text Passwords in Code or Git:** Your email and **one-way BCrypt password hash** (`OWNER_PASSWORD_HASH`) live strictly in **`.env` (listed in `.gitignore`)** locally, or in **Render/Koyeb Environment Variables** in production. Even if someone views the hash, it cannot be decoded back to your password.
- **Constant-Time Verification & Rate Limiting:** Email comparison uses constant-time byte matching, password verification always runs BCrypt (cost 12) to prevent timing leaks, wrong credentials return the same generic error (`Invalid email or password.`), and `/api/v1/auth/**` is limited to **10 requests/min per IP**.
- **Short-lived Stateless Sessions:** Backend issues signed `HS256` JWTs (requiring a 32+ byte random `JWT_SECRET`) bound to `OWNER_EMAIL`. The Next.js frontend keeps the token in **React memory only** (never in `localStorage` or `sessionStorage`).
- **Simple Single-Owner Database:** Clean tables with singleton `owner_profile` row (`CHECK (id = 1)`).
- **Parameterized Queries & Schema Validation:** 100% Spring Data JPA + Flyway SQL migrations (`ddl-auto: validate`).
- **Hardened File Uploads:** Extension allowlist, **magic-byte file signature checks**, 15 MB cap, UUID storage keys (`uploads/<uuid>.<ext>`), sanitized download filenames, `Content-Disposition: attachment`, and `X-Content-Type-Options: nosniff`.
- **URL Validation & Headers:** Dynamic links only accept `http://` or `https://`; strict CORS allowlist (no wildcards), CSP/HSTS/Frame-Deny headers, and generic error responses with no stack traces.

## Step 1: Generate Your Secrets (One-Time)

1. **Generate `JWT_SECRET` (48 random bytes):**
   ```bash
   openssl rand -base64 48
   ```

2. **Generate `OWNER_PASSWORD_HASH` (one-way BCrypt hash of your chosen strong password):**
   - **Using Node.js:**
     ```bash
     node -e "console.log(require('bcryptjs').hashSync('YOUR_STRONG_PASSWORD', 12))"
     ```
     *(If `bcryptjs` isn't installed globally, run `npx -y bcryptjs` or use Python below.)*
   - **Using Python:**
     ```bash
     python3 -c "import bcrypt; print(bcrypt.hashpw(b'YOUR_STRONG_PASSWORD', bcrypt.gensalt(12)).decode())"
     ```
   - **Using Apache `htpasswd`:**
     ```bash
     htpasswd -nbBC 12 "" "YOUR_STRONG_PASSWORD" | tr -d ':\n'
     ```

Keep the resulting `$2a$...` or `$2b$...` hash in `OWNER_PASSWORD_HASH` — **never commit your real `.env` file to Git** (already blocked by `.gitignore` and `backend/.gitignore`).

## Step 2: Free Hosting ($0)

### 1. Free PostgreSQL Database (Neon)
Sign up free at **Neon** (no credit card required), create a project, and copy:
- `DB_URL=jdbc:postgresql://<host>/<db>?sslmode=require`
- `DB_USERNAME=<user>`
- `DB_PASSWORD=<password>`

### 2. Free File Storage
- **Option A — Zero Extra Account (`STORAGE_MODE=database`):** Stores PDFs/DOCXs safely inside PostgreSQL `bytea`.
- **Option B — Recommended (`STORAGE_MODE=supabase`):** Create a free **Supabase** project with a **PRIVATE** Storage bucket named `abroadly-documents`, and set:
  - `SUPABASE_URL=https://<project-ref>.supabase.co`
  - `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>` *(server-only — never expose in Next.js)*
  - `SUPABASE_STORAGE_BUCKET=abroadly-documents`

### 3. Deploy Spring Boot Backend Free (Render / Koyeb)
1. Push your repo to GitHub (make sure `.env` is NOT committed!).
2. On **Render** (or **Koyeb**), create a **Web Service → Docker**:
   - Root Directory: `backend`
   - Dockerfile Path: `Dockerfile`
   - Health Check Path: `/actuator/health`
3. Add environment variables from `backend/.env.example`:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET`, `JWT_TTL_MINUTES=60`
   - `OWNER_EMAIL=yourname@gmail.com`
   - `OWNER_PASSWORD_HASH=$2b$12$...`
   - `OWNER_NAME=Your Name`
   - `APP_ALLOWED_ORIGINS=https://your-vercel-app.vercel.app`
   - `STORAGE_MODE=database` *(or `supabase` + Supabase vars)*

### 4. Deploy Next.js Frontend Free (Vercel)
1. Import the repo root in **Vercel**.
2. Add **one** environment variable:
   - `NEXT_PUBLIC_API_BASE_URL=https://your-backend.onrender.com/api/v1`
3. Deploy!

## Local Development (IntelliJ + Node.js)
1. Copy `backend/.env.example` → `backend/.env` (automatically ignored by Git) and fill in your values.
2. Start PostgreSQL (`docker compose up -d` inside `backend/`, or use your free Neon URL).
3. Open `backend/` in **IntelliJ IDEA** and set the environment variables in **Run → Edit Configurations → `AbroadlyApplication`**, then click Run (`http://localhost:8080`).
4. In the root folder, create `.env.local` (ignored by Git) with:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
   ```
5. Run `npm install && npm run dev` (`http://localhost:3000`).
