# 🌍 Battle Environments System - Pokemon-like Logic

## Tổng Quan

Hệ thống môi trường battle với logic giống Pokemon, bao gồm:
- **Element Advantages/Disadvantages** (Type effectiveness)
- **Environment Effects** (Terrain buffs/debuffs)
- **Damage Calculation** với multipliers

---

## 🎮 Element System

### Elements Hiện Có:
- **Fire** (Hỏa)
- **Water** (Thủy)
- **Grass** (Thảo)
- **Electric** (Điện)

### Element Advantages (Giống Pokemon):

| Attacker → Defender | Fire | Water | Grass | Electric |
|---------------------|------|-------|-------|----------|
| **Fire**            | 0.5x | 0.5x  | **2.0x** | 1.0x |
| **Water**           | **2.0x** | 0.5x | 0.5x | 0.5x |
| **Grass**           | 0.5x | **2.0x** | 0.5x | 1.0x |
| **Electric**        | 1.0x | **2.0x** | 1.0x | 0.5x |

**Giải thích:**
- **2.0x** = Super Effective (siêu hiệu quả)
- **0.5x** = Not Very Effective (không hiệu quả)
- **1.0x** = Normal (bình thường)

**Ví dụ:**
- Fire > Grass (2x damage)
- Water > Fire (2x damage)
- Grass > Water (2x damage)
- Electric > Water (2x damage)

---

## 🌲 Battle Environments

### 1. **Forest** (Rừng Rậm)
- **Display Name**: Rừng Rậm
- **Description**: Môi trường rừng rậm, tăng sức mạnh cho Grass type
- **Multipliers**:
  - Fire: 0.8x (yếu đi)
  - Water: 1.0x
  - **Grass: 1.5x** (buff)
  - Electric: 1.0x

### 2. **Ocean** (Đại Dương)
- **Display Name**: Đại Dương
- **Description**: Môi trường đại dương, tăng sức mạnh cho Water type
- **Multipliers**:
  - Fire: 0.5x (rất yếu)
  - **Water: 1.5x** (buff)
  - Grass: 1.0x
  - Electric: 0.8x (yếu đi)

### 3. **Volcano** (Núi Lửa)
- **Display Name**: Núi Lửa
- **Description**: Môi trường núi lửa, tăng sức mạnh cho Fire type
- **Multipliers**:
  - **Fire: 1.5x** (buff)
  - Water: 0.8x (yếu đi)
  - Grass: 0.5x (rất yếu)
  - Electric: 1.0x

### 4. **Mountain** (Núi Cao)
- **Display Name**: Núi Cao
- **Description**: Môi trường núi cao, tăng sức mạnh cho Electric type
- **Multipliers**:
  - Fire: 1.0x
  - Water: 0.8x (yếu đi)
  - Grass: 1.0x
  - **Electric: 1.5x** (buff)

### 5. **Neutral** (Trung Lập)
- **Display Name**: Trung Lập
- **Description**: Môi trường trung lập, không có hiệu ứng đặc biệt
- **Multipliers**:
  - Fire: 1.0x
  - Water: 1.0x
  - Grass: 1.0x
  - Electric: 1.0x

---

## ⚔️ Damage Calculation

### Formula:
```
Total Damage = Base Damage × Element Advantage × Environment Multiplier
```

### Ví dụ:

**Scenario 1: Fire vs Grass trong Forest**
- Base Damage: 10
- Element Advantage: Fire > Grass = 2.0x
- Environment Multiplier: Fire trong Forest = 0.8x
- **Total Damage = 10 × 2.0 × 0.8 = 16**

**Scenario 2: Water vs Fire trong Ocean**
- Base Damage: 10
- Element Advantage: Water > Fire = 2.0x
- Environment Multiplier: Water trong Ocean = 1.5x
- **Total Damage = 10 × 2.0 × 1.5 = 30**

**Scenario 3: Grass vs Water trong Forest**
- Base Damage: 10
- Element Advantage: Grass > Water = 2.0x
- Environment Multiplier: Grass trong Forest = 1.5x
- **Total Damage = 10 × 2.0 × 1.5 = 30**

---

## 📊 Database Schema

