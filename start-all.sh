#!/bin/bash

# Script để chạy tất cả services của JapaMon
# Backend, Frontend và Admin Dashboard

echo "🚀 Starting JapaMon Services..."
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        return 0
    else
        return 1
    fi
}

# Check ports
if check_port 3000; then
    echo -e "${YELLOW}⚠️  Port 3000 is already in use (Backend)${NC}"
fi

if check_port 3001; then
    echo -e "${YELLOW}⚠️  Port 3001 is already in use (Admin Dashboard)${NC}"
fi

# Start Backend
echo -e "${BLUE}📦 Starting Backend (NestJS)...${NC}"
cd backend
npm run start:dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
echo "   URL: http://localhost:3000"
echo ""

# Wait a bit for backend to start
sleep 3

# Start Admin Dashboard
echo -e "${BLUE}🎨 Starting Admin Dashboard (React)...${NC}"
cd ../admin-dashboard
BROWSER=none npm start > ../logs/admin-dashboard.log 2>&1 &
ADMIN_PID=$!
echo -e "${GREEN}✓ Admin Dashboard started (PID: $ADMIN_PID)${NC}"
echo "   URL: http://localhost:3001"
echo ""

# Wait a bit for admin dashboard to start
sleep 3

# Start Frontend
echo -e "${BLUE}📱 Starting Frontend (Expo)...${NC}"
cd ../frontend
npm start > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
echo "   Scan QR code with Expo Go app"
echo ""

# Create logs directory if it doesn't exist
mkdir -p ../logs

# Save PIDs to file for easy stopping
echo "$BACKEND_PID" > ../logs/backend.pid
echo "$ADMIN_PID" > ../logs/admin-dashboard.pid
echo "$FRONTEND_PID" > ../logs/frontend.pid

echo -e "${GREEN}✅ All services started!${NC}"
echo ""
echo "📋 Services:"
echo "   Backend:        http://localhost:3000"
echo "   Admin Dashboard: http://localhost:3001"
echo "   Frontend:      Expo Dev Server"
echo ""
echo "📝 Logs are in ./logs/ directory"
echo ""
echo "To stop all services, run: ./stop-all.sh"
echo "Or manually kill PIDs: $BACKEND_PID, $ADMIN_PID, $FRONTEND_PID"




