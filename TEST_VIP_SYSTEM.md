# 🧪 Test Plan cho VIP Payment System

## ✅ Pre-Test Checklist

### Backend
- [x] Database schema updated với VIP fields
- [x] Prisma client regenerated
- [x] VIP services implemented
- [x] VIP controllers implemented
- [x] Admin endpoints implemented
- [x] Energy service updated cho VIP unlimited energy

### Frontend
- [x] VipScreen component created
- [x] VIP service với API calls
- [x] ProfileScreen updated với VIP badge
- [x] HomeScreen updated với VIP badge
- [x] Navigation updated
- [x] API helper created

---

## 🧪 Test Cases

### 1. Backend API Tests

#### Test 1.1: Get VIP Plans
```bash
# Start backend first
cd backend && npm run start:dev

# In another terminal, test endpoint (requires auth token)
curl -X GET http://localhost:3000/vip/plans \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
[
  {
    "id": "monthly",
    "name": "Monthly VIP",
    "price": 9.99,
    "duration": 30,
    "features": [...]
  },
  {
    "id": "yearly",
    "name": "Yearly VIP",
    "price": 99.99,
    "duration": 365,
    "features": [...]
  },
  {
    "id": "lifetime",
    "name": "Lifetime VIP",
    "price": 499.99,
    "duration": null,
    "features": [...]
  }
]
```

#### Test 1.2: Get VIP Status (User)
```bash
curl -X GET http://localhost:3000/vip/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "isVip": false,
  "vipExpiresAt": null,
  "vipPlan": null,
  "daysRemaining": null
}
```

#### Test 1.3: Mock Payment (Development)
```bash
curl -X POST http://localhost:3000/vip/payment/mock \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"planId": "monthly"}'
```

**Expected Response:**
```json
{
  "success": true,
  "vipStatus": {
    "isVip": true,
    "vipExpiresAt": "2024-01-15T10:00:00.000Z",
    "vipPlan": "monthly",
    "daysRemaining": 30
  }
}
```

#### Test 1.4: Get VIP Benefits
```bash
curl -X GET http://localhost:3000/vip/benefits \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Response:**
```json
{
  "unlimitedEnergy": true,
  "unlockAllJapamons": true,
  "prioritySupport": true,
  "advancedStatistics": true,
  "adFree": true,
  "exclusiveBadge": true
}
```

#### Test 1.5: Admin - Get VIP Users
```bash
curl -X GET http://localhost:3000/admin/vip-users \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Test 1.6: Admin - Get VIP Statistics
```bash
curl -X GET http://localhost:3000/admin/vip-statistics \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Test 1.7: Admin - Activate VIP for User
```bash
curl -X POST http://localhost:3000/admin/vip/activate \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "plan": "monthly",
    "duration": 30
  }'
