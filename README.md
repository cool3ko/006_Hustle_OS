# Hustle OS

An all-in-one productivity app for students and side-hustlers: tasks, calendar, habits,
personal finance and a gamified "Hustle Score", in one dashboard.

![Hustle OS dashboard](docs/dashboard.jpg)

| Tasks (board view) | Habit tracker | Financial dashboard |
|---|---|---|
| ![Tasks](docs/tasks.jpg) | ![Habits](docs/habits.jpg) | ![Finance](docs/finance.jpg) |

## Features

- **Accounts:** register and log in with JWT authentication (access + refresh tokens).
- **Task manager:** create, edit and delete tasks with priorities, due dates and
  categories; switch between a Kanban board and a list; filter and search.
- **Smart prioritisation:** open tasks are ranked by priority and how close their deadline
  is, and the engine finds free slots in your working day to schedule them in.
- **Calendar:** month view of scheduled tasks, with a modal to schedule new ones.
- **Habit tracker:** daily and weekly habits, one-click "done today", completion stats.
- **Financial dashboard:** income and expense tracking by category, monthly summary,
  and savings goals with progress bars.
- **Hustle Score:** earn XP for completing tasks and habits, and level up.

## Architecture

```
frontend/      React 19 (Create React App) — dashboard UI, talks to the API with JWT
backend/       Django 5 + Django REST Framework — apps: accounts, task, habits, finance
task-engine/   Python microservice for task ranking + schedule suggestions
               (gRPC on :50051 for the backend, FastAPI REST on :8001)
```

The task engine was extracted from the Django backend into its own service. The backend
calls it over gRPC, and **falls back to the original in-process algorithm** if the
service is unreachable, so the app keeps working without it.

## Running locally

**Quick start** (backend + frontend, and the task engine if its venv exists):

```bash
# one-time setup
cd backend && python3.11 -m venv venv && ./venv/bin/pip install -r requirements.txt && cd ..
cd frontend && npm install && cd ..

./dev.sh
```

Then open http://localhost:3000 and register an account. Optional: set up the task
engine as described in [`task-engine/README.md`](task-engine/README.md).

**With Docker:** `docker compose up` runs the backend and the task engine together.

Configuration lives in `backend/.env` (see [`backend/.env.example`](backend/.env.example)).
Locally it uses SQLite; in production it reads `DATABASE_URL` (PostgreSQL).

## Tests

```bash
cd backend && ./venv/bin/python3.11 manage.py test        # Django API tests
cd task-engine && ./venv/bin/python -m unittest discover  # ranking/scheduling engine
cd frontend && CI=true npm test                            # React
```

## Deployment

- **Backend:** Railway, built from the root `Dockerfile` (gunicorn).
- **Frontend:** Vercel (`frontend/vercel.json`), pointed at the API with `REACT_APP_API_URL`.

## Roadmap

- **HustleBot:** an AI assistant that suggests what to do next based on your workload
- Natural-language task entry and an auto-generated daily plan
- Weekly and monthly productivity reports, streaks
- Google Calendar sync
- Mobile app (React Native)
