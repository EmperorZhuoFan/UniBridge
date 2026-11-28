# UniBridge

UniBridge is an Expo/React Native client backed by a FastAPI and PostgreSQL API.
Authentication, student onboarding, and the student home dashboard use the API.
Several other feature modules still use local prototype data; see
[frontend/README.md](frontend/README.md) before demonstrating them.

## Backend setup (PowerShell)

Create a PostgreSQL database named `unibridge`, then run:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set a private `JWT_SECRET_KEY`, the database credentials, and the frontend
origins in `backend/.env`. Add the Expo web origin (for example
`http://192.168.100.8:8081`) to `CORS_ORIGINS` when opening the web app by LAN.
Generate a signing key with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Initialize the database and start the API:

```powershell
psql -U postgres -d unibridge -f app/database/schema.sql
uvicorn app.main:app --reload --host 0.0.0.0
```

For an existing database, rerun `app/database/schema.sql` to add the student profile fields.

The API is available at `http://localhost:8000`; its interactive docs are at
`http://localhost:8000/docs`.

## Creating student accounts

The Super Admin creates student records through the API. The form displays a one-time
activation code after creation; share it with the student. They must choose **Get Started**
to set their password before they can sign in. The code expires after seven days. Email
delivery is not configured, so the code is not sent automatically.

## Student opportunity matching

Students' profile details, skills and interests are saved through
`/student-intelligence/profile`. The Career screen requests open-opportunity matches
from `/career/recommendations` after profile changes. The small demo model compares
three classifiers using built-in sample data and keeps only the winner. It trains
automatically on the first recommendation request, so it does not need application
history. Its sample-trained predictions are for demonstration, not validated hiring
or admissions decisions.

To train or replace the demo model manually, run this from `backend`:

```powershell
python -m app.services.career_recommendation
```

The trainer compares logistic regression, random forest and decision tree models using
cross-validated F1, then saves only the winning model in
`backend/models/career_recommendation/winner.joblib`. Install backend requirements
before training.

## Frontend setup

In another terminal (replace the LAN address with this computer's Wi-Fi IP when
using a physical phone):

```powershell
cd frontend
pnpm install
$env:EXPO_PUBLIC_USE_MOCK_API = "0"
$env:EXPO_PUBLIC_API_URL = "http://192.168.100.8:8000"
pnpm exec expo start --host lan
```

Press `w` for web or `a` for Android. Android emulators generally need
`http://10.0.2.2:8000`; physical phones need the computer's LAN IP. Both
devices must be able to reach the computer and its port 8000.

## Checks

```powershell
cd frontend
pnpm exec tsc --noEmit
pnpm exec expo install --check
```

```powershell
cd backend
python -m compileall -q app tests
python -m unittest discover -s tests -v
```