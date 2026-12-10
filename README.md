# The Lost & Found Detective

A campus-friendly Lost & Found MVP. Report a lost or found item, get a weighted match lead, verify ownership using private-detail questions, and follow the recovery in the dashboard.

## Architecture

```text
React + Vite (localhost:5173)
        │ JSON / multipart HTTP
        ▼
FastAPI + explicit agent workflow (localhost:8000)
  Intake → Matching → Verification → Notifications → Resolution
        │                         │
        ▼                         ▼
 SQLite database       Local uploads (Pillow + pHash)
```

The matching score combines image pHash similarity (35%), text similarity (30%), category (15%), location (10%), and time proximity (10%). If an image is missing, its weight is redistributed proportionally across the remaining signals. Scores of 75+ enter ownership verification; 55–74 are suggested leads; lower scores are not saved.

## Requirements

- Python 3.11 or newer
- Node.js 18 or newer

No paid keys, cloud services, or model downloads are required.

## Run locally

Open two terminals in the repository root (`lost-and-found/`).

**Terminal 1 — backend (Windows PowerShell):**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

If PowerShell script activation is restricted, skip activation and run:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — frontend:**

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. API docs are at <http://localhost:8000/docs>, and the health check is <http://localhost:8000/api/health>.

The SQLite database is created as `backend/lost_found.db` when the backend starts. Uploaded images are stored in `backend/app/uploads/`. The backend accepts an optional `DATABASE_URL`, `UPLOAD_DIR`, and `FRONTEND_ORIGIN` environment variable; localhost defaults are ready to use.

## Demo walkthrough

1. Open **Dashboard → Load demo data**. This inserts four sample accounts, twelve campus reports, notifications, and a completed recovery (seed is safe to repeat).
2. Select **Aarav Sharma** in the account picker and report a lost phone (or wallet/notebook/earbuds) with a photo, details, and a campus location.
3. Switch to **Maya Patel** (or another demo account), report the corresponding found item, and submit. The app runs matching automatically; alternatively, use **Run AI match** from an item's details.
4. Open **Matches → Verify ownership** as the lost-item reporter and answer all three questions. Two correct answers confirm the match; one retry is allowed.
5. Check **Notifications** as either participant and **Dashboard → AI Detective Timeline** for each agent's reasoning and the final recovery.

For a quick, known high-confidence lead, the seeded wallet, notebook, and earbuds descriptions have matching lost/found pairs. To verify the phone, use a matching title/details/location when reporting both sides. A freshly seeded database also includes one confirmed blue ID-card recovery.

## API summary

| Area | Routes |
|---|---|
| Health | `GET /api/health` |
| Users | `POST /api/users`, `GET /api/users`, `GET /api/users/{id}` |
| Items | `POST /api/items` (multipart), `GET /api/items`, `GET /api/items/{id}`, `DELETE /api/items/{id}` |
| Matches | `POST /api/matches/run/{item_id}`, `GET /api/matches`, `GET /api/matches/{id}`, `POST /api/matches/{id}/confirm`, `POST /api/matches/{id}/reject` |
| Verification | `GET /api/verification/{match_id}/questions`, `POST /api/verification/{match_id}/answer`, `GET /api/verification/{match_id}/result` |
| Notifications | `GET /api/notifications/{user_id}`, `POST /api/notifications/{id}/read` |
| Dashboard / demo | `GET /api/dashboard/stats`, `POST /api/seed` |

`POST /api/items` fields: `user_id`, `report_type` (`lost` or `found`), `title`, `description`, `category`, `location`, `occurred_at` (ISO datetime), and optional `image` (JPG/PNG/WEBP, up to 5 MB).

## Known limitations and next steps

- This MVP uses auth-lite user selection, not real authentication or authorization. Don't deploy it with real personal information.
- Verification keywords are heuristics derived from the found report's description, not hidden ground truth. Keep genuinely identifying details out of the public description; use this flow as a demo, not proof of identity.
- Image similarity is a perceptual hash, not object recognition; different photos of the same object may score poorly.
- Local SQLite and uploads are intended for a single-machine demo. A production deployment needs authentication, moderation, retention controls, stronger ownership verification, and backups.
