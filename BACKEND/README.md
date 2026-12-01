# CLARIX - setup (Gmail + multi-language build)

## Backend (terminal 1)
    cd backend
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements-gmail.txt
    python -m uvicorn main:app --port 8000
First start downloads the multilingual model and retrains Agents 2-4 (a few minutes). Later starts load from model_cache.

## Frontend (terminal 2)
    cd frontend
    npm install
    npm run dev          # http://localhost:5173

## .env (backend/.env) - see backend/.env.example
GROQ_API_KEY, GROQ_MODEL, GMAIL_*, EMBEDDING_MODEL

## Gmail (optional)
1. Google Cloud: enable Gmail API, OAuth consent (add yourself as test user), OAuth client = Desktop app.
2. Save the JSON as backend/credentials.json
3. python gmail_auth_setup.py   (creates token.json)
4. GMAIL_ENABLED=true in .env, restart backend.

Not included in this zip (keep yours): .env, .venv, node_modules, *.db, model_cache, credentials.json, token.json.

---
## Added: n8n intake, PostgreSQL (only), all languages

1. PostgreSQL: create a user and database once (SQL Shell / psql as postgres):
     CREATE USER clarix WITH PASSWORD 'your-password';
     CREATE DATABASE clarix OWNER clarix;
2. backend/.env  ->  add:
     DATABASE_URL=postgresql://clarix:your-password@localhost:5432/clarix
     INGEST_API_KEY=pick-a-long-secret
     GMAIL_ENABLED=false
   (the backend will not start without DATABASE_URL; tables are created automatically)
3. cd backend ; pip install psycopg[binary] langdetect
4. Only if you have OLD SQLite data to keep: put clarix_auth.db / clarix_tickets.db in backend/ and run
     python migrate_sqlite_to_postgres.py
5. Start: uvicorn main:app --reload --port 8000   (log shows "[DB] using postgresql")
6. Frontend: cd frontend ; npm install ; npm run dev   (language picker has 81 languages)
7. n8n: npx n8n  ->  import n8n/n8n-clarix-intake.json  ->  set the X-API-Key header to INGEST_API_KEY  ->  Activate.
   The workflow takes input from Gmail, chat, web form and SMS and posts it to POST /api/ingest.


---
## Quick start (Windows)
Backend: cd backend ; .\run-backend.ps1   (creates .venv, installs requirements.txt, starts on port 8000)
Frontend: cd frontend ; npm install ; npm run dev

---
## Added: customer portal, one sign-in, admin console

New files in `frontend/public` (CLARIX code is not changed):

| File | What it is |
|---|---|
| `helix-welcome.html` | Sign-in page for everyone: username + password, "Create account" for customers |
| `helix-home.html` | Customer Home |
| `clarix-chat.html` | Customer live chat + email (AI reply in English / Tamil / Hindi) |
| `clarix.html`, `clarix-admin.html`, `clarix-mail.html` | Admin console, dashboard, email inbox |
| `clarix-signin.html` | Admin-only sign-in (customer accounts are refused) |
| `clarix-config.js` | Backend link, ingest key, support email, `ADMIN_USERS` |
| `clarix-console-guard.js` | Keeps customers out of the original console |

One line in `frontend/index.html`, inside `<head>`:

    <script src="/clarix-console-guard.js"></script>

Who goes where after sign-in:
- username in `ADMIN_USERS` (e.g. `admin`) -> original CLARIX console (`/`).
  Admin password must contain the word **Clarix**, letters, a number and a symbol.
- any other account -> Home -> Live chat / Email.
  Customer passwords: 8+ characters, capital + small letters, a number, a symbol.

Create / reset the admin (backend folder, .venv active):

    python -c "from dotenv import load_dotenv; load_dotenv(); import auth; auth.init_db(); print(auth.create_user('admin', 'YOUR-Clarix-PASSWORD', 'admin'))"

Customer start page: http://localhost:5173/helix-welcome.html

---
## Deploy on Render (everything online)

| Part | Render service | Plan |
|---|---|---|
| Frontend (original console + CLARIX pages) | Static Site | Free |
| Backend (FastAPI + 5 AI agents) | Web Service | **standard (2 GB)**: `sentence-transformers` / PyTorch do not fit in the free 512 MB |
| PostgreSQL | Neon (or Render Postgres) | Free |
| Mail bot | stays on the laptop | - |

1. Put `render.yaml` and `.gitignore` (from `clarix-render.zip`) in the top project folder.
2. **Neon**: create a project, copy the link `postgresql://...neon.tech/...?sslmode=require`.
3. **Admin in the online database** (it starts empty):

       $env:DATABASE_URL = "NEON-LINK"
       python -c "import auth; auth.init_db(); print(auth.create_user('admin', 'YOUR-Clarix-PASSWORD', 'admin'))"

4. **GitHub** (Private repo). Check `git status` first: `.env`, `credentials.json`, `token.json`,
   `mailbot.env`, `model_cache`, `.venv`, `node_modules` must NOT be listed.
5. **Render** -> New -> Blueprint -> pick the repo -> fill in:
   `DATABASE_URL` (Neon), `GROQ_API_KEY`, `INGEST_API_KEY` (same as `.env`),
   `VITE_API_BASE` (= your backend link, e.g. `https://clarix-backend.onrender.com`).
   Optional: `GROQ_MODEL`, `EMBEDDING_MODEL` (same values as your `.env`).
6. First backend start downloads the multilingual model and retrains Agents 2-4
   (several minutes, as on the laptop). Wait for "Application startup complete" in the logs.
7. Put the backend link in `frontend/public/clarix-config.js` (`API: 'https://clarix-backend.onrender.com'`),
   then `git add . ; git commit -m "render link" ; git push`.
8. Test:
   - customer: `https://<frontend>.onrender.com/helix-welcome.html` -> Create account -> Home -> Chat
   - admin: same page -> `admin` + Clarix password -> original console
   - app: type `https://<frontend>.onrender.com` -> Connect
9. Mail bot on the laptop: `mailbot.env` -> `CLARIX_API=https://clarix-backend.onrender.com`

If it fails:
- backend log "Out of memory" / "Killed": keep the plan on `standard` (2 GB).
- browser console "blocked by CORS policy": `allow_origins` in `main.py` must include the frontend link.
- admin "Wrong username or password": step 3 was not run on the Neon database.

Free alternative (laptop stays on): `clarix-online.zip` -> `start-clarix-online.bat` gives one https link (Cloudflare tunnel).