#!/bin/bash
# Start Hustle OS — backend + frontend

export PATH="/opt/homebrew/bin:$PATH"

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"
TASK_ENGINE_DIR="$PROJECT_DIR/task-engine"
VENV_PYTHON="$BACKEND_DIR/venv/bin/python3.11"
TASK_ENGINE_PYTHON="$TASK_ENGINE_DIR/venv/bin/python"

echo "Starting Hustle OS..."

# Start task-engine microservice, if its venv is set up (see task-engine/README.md)
TASK_ENGINE_PID=""
if [ -x "$TASK_ENGINE_PYTHON" ]; then
  echo "[task-engine] Starting on grpc://localhost:50051 and http://localhost:8001"
  export TASK_ENGINE_GRPC_ADDR="localhost:50051"
  (cd "$TASK_ENGINE_DIR" && "$TASK_ENGINE_PYTHON" main.py) &
  TASK_ENGINE_PID=$!
else
  echo "[task-engine] venv not found, skipping (backend will use its local fallback). See task-engine/README.md."
fi

# Run backend migrations (safe to run every time)
echo "[backend] Running migrations..."
"$VENV_PYTHON" "$BACKEND_DIR/manage.py" migrate --run-syncdb

# Start backend in background
echo "[backend] Starting Django on http://localhost:8000"
"$VENV_PYTHON" "$BACKEND_DIR/manage.py" runserver &
BACKEND_PID=$!

# Start frontend
echo "[frontend] Starting React on http://localhost:3000"
cd "$FRONTEND_DIR" && npm start &
FRONTEND_PID=$!

echo ""
echo "Hustle OS is running!"
echo "  Frontend:    http://localhost:3000"
echo "  Backend:     http://localhost:8000"
echo "  Admin:       http://localhost:8000/admin"
if [ -n "$TASK_ENGINE_PID" ]; then
  echo "  Task engine: http://localhost:8001 (REST) / localhost:50051 (gRPC)"
fi
echo ""
echo "Press Ctrl+C to stop all servers."

# Wait and clean up
trap "kill $BACKEND_PID $FRONTEND_PID $TASK_ENGINE_PID 2>/dev/null; exit 0" INT TERM
wait