### BattleEnvironment Model:
```prisma
model BattleEnvironment {
  id            Int      @id @default(autoincrement())
  name          String   @unique // "Forest", "Ocean", "Volcano", "Mountain", "Neutral"
  displayName   String   // Tên hiển thị
  description   String?  // Mô tả môi trường
  imageUrl      String?  // URL hình ảnh
  
  // Element multipliers (1.0 = normal, 1.5 = buff, 0.5 = nerf)
  fireMultiplier Float   @default(1.0)
  waterMultiplier Float  @default(1.0)
  grassMultiplier Float  @default(1.0)
  electricMultiplier Float @default(1.0)
  
  battles       Battle[]
}
```

### Battle Model (Updated):
```prisma
model Battle {
  // ... existing fields
  environmentId Int?     // Môi trường battle
  environment   BattleEnvironment? @relation(...)
}
```

---

## 🔧 API Endpoints

### Battle Environments:
- `GET /battle-environments` - Lấy tất cả environments
- `GET /battle-environments/:id` - Lấy environment theo ID
- `GET /battle-environments/random` - Lấy environment ngẫu nhiên
- `POST /battle-environments/seed` - Seed default environments (admin)

### Battle (Updated):
- `POST /battles/create` - Tự động chọn random environment
- `GET /battles/:id` - Bao gồm environment info

---

## 🎯 Integration Points

### 1. Battle Creation:
- Tự động chọn random environment khi tạo battle
- Environment được lưu vào `battle.environmentId`

### 2. Damage Calculation:
- Khi player trả lời sai, tính damage dựa trên:
  - Attacker element (Japamon của player)
  - Defender element (Japamon của opponent)
  - Environment multipliers
- Damage được áp dụng cho opponent's HP

### 3. Battle Response:
- Battle response bao gồm:
  - Environment info
  - Element advantages/disadvantages
  - Damage multipliers applied

---

## 🚀 Usage Example

### Create Battle:
```typescript
POST /battles/create
{
  "player1JapamonId": 1,  // Fire type
  "player2JapamonId": 2,  // Grass type
  "battleType": "vocab"
}

// Response includes:
{
  "battle": {
    "id": 123,
    "environment": {
      "name": "Forest",
      "displayName": "Rừng Rậm",
      "fireMultiplier": 0.8,
      "grassMultiplier": 1.5
    },
    "player1Japamon": { "japamon": { "element": "Fire" } },
    "player2Japamon": { "japamon": { "element": "Grass" } }
  }
}
```

### Submit Answer:
```typescript
POST /battles/123/vocab-answer
{
  "vocabCardId": 456,
  "selectedAnswer": "wrong answer",
  "responseTime": 3000
}

// Damage calculation:
// - Fire vs Grass = 2.0x (element advantage)
// - Fire in Forest = 0.8x (environment nerf)
// - Total = 10 × 2.0 × 0.8 = 16 damage to opponent
```

---

## 📈 Future Enhancements

1. **More Elements**: Thêm Ground, Ice, Flying, etc.
2. **Weather Effects**: Rain, Sunny, Storm (temporary effects)
3. **Terrain Effects**: Electric Terrain, Grassy Terrain
4. **Status Effects**: Burn, Freeze, Paralyze
5. **Environment Selection**: Cho phép player chọn environment
6. **Visual Effects**: Hiển thị environment trong battle UI

---

## ✅ Implementation Status

- ✅ Database schema (BattleEnvironment model)
- ✅ Migration applied
- ✅ BattleEnvironmentsService với element advantages
- ✅ Environment multipliers
- ✅ Damage calculation integration
- ✅ Random environment selection
- ✅ Seed data for default environments
- ⚠️ Frontend UI (pending)

---

## 🎮 Gameplay Impact

### Strategic Depth:
- Player cần cân nhắc element của Japamon khi chọn team
- Environment có thể thay đổi kết quả battle
- Element advantages tạo ra rock-paper-scissors gameplay

### Examples:
- **Fire team** mạnh trong Volcano, yếu trong Ocean
- **Grass team** mạnh trong Forest, yếu trong Volcano
- **Water team** mạnh trong Ocean, yếu trong Forest
- **Electric team** mạnh trong Mountain, yếu trong Ocean

---

**Hệ thống này tạo ra gameplay sâu hơn và chiến thuật hơn cho battle system!** 🎯
