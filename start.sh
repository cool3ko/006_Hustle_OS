#!/bin/bash
# Start Hustle OS — backend + frontend

export PATH="/opt/homebrew/bin:$PATH"

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"
VENV_PYTHON="$BACKEND_DIR/venv/bin/python3.11"

echo "Starting Hustle OS..."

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
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  Admin:    http://localhost:8000/admin"
echo ""
echo "Press Ctrl+C to stop both servers."

# Wait and clean up
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
