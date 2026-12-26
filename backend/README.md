# Abroadly Spring Boot Backend — Personal Single-Owner ($0 Free Hosting)

Hardened **single-owner** Spring Boot 3.4 (Java 21) REST API with **owner-only Google / Gmail Sign-In**, simple PostgreSQL schema (Flyway migrations), rate limiting, and safe file upload/download.

## Security Protections Included
- **Single-Owner Gmail Lock:** Every login ID token is verified cryptographically against Google's official JWKS keys (`RS256`), checking issuer, audience (`GOOGLE_CLIENT_ID`), expiry, `email_verified=true`, and exact match with `OWNER_EMAIL`. Any other Gmail account receives `403 Forbidden`.
- **Short-lived Stateless Sessions:** Backend issues signed `HS256` JWTs (requiring a 32+ byte random `JWT_SECRET`) whose subject is bound to `OWNER_EMAIL`. If `OWNER_EMAIL` is ever changed, previous tokens immediately stop working. The Next.js frontend keeps the token in **React memory only** (never in `localStorage` or `sessionStorage`).
- **Simple Single-Owner Database:** Clean tables without multi-user overhead (`owner_profile` holds a single row enforced by `CHECK (id = 1)`).
- **Parameterized Queries & Schema Validation:** 100% Spring Data JPA + Flyway SQL migrations (`ddl-auto: validate`).
- **Hardened File Uploads:** Extension allowlist, **magic-byte file signature checks** (blocks renamed executables/HTML/SVG), 15 MB cap, UUID storage keys (`uploads/<uuid>.<ext>`), sanitized download filenames, `Content-Disposition: attachment`, and `X-Content-Type-Options: nosniff`.
- **Rate Limiting & Safe Errors:** Per-IP rate limiter (`10 req/min` on auth, `120 req/min` on API), strict CORS allowlist (no wildcards), CSP/HSTS/Frame-Deny security headers, and generic error responses with no stack traces.
- **URL Validation:** Dynamic links (`website`, `scholarUrl`, `profileUrl`, `portalUrl`) only accept `http://` or `https://`.

## Step-by-Step Free Deployment ($0)

### 1. Create a Free Google OAuth Client ID (Gmail Sign-In)
1. Open Google Cloud Console → **APIs & Services → Credentials**.
2. Configure the **OAuth Consent Screen** (External, app name `Abroadly`).
3. Create **OAuth 2.0 Client ID → Web application**.
4. Add **Authorized JavaScript origins**:
   - `http://localhost:3000`
   - `https://your-vercel-app.vercel.app`
5. Copy the **Client ID** (`...apps.googleusercontent.com`). No client secret is needed for ID-token Sign-In.

### 2. Create Free PostgreSQL Database (Neon)
1. Sign up free at **Neon** (no credit card required).
2. Create a project and copy your JDBC connection details:
   - `DB_URL=jdbc:postgresql://<host>/<db>?sslmode=require`
   - `DB_USERNAME=<user>`
   - `DB_PASSWORD=<password>`

### 3. Choose Free File Storage
- **Option A — Zero Extra Account (`STORAGE_MODE=database`):** Stores uploaded PDFs/DOCXs safely inside PostgreSQL `bytea`. Best for personal usage inside Neon's free storage.
- **Option B — Recommended (`STORAGE_MODE=supabase`):** Create a free **Supabase** project, create a **PRIVATE** Storage bucket named `abroadly-documents`, and set:
  - `SUPABASE_URL=https://<project-ref>.supabase.co`
  - `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>` *(server-only — never expose in Next.js)*
  - `SUPABASE_STORAGE_BUCKET=abroadly-documents`

### 4. Generate a Strong `JWT_SECRET`
```bash
openssl rand -base64 48
```

### 5. Deploy Spring Boot Backend Free (Render / Koyeb)
1. Push your repo to GitHub.
2. On **Render** (or **Koyeb**), create a **Web Service → Docker**:
   - Root Directory: `backend`
   - Dockerfile Path: `Dockerfile`
   - Health Check Path: `/actuator/health`
3. Add all environment variables from `backend/.env.example`:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET`, `JWT_TTL_MINUTES=60`
   - `GOOGLE_CLIENT_ID`
   - `OWNER_EMAIL=yourname@gmail.com` *(only this exact Gmail can sign in)*
   - `APP_ALLOWED_ORIGINS=https://your-vercel-app.vercel.app` *(comma-separated if adding localhost)*
   - `STORAGE_MODE=database` *(or `supabase` + Supabase vars)*

### 6. Deploy Next.js Frontend Free (Vercel)
1. Import the repo root in **Vercel**.
2. Add two public environment variables:
   - `NEXT_PUBLIC_API_BASE_URL=https://your-backend.onrender.com/api/v1`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<same Google Web Client ID>`
3. Deploy! Go back to Google Cloud Console and Render to confirm the exact Vercel domain is listed in **Authorized JavaScript origins** and **`APP_ALLOWED_ORIGINS`**.

## Local Development
```bash
cd backend
docker compose up -d
# Export variables from backend/.env.example (set DB_PASSWORD=change_me_local_only and OWNER_EMAIL=yourname@gmail.com)
mvn spring-boot:run
```
Then in the project root:
```bash
# Add NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1 and NEXT_PUBLIC_GOOGLE_CLIENT_ID=... to .env.local
npm run dev
```
