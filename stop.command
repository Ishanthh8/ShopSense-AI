#!/usr/bin/env bash
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
"$PROJECT_DIR/stop.sh"
read -p "Press [Enter] to close this window..."
