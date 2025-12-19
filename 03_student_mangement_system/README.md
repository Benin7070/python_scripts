# Student Management System

A compact student management application built during a learning journey in FastAPI and Python. It demonstrates a small CRUD API, a Next.js React frontend, and basic local development and deployment setup.

---

## 🚀 Quick start

**Prerequisites**
- Python 3.10+ (or your preferred 3.x)
- Node.js 18+ and npm (or pnpm/yarn)

**Clone and run locally (development)**

1. Start the backend (access from LAN if needed):

```bash
cd backend
# Optional: create a virtual env and install requirements
# python -m venv .venv && .\.venv\Scripts\activate
# pip install -r requirements.txt
uvicorn student_mvp:app --reload --host 0.0.0.0 --port 8000
```

2. Start the frontend (Next.js dev server):

```bash
cd frontend
npm install
npm run dev
```

Open the app: http://localhost:3000 (or your dev host/IP).

---

## ⚙️ Environment variables

**Backend** (`backend/.env` or environment):
- `ALLOWED_ORIGINS` — Comma-separated list of allowed CORS origins (no trailing slashes).
  - Example: `ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`
- Optional: `DATABASE_URL` if you want to change the SQLite path or use another DB.

**Frontend** (`frontend/.env.local` or environment):
- `NEXT_PUBLIC_API_URL` — Base URL for the API used by the client. **Note:** this variable is inlined at build time and must be set before `npm run build` for production.
  - Example: `NEXT_PUBLIC_API_URL=http://your-api-host:8000`

See `backend/.env.example` and `frontend/.env.example` for templates.

---

## 🛠 Development notes / gotchas

- CORS origins must match exactly (scheme, host, port) and must not include a trailing slash.
- If you want to access the backend from another device on your LAN, start uvicorn with `--host 0.0.0.0` and ensure the port (default `8000`) is reachable through your firewall.
- The search API currently supports searching by roll number only. You can extend `backend/student_mvp.py` to add name/department search.

---

## ✅ What to change after cloning

1. Copy environment templates and configure values:
   - `cp backend/.env.example backend/.env` and update values
   - `cp frontend/.env.example frontend/.env.local` and set `NEXT_PUBLIC_API_URL` if you plan to build for production
2. (Optional) Use `python-dotenv` or similar in your environment to auto-load `.env` during development
3. Before `npm run build`, ensure `NEXT_PUBLIC_API_URL` points to your deployed API URL (or use a proxy/rewrite)

---

## 🧾 Authorship

This project (backend and frontend) was implemented by the project author as part of learning FastAPI and Python. Replace this section with your preferred name or handle to attribute authorship.

---

## 📦 Files added/modified by repository cleanup

- `.gitignore` files (root, `frontend/`, `backend/`)
- `backend/.env.example` and `frontend/.env.example`
- Reworked CORS to use `ALLOWED_ORIGINS` env var in `backend/student_mvp.py`
- Minor code and README cleanup to remove dev-only logs and improve clarity

---

## 📣 Contributing

Contributions are welcome. Typical workflow:
1. Fork and branch
2. Implement changes and add tests
3. Open a pull request with a clear description

---

## 📜 License

This project is released under the MIT License. See `LICENSE` for details, or tell me if you want a different license added.

---

If you'd like, I can also:
- Add a simple `CONTRIBUTING.md`, `LICENSE` file (MIT) and a GitHub Actions workflow to run basic lint/tests on PRs.
- Add `python-dotenv` and a small startup helper for the backend.

Tell me which follow-ups you'd like and I'll add them.
## Development

1. Start backend (listen on all interfaces if you want to access from LAN):

   ```bash
   cd backend
   uvicorn student_mvp:app --reload --host 0.0.0.0 --port 8000
   ```

2. Start frontend dev server (defaults to `http://localhost:3000`):

   ```bash
   cd frontend
   npm run dev
   ```

3. If accessing the frontend from another device on the LAN, either set `NEXT_PUBLIC_API_URL` to your machine's IP (e.g., `http://192.168.1.100:8000`) before building, or use the dev server host and start uvicorn with `--host 0.0.0.0`.

## Production build notes

- `NEXT_PUBLIC_API_URL` is read at build time; to change it for production, set it and run `npm run build` before `npm start`.
- Alternatively, configure a reverse proxy (NGINX) or Next.js rewrite to proxy `/api/*` to your backend.