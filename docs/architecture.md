# Onsite — Architecture

## Overview

Onsite is a full-stack technical interview simulation platform. The system is designed for clarity and future scaling: REST API, layered backend, and a React SPA that consumes it.

## High-Level Diagram

```
┌─────────────┐     REST      ┌─────────────┐     SQLAlchemy     ┌──────────┐
│   React     │ ◄──────────►  │   FastAPI   │ ◄───────────────►  │ SQLite   │
│   (Vite)    │   /api/*      │   backend   │                    │ (→ PG)   │
└─────────────┘               └─────────────┘                    └──────────┘
```

- **Frontend**: React 18, Vite, React Router. Interview-focused UI: problem list, problem detail, timed session with approach/solution/complexity/edge-cases.
- **Backend**: FastAPI. API routes → services → SQLAlchemy models. SQLite for local/dev; schema is written so PostgreSQL can be swapped via `DATABASE_URL`.
- **Database**: Single SQLite file for MVP. No separate DB container in docker-compose; backend owns the file. For production, add a Postgres service and point `DATABASE_URL` at it.

## Backend Structure

```
backend/
  app/
    api/routes/       # HTTP handlers; thin layer, delegate to services
    models/           # SQLAlchemy ORM (Problem, InterviewSession, InterviewAttempt)
    schemas/          # Pydantic request/response models
    services/         # Business logic (problem_service, interview_service)
    db/               # Session, engine, Base; init_db
    main.py           # FastAPI app, CORS, router, lifespan (init_db)
  requirements.txt
  Dockerfile
```

- **Routes** validate input via Pydantic, call services, return schemas. No business logic in routes.
- **Services** perform CRUD and session/attempt lifecycle. They take a `Session` and return domain or schema objects.
- **Models** define tables. `Problem` supports both algorithm and system_design; `InterviewSession` and `InterviewAttempt` are 1:1 per session.

## Frontend Structure

```
frontend/
  src/
    components/      # Layout, shared UI
    pages/            # ProblemList, ProblemDetail, InterviewSession
    hooks/            # useProblems, useTimer
    services/         # api.js (fetch wrapper, endpoints)
    styles/           # index.css (globals), *.module.css (per-component)
  index.html
  vite.config.js      # Proxy /api to backend in dev
  package.json
  Dockerfile          # Build → nginx serve + proxy /api to backend
```

- **Pages** are route targets; they use hooks and services to load/update data.
- **api.js** centralizes base URL and request/response handling. In dev, Vite proxies `/api` to the backend; in Docker, nginx proxies to the backend service.

## Data Model

- **problems**: type (algorithm | system_design), title, slug, difficulty, pattern, expected_minutes, description/examples/constraints (algorithm), requirements/scope_constraints (system_design).
- **interview_sessions**: problem_id, started_at, ended_at, time_limit_minutes. (TODO: user_id when auth exists.)
- **interview_attempts**: session_id (unique), approach, solution, complexity_analysis, edge_cases; updated as the user types (debounced save).

## Configuration

- **Backend**: `API_HOST`, `API_PORT`, `DATABASE_URL`. Optional later: `JWT_*` for auth.
- **Frontend**: `VITE_API_BASE_URL` only needed when the app is not served behind the same host that proxies `/api` (e.g. standalone SPA hitting a different API origin).

## Security and Auth (MVP / Future)

- **MVP**: No authentication. Sessions and attempts are anonymous; suitable for local/demo.
- **Future**: Add JWT (or session) auth, `user_id` on sessions, and scope API so users only see their own data. CORS and `VITE_API_BASE_URL` already support a separate API origin.

## Scaling Notes

- **DB**: Switch `DATABASE_URL` to PostgreSQL; add Alembic (or similar) for migrations. Schema is intentionally compatible.
- **API**: Stateless; can run multiple FastAPI workers behind a reverse proxy.
- **Frontend**: Static build; cacheable. Nginx (or any static host) can serve it and proxy `/api` to the backend.
