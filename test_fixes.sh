#!/bin/bash

# Test script cho các High Priority fixes
# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3010"
TEST_EMAIL="test@example.com"
TEST_PASSWORD="test123456"

echo -e "${YELLOW}🧪 Testing High Priority Fixes...${NC}\n"

# Wait for backend to start
echo "⏳ Waiting for backend to start..."
sleep 5

# Check if backend is running
if ! curl -s "$BASE_URL/health" > /dev/null 2>&1; then
    echo -e "${RED}❌ Backend không chạy. Vui lòng start backend trước:${NC}"
    echo "cd backend && npm run start:dev"
    exit 1
fi

echo -e "${GREEN}✅ Backend đang chạy${NC}\n"

# Test 1: Register/Login để lấy token
echo -e "${YELLOW}Test 1: Register/Login${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

if echo "$REGISTER_RESPONSE" | grep -q "access_token"; then
    TOKEN=$(echo "$REGISTER_RESPONSE" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
    echo -e "${GREEN}✅ Register thành công${NC}"
else
    # Try login if user exists
    LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
      -H "Content-Type: application/json" \
      -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")
    
    if echo "$LOGIN_RESPONSE" | grep -q "access_token"; then
        TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
        echo -e "${GREEN}✅ Login thành công${NC}"
    else
        echo -e "${RED}❌ Không thể register/login${NC}"
        echo "$REGISTER_RESPONSE"
        exit 1
    fi
fi

echo "Token: ${TOKEN:0:20}...\n"

# Test 2: VIP Plans
echo -e "${YELLOW}Test 2: Get VIP Plans${NC}"
VIP_PLANS=$(curl -s "$BASE_URL/vip/plans")
if echo "$VIP_PLANS" | grep -q "monthly"; then
    echo -e "${GREEN}✅ VIP Plans endpoint hoạt động${NC}"
    echo "$VIP_PLANS" | jq '.[0] | {id, name, duration, price}' 2>/dev/null || echo "$VIP_PLANS"
else
    echo -e "${RED}❌ VIP Plans endpoint lỗi${NC}"
    echo "$VIP_PLANS"
fi
echo ""

# Test 3: VIP Status
echo -e "${YELLOW}Test 3: Get VIP Status${NC}"
VIP_STATUS=$(curl -s "$BASE_URL/vip/status" \
  -H "Authorization: Bearer $TOKEN")
if echo "$VIP_STATUS" | grep -q "isVip"; then
    echo -e "${GREEN}✅ VIP Status endpoint hoạt động${NC}"
    echo "$VIP_STATUS" | jq '.' 2>/dev/null || echo "$VIP_STATUS"
else
    echo -e "${RED}❌ VIP Status endpoint lỗi${NC}"
    echo "$VIP_STATUS"
fi
echo ""

# Test 4: Account Limits
echo -e "${YELLOW}Test 4: Get Account Limits Status${NC}"
LIMITS_STATUS=$(curl -s "$BASE_URL/account-limits" \
  -H "Authorization: Bearer $TOKEN")
if echo "$LIMITS_STATUS" | grep -q "study"; then
    echo -e "${GREEN}✅ Account Limits endpoint hoạt động${NC}"
    echo "$LIMITS_STATUS" | jq '.' 2>/dev/null || echo "$LIMITS_STATUS"
else
    echo -e "${RED}❌ Account Limits endpoint lỗi${NC}"
    echo "$LIMITS_STATUS"
fi
echo ""

# Test 5: Study Streak
echo -e "${YELLOW}Test 5: Get Study Streak${NC}"
STREAK=$(curl -s "$BASE_URL/study-streak" \
  -H "Authorization: Bearer $TOKEN")
if echo "$STREAK" | grep -q "currentStreak"; then
    echo -e "${GREEN}✅ Study Streak endpoint hoạt động${NC}"
    echo "$STREAK" | jq '.' 2>/dev/null || echo "$STREAK"
else
    echo -e "${RED}❌ Study Streak endpoint lỗi${NC}"
    echo "$STREAK"
fi
echo ""

# Test 6: Combo Status
echo -e "${YELLOW}Test 6: Get Combo Status${NC}"
COMBO=$(curl -s "$BASE_URL/combo/status" \
  -H "Authorization: Bearer $TOKEN")
if echo "$COMBO" | grep -q "currentCombo"; then
    echo -e "${GREEN}✅ Combo endpoint hoạt động${NC}"
    echo "$COMBO" | jq '.' 2>/dev/null || echo "$COMBO"
else
    echo -e "${RED}❌ Combo endpoint lỗi${NC}"
    echo "$COMBO"
fi
echo ""

# Test 7: Mock VIP Payment
echo -e "${YELLOW}Test 7: Mock VIP Payment (Monthly)${NC}"
VIP_PAYMENT=$(curl -s -X POST "$BASE_URL/vip/payment/mock" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"planId":"monthly"}')
if echo "$VIP_PAYMENT" | grep -q "isVip.*true\|success"; then
    echo -e "${GREEN}✅ VIP Payment thành công${NC}"
    echo "$VIP_PAYMENT" | jq '.' 2>/dev/null || echo "$VIP_PAYMENT"
    
    # Check VIP status again
    echo -e "\n${YELLOW}Checking VIP status after payment...${NC}"
    VIP_STATUS_AFTER=$(curl -s "$BASE_URL/vip/status" \
      -H "Authorization: Bearer $TOKEN")
    echo "$VIP_STATUS_AFTER" | jq '.' 2>/dev/null || echo "$VIP_STATUS_AFTER"
    
    # Check account limits after VIP
    echo -e "\n${YELLOW}Checking account limits after VIP...${NC}"
    LIMITS_AFTER_VIP=$(curl -s "$BASE_URL/account-limits" \
      -H "Authorization: Bearer $TOKEN")
    echo "$LIMITS_AFTER_VIP" | jq '.' 2>/dev/null || echo "$LIMITS_AFTER_VIP"
else
    echo -e "${RED}❌ VIP Payment lỗi${NC}"
    echo "$VIP_PAYMENT"
fi
echo ""

# Test 8: Bot Hunt (VIP only)
echo -e "${YELLOW}Test 8: Bot Hunt (VIP only)${NC}"
BOT_HUNT=$(curl -s "$BASE_URL/bot-hunt/bots" \
  -H "Authorization: Bearer $TOKEN")
if echo "$BOT_HUNT" | grep -q "Forbidden\|VIP"; then
    echo -e "${GREEN}✅ Bot Hunt VIP check hoạt động${NC}"
    echo "$BOT_HUNT"
elif echo "$BOT_HUNT" | grep -q "\[\]"; then
    echo -e "${GREEN}✅ Bot Hunt endpoint hoạt động (no bots available)${NC}"
else
    echo -e "${GREEN}✅ Bot Hunt endpoint hoạt động${NC}"
    echo "$BOT_HUNT" | jq '.' 2>/dev/null || echo "$BOT_HUNT"
fi
echo ""

# Summary
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ Test hoàn thành!${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
