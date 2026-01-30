# Onsite

**Onsite** is a technical interview simulation platform. It reflects how real onsite interviews work today: timed sessions, algorithmic problems (LeetCode-style, medium+), system design prompts (junior/new-grad scope), and structured reasoning—approach, solution, complexity, edge cases—under time pressure.

The goal is not to grind problems in isolation, but to practice the full loop: clarify, plan, implement, analyze, and communicate tradeoffs. This project is built to be something you can confidently show recruiters and hiring managers as evidence of how you think about systems, APIs, and product design.

---

## Motivation

Technical interviews today are more than “solve this in 30 minutes.” They test:

- **Clarifying questions** before jumping to code  
- **Naive vs optimized** solutions and when each is acceptable  
- **Time and space complexity** and Big-O reasoning  
- **Edge cases and follow-ups** (empty input, duplicates, scale)

Onsite simulates that environment. You pick a problem, start a timed session, and write your approach, solution, complexity analysis, and edge cases. The prompt is locked once you start. No auto-grading in the MVP—the focus is on the *process* and on building a clean, maintainable codebase that demonstrates real-world engineering.

---

## Features

- **Problems**
  - Algorithm problems with metadata: difficulty, pattern (e.g. sliding window, DFS, DP), expected interview time
  - System design prompts with requirements and scope constraints (junior/new-grad)
  - List and filter by type/difficulty; detail view with “Start timed interview”

- **Interview mode**
  - Timed session; prompt locked once started
  - User writes: approach, solution, complexity analysis, edge cases
  - Attempts are saved (debounced) so you can review and iterate

- **Structure for expansion**
  - Auth is stubbed (no user_id yet); schema and API are ready for “my attempts” and progress when you add it
  - Database schema is SQLite-friendly but designed to move to PostgreSQL

---

## Tech Stack

| Layer     | Choice        | Notes                                      |
|----------|---------------|--------------------------------------------|
| Frontend | React 18      | Vite, React Router, plain CSS (no UI lib)  |
| Backend  | Python 3.12   | FastAPI, Pydantic, SQLAlchemy              |
| Database | SQLite        | Local/dev; schema ready for PostgreSQL     |
| API      | REST          | `/api/problems`, `/api/interviews`         |
| Runtime  | Docker        | Backend + frontend images; docker-compose  |

---

## Architecture Overview

- **Backend**: FastAPI app → routes (thin) → services (business logic) → SQLAlchemy models. DB session per request; `init_db()` on startup creates tables. See [docs/architecture.md](docs/architecture.md).
- **Frontend**: React SPA with routes for problem list, problem detail, and interview session. API client in `src/services/api.js`; Vite proxies `/api` to the backend in dev; in Docker, nginx serves the build and proxies `/api` to the backend service.
- **Data**: `problems` (algorithm + system_design), `interview_sessions` (problem_id, time_limit), `interview_attempts` (approach, solution, complexity_analysis, edge_cases). No auth in MVP; add `user_id` and JWT when you implement it.

---

## Local Development

### Prerequisites

- Python 3.12+
- Node 18+ (for frontend)
- (Optional) Docker and docker-compose

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Optional: copy .env from project root or set DATABASE_URL
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API: http://localhost:8000  
Docs: http://localhost:8000/docs  

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173 (Vite proxies `/api` to backend)

### Add a problem (for testing)

```bash
curl -X POST http://localhost:8000/api/problems \
  -H "Content-Type: application/json" \
  -d '{"type":"algorithm","title":"Two Sum","slug":"two-sum","difficulty":"easy","pattern":"hash_map","expected_minutes":15,"description":"Given an array of integers and a target, return indices of two numbers that add up to the target.","examples":"Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]","constraints":"Exactly one solution; same element not twice."}'
```

---

## Docker

From the project root:

```bash
cp .env.example .env   # optional; defaults work
docker-compose up --build
```

- Frontend: http://localhost (port 80)  
- Backend: http://localhost:8000  

The frontend image builds the React app and serves it with nginx; nginx proxies `/api` to the `backend` service. SQLite runs inside the backend container; for production, add a Postgres service and set `DATABASE_URL`.

---

## Future Improvements

- **Auth**: JWT or session-based auth; `user_id` on sessions; “my attempts” and progress views
- **Progress / history**: List past sessions and attempts per user
- **Code execution**: Optional sandboxed run-and-test for algorithm problems
- **System design templates**: Starter prompts (e.g. “Design a URL shortener”) with requirements and hints
- **Follow-up questions**: Attach follow-ups to problems and show them after the main solution
- **PostgreSQL + migrations**: Switch `DATABASE_URL` and add Alembic (or similar) for production

---

## Why This Is Portfolio-Worthy

1. **Reflects real interviews** — Timed sessions, structured thinking (approach/solution/complexity/edge cases), and both algorithm and system design. Shows you understand the bar, not just LeetCode.
2. **Clean architecture** — Backend: routes → services → models; frontend: pages, hooks, services. Clear separation of concerns and naming. Easy to extend (e.g. add auth, new problem types).
3. **Full-stack, production-minded** — REST API, DB schema that can scale to PostgreSQL, Docker and docker-compose, env config, and documentation. Recruiters and engineers can run it and read the code without guesswork.
4. **Intentional scope** — MVP is focused: no overengineering, but the structure (auth stubbed, attempts saved, docs) makes the “next steps” obvious. Demonstrates prioritization and communication.

---

## License

See [LICENSE](LICENSE).
