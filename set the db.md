# Set the DB — Database Selection & Setup Guide (NEWSTARS on Vercel)

## 1. Current Live Status
- **Production URL:** `https://new-stars-bice.vercel.app`
- **Health Check:** `https://new-stars-bice.vercel.app/api/health`
- **Current Database:** `sqlite` (ephemeral `/tmp/newstars/newstars.db` on Vercel serverless — accounts and projects can reset on cold starts or new instances)
- **Active LLM Provider:** `groq`

---

## 2. Why PostgreSQL?
Your backend is already built for **PostgreSQL** with zero code rewrites needed:
- `backend/app/models.py` uses relational SQLAlchemy 2.0 models (auto-created by `init_db()` on startup).
- `backend/app/database.py` enables `pool_pre_ping=True` automatically for non-SQLite URLs.
- `backend/app/config.py` already normalizes `postgres://...` → `postgresql://...` for SQLAlchemy 2.0.
- `backend/requirements.txt` includes `psycopg[binary]>=3.2.0` (Psycopg 3, SQLAlchemy 2.1's default driver).
- `backend/app/config.py` normalizes `postgres://` and `postgresql://` → `postgresql+psycopg://` and strips `channel_binding=require` (unsupported through Neon's `-pooler` PgBouncer).
- `backend/app/database.py` passes `prepare_threshold=None` for Psycopg 3 to avoid PgBouncer prepared-statement conflicts.
- `backend/docker-compose.yml` already targets PostgreSQL 16.

---

## 3. Recommended Database Comparison

| Database | Best For | Pros | Watch Out For |
| :--- | :--- | :--- | :--- |
| **Neon** *(Recommended)* | Fastest setup on Vercel | Native Vercel Marketplace integration (`Storage → Create → Neon`); auto-adds `DATABASE_URL`; serverless scale-to-zero; generous free tier | Database only — uploaded PDFs/ZIPs still need separate object storage if you want durability later |
| **Supabase** | DB + future file storage | Free PostgreSQL **plus** built-in S3-compatible **Storage** (useful later for replacing `/tmp` PDFs, screenshots & ZIP bundles) | Use the **Pooler connection string** (IPv4-compatible), not the direct IPv6-only host |

### Options to Avoid for This Repo
- **MongoDB / Firebase / Firestore:** Would require rewriting all SQLAlchemy relational models in `backend/app/models.py`.
- **SQLite on Vercel:** `/tmp/newstars` is ephemeral and wiped on cold starts / separate serverless instances.

---

## 4. Recommended Setup — Neon on Vercel (Fastest)

1. Open your **`new-stars`** project in the [Vercel Dashboard](https://vercel.com).
2. Go to **Storage → Create Database → Neon (Serverless Postgres)** (accept the free tier plan).
3. Name your database (e.g., `newstars-db`) and connect it to **`new-stars`** for **Production and Preview**.
4. Confirm Vercel added the environment variable **`DATABASE_URL`** (prefer the **pooled** connection string ending with `?sslmode=require`).
5. **Enable the PostgreSQL driver:**
   - Confirm `backend/requirements.txt` contains:
     ```txt
     psycopg[binary]>=3.2.0
     ```
   - Commit and push to `master`:
     ```powershell
     git add backend/requirements.txt
     git commit -m "Enable psycopg 3 for PostgreSQL on Vercel"
     git push origin master
     ```
6. Wait ~1–2 minutes for Vercel to auto-redeploy.

---

## 5. Alternative Setup — Supabase on Vercel

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → Database → Connection string → URI**.
3. Choose the **Pooler** connection string (Session or Transaction pooler, IPv4-compatible — avoids IPv6 connection issues on Vercel).
4. In **Vercel → Project Settings → Environment Variables**, add:
   - **Key:** `DATABASE_URL`
   - **Value:** *(paste the pooler URI with your password and `?sslmode=require`, on a single line with no trailing newline)*
   - **Environments:** Production and Preview
5. Confirm `psycopg[binary]>=3.2.0` is enabled in `backend/requirements.txt`, commit, and push to `master`.

*(Later, Supabase Storage can also replace `/tmp/newstars/uploads` and `/tmp/newstars/artifacts` so PDFs and generated ZIP downloads persist permanently.)*

---

## 6. Verification Checklist (After Redeploy)

1. Open **`https://new-stars-bice.vercel.app/api/health`**.
   - Confirm `"database"` changed from `"sqlite"` to **`"postgresql"`**.
   - Confirm `"status": "ok"` and `"llm_provider": "groq"`.
2. Open **`https://new-stars-bice.vercel.app/game`**.
3. Register an account, create a test project, and chat with **Siva** or **Sarika** in the CEO Cabin.
4. Refresh the page — verify your account and project remain persisted.
5. *(Bonus check)* Trigger a redeploy in Vercel and confirm your account and project still exist afterward.

---

## 7. Security & Local Development Notes
- **Never commit `.env`, `.jwt_secret`, or real database passwords** to GitHub (already excluded in `.gitignore`).
- **Keep `NEWSTARS_JWT_SECRET` set** in Vercel Environment Variables so login tokens stay valid across cold starts.
- **Local development** continues using local SQLite (`backend/newstars.db`) when `DATABASE_URL` is unset, or PostgreSQL 16 via `backend/docker-compose.yml`.
- **Groq API key rotation:** If your key was pasted into screenshots/chats during setup, rotate it in the Groq Console (`console.groq.com/keys`) and update `GROQ_API_KEY` in Vercel Environment Variables.

---

## 8. Troubleshooting
- **`ModuleNotFoundError: No module named 'psycopg'`:** Make sure `psycopg[binary]>=3.2.0` is enabled in `backend/requirements.txt` and pushed to `master`.
- **SSL / connection error:** Ensure the `DATABASE_URL` ends with `?sslmode=require` and has no trailing spaces or newline (`↵`) characters in Vercel Environment Variables.
- **Still shows `"database": "sqlite"`:** Confirm the env var is named exactly **`DATABASE_URL`** and enabled for **Production**, then trigger a redeploy in Vercel.