```

---

### 2. Frontend Tests

#### Test 2.1: Navigate to VIP Screen
1. Login vào app
2. Go to Profile → Click "Upgrade to VIP"
3. **Expected**: VipScreen hiển thị với 3 plans

#### Test 2.2: View VIP Plans
1. Open VipScreen
2. **Expected**: 
   - 3 plans hiển thị (Monthly, Yearly, Lifetime)
   - Mỗi plan có price, features list
   - "Select Plan" button cho mỗi plan

#### Test 2.3: Mock Payment Flow
1. Open VipScreen
2. Click "Select Plan" cho Monthly VIP
3. Click "Purchase with Mock Payment" (nếu có)
4. **Expected**:
   - Loading state hiển thị
   - Success message
   - VIP status updated
   - Redirect về Profile hoặc show success

#### Test 2.4: VIP Badge Display
1. After activating VIP
2. Go to Profile screen
3. **Expected**: 
   - VIP badge hiển thị với "💎 VIP Member"
   - Days remaining hiển thị
4. Go to Home screen
5. **Expected**: VIP badge trong header

#### Test 2.5: VIP Status Check
1. After activating VIP
2. Refresh app
3. **Expected**: VIP status vẫn còn (persisted)

#### Test 2.6: Cancel VIP
1. Open VipScreen khi đã có VIP
2. Click "Cancel VIP"
3. **Expected**: 
   - Confirmation dialog
   - VIP cancelled
   - Badge removed

---

### 3. Energy System Test

#### Test 3.1: Unlimited Energy for VIP
1. Activate VIP
2. Use energy (battle, study, etc.)
3. Check energy value
4. **Expected**: Energy luôn = maxEnergy (unlimited)

#### Test 3.2: Energy Regeneration for Non-VIP
1. Use energy (không có VIP)
2. Wait for regeneration
3. **Expected**: Energy tăng theo time-based regeneration

---

### 4. Admin Dashboard Tests

#### Test 4.1: View VIP Management
1. Login vào Admin Dashboard
2. Navigate to "Quản lý VIP"
3. **Expected**: 
   - VIP statistics cards
   - VIP users table
   - Payment history table

#### Test 4.2: Manual VIP Activation
1. In Admin Dashboard → VIP Management
2. Click "Activate VIP" cho một user
3. Fill form (user ID, plan, duration)
4. Submit
5. **Expected**: VIP activated, table updated

#### Test 4.3: View VIP Statistics
1. In Admin Dashboard → VIP Management
2. **Expected**: 
   - Total VIP users count
   - Active/Expired breakdown
   - Revenue statistics
   - Plan distribution

---

## 🐛 Common Issues & Solutions

### Issue 1: "Cannot find module './api'"
**Solution**: Đảm bảo file `frontend/src/services/api.ts` tồn tại

### Issue 2: "isVip does not exist on User type"
**Solution**: 
1. Regenerate Prisma client: `cd backend && npx prisma generate`
2. Restart backend server

### Issue 3: "401 Unauthorized" khi call VIP APIs
**Solution**: 
1. Check token có được set trong api instance
2. Verify token trong AuthContext
3. Check backend JWT guard

### Issue 4: VIP badge không hiển thị
**Solution**:
1. Check `vipStatus` state trong ProfileScreen/HomeScreen
2. Verify `loadVipStatus()` được gọi
3. Check API response format

### Issue 5: Mock payment không hoạt động
**Solution**:
1. Check backend `VipPaymentService.handleMockPayment()`
2. Verify plan ID đúng format
3. Check database connection

---

## 📝 Test Script

### Quick Test Script
```bash
#!/bin/bash

# 1. Start Backend
echo "Starting backend..."
cd backend && npm run start:dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# 2. Test VIP Plans Endpoint
echo "Testing VIP Plans endpoint..."
curl -X GET http://localhost:3000/vip/plans \
  -H "Authorization: Bearer YOUR_TOKEN" \
  | jq .

# 3. Test Mock Payment
echo "Testing Mock Payment..."
curl -X POST http://localhost:3000/vip/payment/mock \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"planId": "monthly"}' \
  | jq .

# 4. Test VIP Status
echo "Testing VIP Status..."
curl -X GET http://localhost:3000/vip/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  | jq .

# Cleanup
kill $BACKEND_PID
```

---

## ✅ Success Criteria

- [ ] Backend compiles without errors
- [ ] All VIP API endpoints respond correctly
- [ ] Mock payment activates VIP successfully
- [ ] VIP badge displays in ProfileScreen và HomeScreen
- [ ] VIP users have unlimited energy
- [ ] Admin Dashboard shows VIP statistics
- [ ] Admin can manually activate/deactivate VIP
- [ ] Frontend navigation works correctly
- [ ] VIP status persists after app restart

---

## 🚀 Next Steps After Testing

1. **Fix any bugs found**
2. **Test Stripe integration** (if configured)
3. **Test expiration logic** (set short expiration time)
4. **Test edge cases**:
   - Multiple purchases
   - Expired VIP renewal
   - Cancel và reactivate
5. **Performance testing**:
   - Load VIP users list
   - Payment history pagination
6. **Security testing**:
   - Unauthorized access attempts
   - Invalid payment data
   - SQL injection attempts
