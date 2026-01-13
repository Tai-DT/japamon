# 💎 Hệ Thống Thanh Toán VIP - JapaMon

## 📋 Tổng Quan

Hệ thống VIP cho phép người dùng mua gói VIP để mở khóa các tính năng premium:
- **Unlimited Energy**: VIP users có unlimited energy
- **Unlock All Japamons**: Mở khóa tất cả Japamons
- **Priority Support**: Hỗ trợ ưu tiên
- **Advanced Statistics**: Thống kê nâng cao
- **Ad-free Experience**: Trải nghiệm không quảng cáo
- **Exclusive VIP Badge**: Badge VIP độc quyền

---

## 🎯 VIP Plans

### 1. **Monthly VIP** - $9.99/tháng
- Duration: 30 days
- Price: $9.99
- Features: All basic VIP features

### 2. **Yearly VIP** - $99.99/năm
- Duration: 365 days
- Price: $99.99 (save ~17%)
- Features: All monthly features + early access

### 3. **Lifetime VIP** - $499.99
- Duration: Lifetime (~274 years)
- Price: $499.99
- Features: All features + lifetime access + VIP support forever

---

## 🗄️ Database Schema

### User Model Updates
```prisma
model User {
  // ... existing fields
  
  // VIP Fields
  isVip            Boolean   @default(false) @map("is_vip")
  vipExpiresAt     DateTime? @map("vip_expires_at")
  vipPlan          String?   @map("vip_plan") // "monthly", "yearly", "lifetime"
  vipLevel         Int       @default(0) @map("vip_level") // 0=free, 1=vip
  
  vipPayments      VipPayment[]
}
```

### VipPayment Model
```prisma
model VipPayment {
  id            Int       @id @default(autoincrement())
  userId        Int       @map("user_id")
  plan          String    // "monthly", "yearly", "lifetime"
  amount        Int       // Amount in cents
  currency      String    @default("usd")
  paymentMethod String    @map("payment_method") // "stripe", "mock", "admin"
  paymentId     String?   @map("payment_id")
  status        String    @default("pending") // pending, completed, failed, refunded
  vipExpiresAt  DateTime? @map("vip_expires_at")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 🔌 API Endpoints

### User Endpoints (Protected by JwtAuthGuard)

#### `GET /vip/plans`
Get all available VIP plans.

**Response:**
```json
[
  {
    "id": "monthly",
    "name": "VIP Monthly",
    "duration": 30,
    "price": 999,
    "priceDisplay": "$9.99",
    "features": [...]
  },
  ...
]
```

#### `GET /vip/plans/:planId`
Get specific VIP plan details.

#### `GET /vip/status`
Get user's VIP status.

**Response:**
```json
{
  "isVip": true,
  "vipExpiresAt": "2024-12-31T23:59:59Z",
  "vipPlan": "monthly",
  "daysRemaining": 15
}
```

#### `GET /vip/benefits`
Get VIP benefits for current user.

**Response:**
```json
{
  "hasVip": true,
  "benefits": [
    "Unlimited energy",
    "Unlock all Japamons",
    ...
  ],
  "currentPlan": "monthly"
}
```

#### `POST /vip/purchase`
Create checkout session for VIP purchase.

**Request:**
```json
{
  "planId": "monthly"
}
```

**Response:**
```json
{
  "sessionId": "cs_test_...",
  "url": "https://checkout.stripe.com/...",
  "isMock": false
}
```

#### `POST /vip/payment/mock`
Handle mock payment (for development).

**Request:**
```json
{
  "planId": "monthly"
}
```

**Response:**
```json
{
  "success": true,
  "vipStatus": {
    "isVip": true,
    "vipExpiresAt": "2024-12-31T23:59:59Z",
    "vipPlan": "monthly"
  }
}
```

#### `GET /vip/payments`
Get user's payment history.

#### `POST /vip/cancel`
Cancel VIP (user request).

#### `POST /vip/webhook`
Stripe webhook for VIP payments (no auth required).

---

### Admin Endpoints (Protected by JwtAuthGuard)

#### `GET /admin/vip-users`
Get all VIP users.

#### `GET /admin/vip-statistics`
Get VIP statistics.

**Response:**
```json
{
  "totalVipUsers": 150,
  "activeVips": 120,
  "expiredVips": 30,
  "byPlan": {
    "monthly": 80,
    "yearly": 30,
    "lifetime": 10
  },
  "totalRevenue": 5000000,
  "totalPayments": 500,
  "averageRevenue": 10000
}
```

#### `GET /admin/vip-payments`
Get all VIP payments.

#### `POST /admin/vip/activate`
Activate VIP for user (admin only).

**Request:**
```json
{
  "userId": 123,
  "planId": "monthly",
  "days": 30
}
```

#### `POST /admin/vip/deactivate`
Deactivate VIP for user (admin only).

**Request:**
```json
{
  "userId": 123
}
```

---

## 🔧 Services

### VipService
- `getVipPlans()`: Get all VIP plans
- `getVipPlan(planId)`: Get specific plan
- `checkVipStatus(userId)`: Check if user has active VIP
- `activateVip(userId, planId, paymentId, paymentMethod)`: Activate VIP
- `getPaymentHistory(userId)`: Get payment history
- `getVipBenefits(userId)`: Get VIP benefits
- `cancelVip(userId)`: Cancel VIP
- `checkExpiredVips()`: Check and update expired VIPs (cron job)

### VipPaymentService
- `createVipCheckoutSession(userId, planId)`: Create Stripe checkout session
- `handleMockPayment(userId, planId)`: Handle mock payment
- `handleVipWebhook(signature, payload)`: Handle Stripe webhook

---

## 🎮 VIP Benefits Integration

### Energy Service
VIP users have **unlimited energy**:
```typescript
// In EnergyService.calculateRegeneratedEnergy()
if (user.isVip && user.vipExpiresAt && user.vipExpiresAt > new Date()) {
  return user.maxEnergy; // Always return max for VIP
}
```

### Other Services
- **Japamons Service**: VIP users can unlock all Japamons
- **Analytics Service**: VIP users get advanced statistics
- **Battles Service**: VIP users get priority matchmaking

---

## 💳 Payment Processing

### Stripe Integration
1. User clicks "Purchase VIP"
2. Frontend calls `POST /vip/purchase` with `planId`
3. Backend creates Stripe checkout session
4. User redirected to Stripe checkout
5. After payment, Stripe sends webhook to `POST /vip/webhook`
6. Backend activates VIP for user

### Mock Payment (Development)
- If Stripe is not configured, returns mock payment URL
- Frontend calls `POST /vip/payment/mock` to activate VIP
- Useful for testing without Stripe

---

## 📊 Admin Dashboard

### Features
- View all VIP users
- View VIP statistics (total users, revenue, etc.)
- View payment history
- Activate/deactivate VIP for users manually
- Filter by plan, status, expiration date

### UI Components
- `VipManagement.tsx`: Main VIP management component
- Statistics cards
- VIP users table
- Payment history table
- Activate VIP modal

---

## 🚀 Frontend Integration

### VIP Purchase Flow
1. User navigates to VIP screen
2. Sees available plans with features
3. Clicks "Purchase" on desired plan
4. Redirected to Stripe checkout (or mock payment)
5. After payment, VIP is activated
6. User sees VIP badge and benefits

### VIP Status Display
- Show VIP badge if user has active VIP
- Display days remaining
- Show VIP benefits list
- Allow cancellation

---

## 🔐 Security

- All endpoints protected by `JwtAuthGuard`
- Admin endpoints require admin token
- Stripe webhook signature verification
- Payment ID validation
- User ownership checks

---

## 📝 Environment Variables

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Frontend URL (for redirects)
FRONTEND_URL=http://localhost:19006
```

