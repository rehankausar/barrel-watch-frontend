#!/bin/bash
# BarrelWatch — start frontend + backend together
# Usage: ./start.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_DIR="$SCRIPT_DIR/../barrelwatch-api"
FRONTEND_DIR="$SCRIPT_DIR"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

cleanup() {
  echo -e "\n${RED}Stopping...${NC}"
  kill "$BACKEND_PID" 2>/dev/null || true
  exit 0
}
trap cleanup SIGINT SIGTERM

# Start Laravel backend
if [ ! -d "$API_DIR" ]; then
  echo -e "${RED}Backend not found at $API_DIR${NC}"
  exit 1
fi

echo -e "${YELLOW}Starting Laravel API → http://localhost:8000${NC}"
cd "$API_DIR" && php artisan serve --host=127.0.0.1 --port=8000 &> /tmp/barrelwatch-api.log &
BACKEND_PID=$!

# Wait for backend to be ready
for i in $(seq 1 10); do
  if curl -s http://localhost:8000/api/v1/countries > /dev/null 2>&1; then
    echo -e "${GREEN}API ready.${NC}"
    break
  fi
  sleep 1
done

# Start Vite frontend (foreground — keeps terminal alive)
echo -e "${YELLOW}Starting Vite frontend → http://localhost:5173${NC}"
cd "$FRONTEND_DIR" && npm run dev

cleanup
