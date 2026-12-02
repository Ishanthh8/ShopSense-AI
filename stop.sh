#!/usr/bin/env bash
# ShopSense AI - Stop Script

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "=================================================="
echo " Stopping ShopSense AI Services..."
echo "=================================================="

# 1. Kill recorded PIDs
pkill -f "uvicorn.*main:app" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# 2. Ensure ports are freed
echo "Cleaning up ports 8000 and 5173..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true

sleep 1

echo "=================================================="
echo " ShopSense AI has been completely STOPPED."
echo " Ports 8000 and 5173 are now free."
echo "=================================================="