---

## 🧪 Testing

### Mock Payment Flow
1. Set `STRIPE_SECRET_KEY` to invalid value
2. Purchase VIP → Returns mock URL
3. Call `POST /vip/payment/mock` → VIP activated

### Stripe Test Mode
1. Use Stripe test keys
2. Use test card: `4242 4242 4242 4242`
3. Complete checkout → Webhook activates VIP

---

## 📈 Future Enhancements

- [ ] VIP subscription auto-renewal
- [ ] VIP gift cards
- [ ] VIP referral program
- [ ] VIP-only events/challenges
- [ ] VIP priority customer support
- [ ] VIP analytics dashboard
- [ ] VIP badge customization
- [ ] VIP exclusive Japamons

---

## ✅ Checklist

- [x] Database schema (User + VipPayment models)
- [x] VIP Service (management, expiration check)
- [x] VIP Payment Service (Stripe + mock)
- [x] VIP Controller (API endpoints)
- [x] Admin Service (VIP management)
- [x] Admin Controller (VIP admin endpoints)
- [x] Energy Service integration (unlimited energy for VIP)
- [x] Admin Dashboard UI (VipManagement component)
- [ ] Frontend UI (VIP purchase screen)
- [ ] Frontend VIP status display
- [ ] Frontend VIP benefits screen

---

## 📚 Usage Examples

### Check VIP Status
```typescript
const status = await vipService.checkVipStatus(userId);
if (status.isVip) {
  console.log(`VIP expires in ${status.daysRemaining} days`);
}
```

### Activate VIP (Admin)
```typescript
await adminService.activateVipForUser(userId, 'monthly', 30);
```

### Purchase VIP (User)
```typescript
const session = await vipPaymentService.createVipCheckoutSession(userId, 'monthly');
// Redirect user to session.url
```

---

## 🐛 Troubleshooting

### VIP Not Activating
- Check Stripe webhook configuration
- Verify webhook signature
- Check payment status in database
- Review server logs

### VIP Expired But Still Active
- Run `checkExpiredVips()` manually
- Check `vipExpiresAt` field
- Verify timezone settings

### Mock Payment Not Working
- Ensure Stripe key is invalid/missing
- Check `isMock` flag in response
- Verify frontend calls correct endpoint

---

## 📞 Support

For issues or questions:
1. Check server logs
2. Review payment records in admin dashboard
3. Verify Stripe dashboard for payment status
4. Contact support with payment ID
