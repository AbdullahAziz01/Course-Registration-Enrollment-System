# Course Registration & Enrollment System

Full-stack project for **Database Administration and Management (DAM)**: transactional enrollment in **Microsoft SQL Server** (stored procedures, triggers, indexes, concurrency experiments, backup), with an **Express** API and a **React (Vite)** UI.

## Prerequisites

- **SQL Server** (Express or higher) and **SSMS**
- **Node.js 18+** and npm ([download](https://nodejs.org/)) — verify in PowerShell: `node -v` and `npm -v`
- Database scripts applied to your instance (see below)

## Quick start (one terminal)

From the **project root** (`DAM\project`):

```bash
npm install
npm run install:all
```

Configure the backend (first time only):

```bash
cd backend
copy .env.example .env
```

Edit `backend\.env` and set at least:

- `DB_SERVER` — your SSMS server (e.g. `DESKTOP-15QNF4E\SQLEXPRESS`)
- `DB_NAME` — `CourseRegistrationDB`
- `JWT_SECRET` — any random string **16+ characters**
- `DB_USER` / `DB_PASSWORD` — SQL login **or** use Windows auth per `backend/config/db.js` (`DB_TRUSTED=true` if you have that wired for Node)

Then from **project root** again:

```bash
npm run dev
```

This starts **API** (port **5000**) and **Vite** (port **5173**) together. Open **http://localhost:5173**.

**Check API:** http://localhost:5000/api/health should return `"healthy"`.

## 1. Database (SSMS)

1. Open SSMS and connect to your instance (example: `DESKTOP-15QNF4E\SQLEXPRESS`).
2. Run scripts **in order** from the `database/` folder (see also `database/00_RUN_IN_THIS_ORDER.txt`):
   1. `001_create_tables.sql`
   2. `002_stored_procedures.sql`
   3. `003_triggers.sql`
   4. `004_indexes.sql` (idempotent)
   5. `005_seed_data.sql`
   6. `006_waitlist_cleanup.sql` — **optional** on a fresh `001` run; use after old DBs that had `Waitlist.Position` or no `RequestedAt`.

This creates `CourseRegistrationDB` with sample students, courses, sections, waitlist data, and login users.

**Demo logins** (after seed):

| Username     | Password  | Role    |
|-------------|-----------|---------|
| `admin`     | `password`| Admin   |
| `ali.student` | `password` | Student (FA21-BCS-001) |

## 2. Backend only (optional)

```bash
cd backend
copy .env.example .env
# Edit .env
npm install
npm run dev
```

API: `http://localhost:5000` — health: `GET /api/health`

## 3. Frontend only (optional)

Use this if the API is already running in another terminal:

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` (Vite proxies `/api` to the backend in development.)

## Troubleshooting

| Issue | What to do |
|--------|------------|
| `node` / `npm` not recognized | Install Node.js LTS and restart the terminal (or VS Code / Cursor). |
| API `503` / database error | Confirm SQL Server is running, `DB_SERVER` / credentials in `.env` match SSMS, and scripts `001`–`005` ran successfully. |
| Login fails for `admin` | Re-run `005_seed_data.sql` or register a user via `POST /api/auth/register`. |
| Backup fails from Admin | SQL Server service account must be allowed to write to `BACKUP_PATH`; use a folder the engine can access. |
| `Invalid column name 'Position'` (old error) | Pull latest scripts: waitlist no longer uses `Position`. Run **`006_waitlist_cleanup.sql`** if an old table still has that column, then **`002`** again. Ensure `Waitlist` has **`RequestedAt`** (001 includes it). |

## Highlights

- **Enrollment / drop** call `sp_EnrollStudent` and `sp_DropCourse` (prerequisites, conflicts, seats, waitlist promotion).
- **Audit** via triggers into `AuditLog`.
- **Admin**: enrollment report, query metrics, index DMV snapshot, concurrency lab, backup history, users.

## Project layout

- `database/` — schema, procedures, triggers, indexes, seed
- `backend/` — Express + `mssql`, JWT auth
- `frontend/` — React SPA (dashboard, courses, portal, admin tools)
- `docs/` — proposal PDF

## Where SQL Server stores files

Database data/log files (`.mdf` / `.ldf`) live under the SQL Server instance data directory, not inside this repo. In SSMS: **Database Properties → Files** shows paths.
