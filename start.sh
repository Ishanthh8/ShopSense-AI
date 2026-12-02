#!/usr/bin/env bash
# ShopSense AI - Start Script
set -e

# Navigate to project directory
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "=================================================="
echo " Starting ShopSense AI (E-Commerce & Bandit Platform)"
echo "=================================================="

# 1. Stop any currently running instances on ports 8000 and 5173
echo "Checking existing services..."
pkill -f "uvicorn.*main:app" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
sleep 1

# 2. Check & Setup Python Backend
echo "Verifying Backend environment..."
cd "$PROJECT_DIR/backend"

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv --system-site-packages 2>/dev/null || python3 -m venv venv
    ./venv/bin/pip install -r requirements.txt
fi

# Ensure all packages are installed
if ! ./venv/bin/python3 -c "import fastapi, uvicorn, pandas, numpy, sklearn" 2>/dev/null; then
    echo "Installing backend requirements..."
    ./venv/bin/pip install -r requirements.txt
fi

echo "Starting FastAPI Backend (Port 8000)..."
./venv/bin/python3 -m uvicorn main:app --host 127.0.0.1 --port 8000 > "$PROJECT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$PROJECT_DIR/.backend.pid"
echo "Backend started (PID: $BACKEND_PID). Log: backend.log"

# 3. Check & Setup React Frontend
cd "$PROJECT_DIR/frontend"

echo "Verifying Frontend environment..."
if [ ! -d "node_modules" ] || ! npx vite --version >/dev/null 2>&1; then
    echo "Installing frontend dependencies (npm install)..."
    rm -rf node_modules
    npm install
fi

echo "Starting React/Vite Frontend (Port 5173)..."
npm run dev -- --host 127.0.0.1 --port 5173 > "$PROJECT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$PROJECT_DIR/.frontend.pid"
echo "Frontend started (PID: $FRONTEND_PID). Log: frontend.log"

cd "$PROJECT_DIR"

# 4. Wait for services to be ready
echo "Waiting for services to initialize..."
for i in {1..20}; do
    if curl -s http://127.0.0.1:8000/api/health >/dev/null 2>&1; then
        echo "Backend is ready!"
        break
    fi
    sleep 1
done

for i in {1..20}; do
    if curl -s http://127.0.0.1:5173 >/dev/null 2>&1; then
        echo "Frontend is ready!"
        break
    fi
    sleep 1
done

echo ""
echo "=================================================="
echo " ShopSense AI is now RUNNING!"
echo " URL: http://localhost:5173"
echo " Backend API: http://127.0.0.1:8000"
echo " API Docs: http://127.0.0.1:8000/docs"
echo "=================================================="
echo "To stop the website at any time, run: ./stop.sh"
echo "=================================================="

# Open browser if on macOS
if command -v open >/dev/null 2>&1; then
    open "http://localhost:5173" 2>/dev/null || true
fi
