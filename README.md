# ERP AI website | React + FastAPI + PostgreSQL

Marketing and lead-capture site for an ERP consultancy, with an admin panel. React (Vite) frontend, Python FastAPI backend and PostgreSQL storage, served together on one port.

## Quick start

You need Python 3.10+, and PostgreSQL for the live site. On your own computer you can use SQLite instead. The built site is already in `frontend/dist/`, so Node is not needed.

```bash
bash start.sh      # first run creates .env and stops
# fill in .env: the DB_ values and ADMIN_PASSWORD
bash start.sh      # creates the database and tables, then starts the site
```

- Website: **http://127.0.0.1:3000**
- Admin panel: **http://127.0.0.1:3000/admin**

Windows steps are in `START_HERE.txt`.

## Running locally with SQLite

Set `DB_ENGINE=sqlite` in `.env`. Nothing needs installing and the other `DB_` values are ignored. The site, the admin panel and all tables work the same; the data is in `data/erp_ai.sqlite3`, which DBeaver, TablePlus and DB Browser for SQLite can open.

To move that data to PostgreSQL, set `DB_ENGINE=postgresql` and the `DB_` values, then run `python manage.py create-db` and `python manage.py import-sqlite`. Use PostgreSQL for the live website.

## Database

Credentials are read from `.env`: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSLMODE`, or one `DATABASE_URL`. Use the same values in pgAdmin, DBeaver or TablePlus. Tables are created at start from `schema.sql`.

| Table | What it holds |
| --- | --- |
| `leads` | One row for every enquiry of any kind: contact details, source, status and notes |
| `erp_audits` | Every audit answer, the score and the report |
| `erp_blueprints` | Every blueprint answer and the plan |
| `chat_sessions` | One row per Sophia conversation, including unfinished ones |
| `chat_messages` | Every message in those conversations |
| `contact_requests` | Contact form messages |
| `popup_signups` | Email and phone signups from the welcome popup |
| `website_events` | Runs of the automation demo |
| `site_settings` | Popup settings changed in the admin panel |
| `admin_users`, `admin_sessions`, `admin_activity` | Admin accounts, sign-ins and a log of changes |

The answer tables link to `leads` through `lead_id`. Deleting a lead deletes its answers and conversation.

If PostgreSQL is not reachable the website still opens, and forms tell visitors to try again later. The reason is printed in the terminal.

```bash
python manage.py create-db       # create the database named in .env
python manage.py create-admin    # add an admin user, or get back in if you forgot the password
python manage.py summary         # rows in every table
python manage.py leads           # recent leads
python manage.py export          # all leads to leads_export.csv
python manage.py import-sqlite    # local SQLite data into PostgreSQL (or give the path of an older file)
```

## Admin panel

Overview, all leads, Sophia chats, audits, blueprints, contact requests, popup signups, automation runs, raw database tables, an activity log and settings. Lists can be searched, filtered and exported to CSV. A lead opens with every answer, the report, the chat, a status and private notes.

The first admin comes from `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`, only while there are no admins. After that, change passwords in Settings; editing `.env` no longer has an effect.

## Changing the frontend

You need Node.js 20+ and npm.

```bash
cd frontend
npm install
npm run build      # writes frontend/dist, which python app.py serves
```

For live editing, run `python app.py` in one terminal and `cd frontend && npm run dev` in another, then open **http://127.0.0.1:5173** (admin: **http://127.0.0.1:5173/admin.html**). Vite sends `/api` calls to Python on port 3000.

Most wording lives in **`frontend/src/content.js`**, so you can change copy without touching layout code.

## Project layout

```
app.py                  FastAPI app: public API, website and /admin
admin.py                Admin API: sign-in, lists, exports, settings
store.py                All database reads and writes
database.py, schema.sql Database connection and tables
sqlite_db.py            SQLite support for local use
services.py             Rule-based audit scoring, blueprint and Sophia chat logic (no LLM)
manage.py               Command-line tools
tests/test_api.py       API tests
frontend/
  index.html, admin.html
  public/assets/        Pictures. Replace sophia.webp to change Sophia
  src/
    App.jsx             Page order
    content.js          All visible copy and page data
    components/         One file per section, plus chat, popup and form controls
    admin/              Admin panel
    three/              3D: kit.js (shared parts), stage.js (engine), scenes.js (industry scenes), models.js (artwork)
    styles/             tokens.css (colours, type, spacing), base, sections, tools, chat, print
```

## 3D and artwork

- The hero is live 3D (three.js) with five industry scenes in `src/three/scenes.js`; their text is `scenes` in `content.js`. It loads after the page, lowers its quality by itself on slow computers, stops when off screen or paused, shows a still frame for visitors who prefer reduced motion, and falls back to a picture without WebGL.
- Section pictures in `public/assets/art/` are rendered from `src/three/models.js`. After editing a model, run `npm run dev` and `python tools/render_art.py`.
- Icons are Phosphor duotone. The font is Inter, self-hosted.

## API routes

Public: `GET /api/health`, `GET /api/site-config`, `POST /api/erp-audit`, `/api/erp-blueprint`, `/api/chat`, `/api/contact`, `/api/popup`, `/api/automation`. Admin: `/api/admin/...`, all behind sign-in.

## Tests

```bash
pip install -r requirements-dev.txt
python -m unittest discover -s tests -v
```

They run on a temporary SQLite file, and also on PostgreSQL when it is reachable (in a separate schema, `erp_test`, removed afterwards). Your data is not touched.

## What Sophia and the AI examples are

Sophia is a guided, rule-based assistant that asks six questions and saves a lead. The "What AI understands" section and the automation demo are illustrations of what can be set up for a client. No AI service is called.

## Production notes

- Run behind a reverse proxy with TLS. `deployment/nginx.conf.example` adds rate limits and a size limit; `deployment/erp-site.service.example` runs the app with systemd. The admin cookie is marked secure over HTTPS.
- Set `HOST=0.0.0.0` only behind that proxy. Never publish `.env`.
- Create a PostgreSQL user for this site instead of using `postgres`, and back the database up.
- The popup and forms collect personal data. Add a privacy policy page before going live.
- The reviews section holds placeholder quotes. Replace them with verified ones.
# erp-site
