# Tailor-App QA Setup Scripts

## First-Time Setup
1. Run: `powershell -ExecutionPolicy Bypass -File scripts\qa-setup.ps1`
2. Accept defaults (repo URL, branch, install directory) or override as needed.
3. The script installs required tools (Git, Node.js, MySQL), clones/updates repo, verifies `.env`, starts MySQL service, creates database, seeds test user, installs dependencies, launches backend/frontend, and opens the browser.
4. After launch, use these credentials to log in:
   - **Email:** qa@tailor.app
   - **Password:** QaTest@1234

Optional environment overrides for setup:
- `TAILOR_APP_REPO` to set default repo URL
- `TAILOR_APP_BRANCH` to set default branch

## Day-to-Day
Run:
`powershell -ExecutionPolicy Bypass -File scripts\qa-start.ps1`

This script:
1. Ensures MySQL service is running
2. Runs `git fetch --all --prune` and `git pull --ff-only`
3. Re-checks migration tooling (currently none detected in this repo, so this is a no-op)
4. Re-installs dependencies only if the active lockfile hash changed
5. Launches backend + frontend and opens the browser

Use:
`powershell -ExecutionPolicy Bypass -File scripts\qa-start.ps1 -NoUpdate`

to skip update/migration/dependency steps and just launch.

## Stopping
Close the PowerShell windows started by the script.

## Database & Credentials
### MySQL Setup
- **Host:** localhost (default from .env)
- **Port:** 3306
- **User:** root
- **Password:** Abcd@1234
- **Database:** tailor-app

The setup script automatically:
- Installs MySQL if not present
- Starts the MySQL service
- Creates the database
- Seeds QA test user accounts (see below)

### QA Test Accounts
The following accounts are seeded automatically:

| Email | Password | Role | Purpose |
| --- | --- | --- | --- |
| qa@tailor.app | QaTest@1234 | admin | Full admin access for QA testing |
| customer@tailor.app | Customer@1234 | customer | Customer role testing |

If you need to reseed or manually add users, edit `scripts/seed-db.sql` and run:
```powershell
$env = Get-Content '.env' | ConvertFrom-StringData
mysql -h $env.DB_HOST -P $env.DB_PORT -u $env.DB_USER -p$($env.DB_PASS) $env.DB_NAME < scripts/seed-db.sql
```

## Troubleshooting
| Symptom | Fix |
| --- | --- |
| `winget` not found | Install App Installer from Microsoft Store. |
| Node/Git still not on PATH after install | Close terminal, open a new one, run script again. |
| MySQL installation fails | Ensure you have admin privileges. Try installing MySQL manually from mysql.com. |
| Cannot connect to MySQL | Verify MySQL service is running: `Get-Service MySQL80` should show 'Running'. Start it if needed: `Start-Service MySQL80`. |
| Database creation fails | Check credentials in `.env` match your MySQL setup. |
| `git pull --ff-only` fails | Commit/stash local changes, then rerun. |
| `.env` missing | Request QA `.env` file from team, place it at repo root. |
| Frontend does not open | Confirm `npm run frontend` works and port 4200 is free. |
| Backend fails to start | Confirm `npm run backend` works and required env values are present. |

## Defaults Used by Scripts
- Repo: `https://github.com/mehran108/cityscape-limo-portal.git`
- Branch: `tailor-app-firebase`
- Frontend URL: `http://localhost:4200`
- Backend URL: `http://localhost:3000/api` (or `PORT` from `.env`)
- MySQL Host: localhost:3306
