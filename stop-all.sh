#!/bin/bash

# Script để dừng tất cả services của JapaMon

echo "🛑 Stopping JapaMon Services..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

# Stop Backend
if [ -f logs/backend.pid ]; then
    BACKEND_PID=$(cat logs/backend.pid)
    if ps -p $BACKEND_PID > /dev/null 2>&1; then
        kill $BACKEND_PID
        echo -e "${GREEN}✓ Backend stopped (PID: $BACKEND_PID)${NC}"
    else
        echo "Backend process not found"
    fi
    rm logs/backend.pid
else
    echo "Backend PID file not found"
fi

# Stop Admin Dashboard
if [ -f logs/admin-dashboard.pid ]; then
    ADMIN_PID=$(cat logs/admin-dashboard.pid)
    if ps -p $ADMIN_PID > /dev/null 2>&1; then
        kill $ADMIN_PID
        echo -e "${GREEN}✓ Admin Dashboard stopped (PID: $ADMIN_PID)${NC}"
    else
        echo "Admin Dashboard process not found"
    fi
    rm logs/admin-dashboard.pid
else
    echo "Admin Dashboard PID file not found"
fi

# Stop Frontend
if [ -f logs/frontend.pid ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    if ps -p $FRONTEND_PID > /dev/null 2>&1; then
        kill $FRONTEND_PID
        echo -e "${GREEN}✓ Frontend stopped (PID: $FRONTEND_PID)${NC}"
    else
        echo "Frontend process not found"
    fi
    rm logs/frontend.pid
else
    echo "Frontend PID file not found"
fi

# Also kill any processes on the ports
echo ""
echo "Checking for processes on ports..."

# Kill processes on port 3000 (Backend)
if lsof -ti:3000 > /dev/null 2>&1; then
    lsof -ti:3000 | xargs kill -9
    echo -e "${GREEN}✓ Killed process on port 3000${NC}"
fi

# Kill processes on port 3001 (Admin Dashboard)
if lsof -ti:3001 > /dev/null 2>&1; then
    lsof -ti:3001 | xargs kill -9
    echo -e "${GREEN}✓ Killed process on port 3001${NC}"
fi

# Kill Expo processes
pkill -f "expo start" 2>/dev/null && echo -e "${GREEN}✓ Killed Expo processes${NC}"

echo ""
echo -e "${GREEN}✅ All services stopped!${NC}"




