# CUSTOMER-SUPPORT
[README-SETUP.md](https://github.com/user-attachments/files/35658457/README-SETUP.md)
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
