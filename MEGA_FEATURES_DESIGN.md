# 🎮 JapaMon Mega Features Design Document

## 📋 Tổng Quan Yêu Cầu

### 1. Hệ Thống Giới Hạn Tài Khoản
- Free users có giới hạn
- Unlock khi: VIP hoặc học 30 ngày liên tiếp

### 2. Hệ Thống Săn Bot (VIP Only)
- Chỉ VIP mới được săn bot
- Rewards do admin cấu hình

### 3. Hệ Thống Phó Bản (Dungeons)
- Instance-based gameplay
- Nhiều level khó khác nhau
- Boss battles

### 4. Hệ Thống Tu Luyện (Cultivation)
- Cảnh giới tu luyện
- Đột phá realm
- Công pháp và kỹ năng

### 5. 15 Cơ Chế Mới
- Daily Login Bonus
- Combo System
- Gacha System
- Energy Potions
- Achievement Chains
- Ranking System
- Story Mode
- Tournament Mode
- Referral System
- Seasonal Events
- Mystery Boxes
- Mini-Games
- Items System
- Evolution Branching
- Customization

---

## 🎮 Cultivation Realms (Tu Luyện Cảnh Giới)

### Các Cảnh Giới:

| Level | Tên | Tên Việt | Yêu Cầu | Bonus |
|-------|-----|----------|---------|-------|
| 1 | Mortal | Phàm Nhân | Start | - |
| 2 | Qi Refining | Luyện Khí | 1000 EXP, 10 cards | +10% EXP |
| 3 | Foundation | Trúc Cơ | 5000 EXP, 50 cards | +20% EXP, +10 Energy |
| 4 | Core Formation | Kim Đan | 20000 EXP, 200 cards | +50% EXP, +20 Energy |
| 5 | Nascent Soul | Nguyên Anh | 100000 EXP, 500 cards | +100% EXP, +50 Energy |
| 6 | Soul Transformation | Hóa Thần | 500000 EXP, 1000 cards | +200% EXP, +100 Energy |
| 7 | Void Refinement | Luyện Hư | 2000000 EXP, 2000 cards | +500% EXP, Unlimited |
| 8 | Body Integration | Hợp Thể | 10000000 EXP, 5000 cards | +1000% EXP |
| 9 | Mahayana | Đại Thừa | 50000000 EXP, 10000 cards | +2000% EXP |
| 10 | Tribulation | Độ Kiếp | 200000000 EXP, 20000 cards | Transcend |

### Sub-Levels (Mỗi cảnh giới):
1. Sơ Kỳ (Early)
2. Trung Kỳ (Middle)
3. Hậu Kỳ (Late)
4. Đỉnh Phong (Peak)

---

## 🤖 Bot Hunt System

### Bot Difficulties:

| Difficulty | HP | Attack | Defense | Reward Multiplier |
|------------|-----|--------|---------|-------------------|
| Easy | 100 | 10 | 5 | x1.0 |
| Medium | 200 | 20 | 10 | x1.5 |
| Hard | 500 | 40 | 20 | x2.0 |
| Nightmare | 1000 | 80 | 40 | x3.0 |
| Hell | 2000 | 150 | 80 | x5.0 |

### Admin Configurable Rewards:
- EXP, Gold, Items
- Special Japamon
- Cultivation resources
- Gacha tickets

---

## 🏰 Dungeon System

### Dungeon Difficulties:

| Difficulty | Floors | Recommended Power | Energy Cost |
|------------|--------|-------------------|-------------|
| Normal | 5 | 100 | 20 |
| Hard | 10 | 500 | 40 |
| Nightmare | 15 | 1000 | 60 |
| Hell | 20 | 2000 | 80 |
| Mythic | 30 | 5000 | 100 |

### Floor Types:
1. **Monster Floor**: Fight regular monsters
2. **Elite Floor**: Fight stronger monsters
3. **Boss Floor**: Fight dungeon boss
4. **Treasure Floor**: Find items
5. **Quiz Floor**: Answer vocab questions
6. **Rest Floor**: Recover HP

---

## 📊 Account Limits

### Free User Limits:

| Feature | Free Limit | VIP/30-day Streak |
|---------|------------|-------------------|
| Daily Study | 50 cards | Unlimited |
| Daily Battles | 5 | Unlimited |
| Daily Gacha | 1 free pull | 3 free pulls |
| Daily Dungeons | 3 runs | 10 runs |
| Bot Hunting | ❌ Not available | ✅ Unlimited |
| Tournament | Entry fee | Free entry |

### Unlock Conditions:
1. **VIP Purchase**: Instant unlock
2. **30-Day Streak**: Study 30 consecutive days → Permanent unlock
