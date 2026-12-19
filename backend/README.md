# BhonduAI API

## Run locally from the repository root

```powershell
py -3.11 -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

Set your private `GEMINI_API_KEY` in `backend\.env`, then run:

```powershell
backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

For stable login sessions, set `JWT_SECRET_KEY` in `backend\.env` to a random
secret (for example, generate one with
`py -c "import secrets; print(secrets.token_urlsafe(32))"`). If it is unset,
the backend warns and uses a temporary development key.

The backend provides `POST /auth/signup`, `POST /auth/login`, and protected
`GET /auth/me` endpoints. `/chat` accepts an optional Bearer token and uses a
logged-in user's profile for Hinglish personalization; unauthenticated chat
continues to work.

In another terminal, copy the root `.env.example` to `.env`, set
`EXPO_PUBLIC_API_URL=http://localhost:8000`, and start Expo with `npx expo start`.
For a physical phone, use the computer's LAN IP instead of `localhost`. For an Android
emulator, use `http://10.0.2.2:8000`.

## Deploy to Render

The repository-root `render.yaml` defines the Render Blueprint service, with
`backend` as its root directory, the production dependencies and Uvicorn command,
and `/health` as its health check. Create a Blueprint from the GitHub repository
and supply `GEMINI_API_KEY` and a strong `JWT_SECRET_KEY` when prompted. Render
provides `PORT`; the service accepts Bearer-authenticated browser and mobile
requests without requiring cookie credentials.

**Render Free is suitable for previewing, not production data.** Its filesystem is
ephemeral, and free services spin down when idle. Since this backend stores users
in SQLite, accounts can be lost when the service spins down, restarts, or deploys.
Use durable storage (for example, migrate to a managed database) before relying
on this deployment for production accounts.

After deployment, set `EXPO_PUBLIC_API_URL` to the service's HTTPS URL in the
Expo `preview` and `production` environments, then build the Android APK with
`npx eas-cli@latest build -p android --profile preview`.
