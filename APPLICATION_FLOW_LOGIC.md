# 🎮 JapaMon - Flow Logic Ứng Dụng

## 📋 Tổng Quan

**JapaMon** là ứng dụng học tiếng Nhật gamified với hệ thống tu luyện tiên hiệp, kết hợp học tập với game mechanics thu thập và đấu với Japamon.

---

## 🏗️ Kiến Trúc Hệ Thống

### Tech Stack
- **Backend**: NestJS (Node.js) + Prisma ORM + SQLite
- **Mobile App**: React Native (Expo)
- **Admin Dashboard**: React (Web)
- **Payment**: Stripe
- **Authentication**: JWT (Passport)

### Ports
- **Backend API**: `http://localhost:3010`
- **Admin Dashboard**: `http://localhost:3000` (default)
- **Mobile App**: Expo Dev Server

---

## 🔐 1. Authentication & Registration Flow

```
[User mở app]
    ↓
[Check AsyncStorage] → [Có token?]
    ↓                    ↓
   YES                  NO
    ↓                    ↓
[Load User Profile]  [Login Screen]
    ↓                    ↓
[Home Screen]    [Nhập email/password]
                      ↓
                 [POST /auth/login]
                      ↓
                 [Backend xác thực]
                      ↓
                 [Trả về JWT token]
                      ↓
                 [Lưu token vào AsyncStorage]
                      ↓
                 [Load user profile]
                      ↓
                 [Home Screen]
```

### Chi tiết:
- **Registration**: `POST /auth/register` → Tạo User mới với game stats mặc định
- **Login**: `POST /auth/login` → Xác thực và trả về JWT token
- **Auto-login**: Check token trong AsyncStorage khi mở app
- **Logout**: Xóa token và redirect về Login Screen

---

## 🎯 2. User Onboarding Flow

```
[User đăng ký thành công]
    ↓
[Khởi tạo game stats]
    - Level: 1
    - EXP: 0
    - Gold: 0
    - Energy: 100 (hoặc unlimited nếu VIP)
    ↓
[Khởi tạo Cultivation System]
    - Realm: Phàm Nhân (Level 1)
    - Sub-level: Sơ Kỳ (1)
    - Cultivation EXP: 0
    ↓
[Chọn Starter Japamon]
    - 4 options (Fire, Water, Grass, Electric)
    - Mỗi element một con
    ↓
[Thêm vào UserJapamon inventory]
    - Set làm Active Japamon
    ↓
[Hiển thị Welcome Tutorial]
    - Hướng dẫn học từ vựng
    - Hướng dẫn thu thập Japamon
    - Hướng dẫn battle system
    ↓
[Vào Home Screen]
```

---

## 📚 3. Study Vocabulary Flow

```
[User vào Study Screen]
    ↓
[Check Account Status]
    - Account locked? → [Show lock message]
    - Energy đủ? → [Continue]
    ↓
[Chọn Study Mode]
    ├─ [Topic-based] → Chọn topic (Food, Animals, etc.)
    ├─ [JLPT Level] → Chọn N5-N1
    ├─ [Review Queue] → Cards cần review (spaced repetition)
    └─ [Collection] → Học từ collection đã tạo
    ↓
[Load VocabCards]
    - Filter theo mode đã chọn
    - Sort theo review date (nếu review mode)
    ↓
[Hiển thị card đầu tiên]
    - Kanji, Kana, Romaji
    - Meaning (ẩn/hiện)
    - Image (nếu có)
    - Audio (nếu có)
    ↓
[User học card]
    - Xem mặt trước (Kanji/Kana)
    - Flip để xem mặt sau (Meaning)
    - Nghe audio
    ↓
[Làm bài tập]
    ├─ [Multiple Choice] → Chọn đáp án đúng
    ├─ [Typing] → Gõ nghĩa của từ
    └─ [Matching] → Nối từ với nghĩa
    ↓
[Submit answer]
    ↓
[Check đúng/sai]
    ├─ [ĐÚNG]
    │   ↓
    │   [Update StudyProgress]
    │   - Mastery score: +10 (min 100)
    │   - Next review date: Tính theo spaced repetition
    │   ↓
    │   [Update User stats]
    │   - EXP +10 (x multiplier nếu có combo)
    │   - Gold +5
    │   - Energy -10 (nếu không VIP)
    │   ↓
    │   [Update Active Japamon]
    │   - Friendship +1
    │   ↓
    │   [Check Combo System]
    │   - Combo counter +1
    │   - Apply multiplier nếu đạt milestone
    │   ↓
    │   [Check Milestones]
    │   - Level up?
    │   - Japamon unlock?
    │   - Achievement unlock?
    │   - Cultivation progress?
    │
    └─ [SAI]
        ↓
        [Update StudyProgress]
        - Mastery score: -5 (min 0)
        - Next review date: Hôm nay (review lại ngay)
        ↓
        [Update User stats]
        - EXP +2 (ít hơn khi đúng)
        - Energy -10
        ↓
        [Reset Combo]
        - Combo counter = 0
        ↓
        [Show correct answer]
        ↓
[Load card tiếp theo]
```

### Spaced Repetition Algorithm:
- **Mastery 0-30**: Review mỗi ngày
- **Mastery 31-60**: Review mỗi 3 ngày
- **Mastery 61-80**: Review mỗi 7 ngày
- **Mastery 81-100**: Review mỗi 30 ngày

---

## 🎮 4. Combo System Flow

```
[User học từ vựng]
    ↓
[Answer đúng]
    ↓
[Combo Counter +1]
    ↓
[Check Combo Milestones]
    ├─ [3 combo] → x1.2 EXP/Gold multiplier
    ├─ [5 combo] → x1.5 EXP/Gold multiplier
    ├─ [10 combo] → x2.0 EXP/Gold multiplier
    └─ [20 combo] → x3.0 EXP/Gold + Special reward
    ↓
[Apply multiplier to rewards]
    ↓
[Visual feedback]
    - Hiển thị combo counter với animation
    - Show multiplier effect
    ↓
[Answer sai]
    ↓
[Reset Combo Counter = 0]
    ↓
[Show "Combo Broken" message]
```

---

## 🐉 5. Collect Japamon Flow

```
[User học từ vựng về một topic]
    ↓
[Mastery score >= 70]
    → Từ được tính là "learned"
    ↓
[Đếm số từ đã học theo topic]
    ↓
[Check Unlock Conditions]
    - Topic match?
    - Đủ số từ cần thiết?
    - Level requirement?
    ↓
[Unlock Japamon]
    ↓
[Notification]
    - "🎉 Bạn đã unlock [Japamon Name]!"
    - Hiển thị hình ảnh Japamon
    ↓
[Thêm vào UserJapamon inventory]
    - Level: 1
    - Friendship: 0
    - EXP: 0
    ↓
[User vào Inventory Screen]
    ↓
[Chọn Japamon mới]
    ↓
[Set Active Japamon]
    → POST /user-japamons/:id/activate
    ↓
[Japamon này nhận friendship khi học]
```

### Unlock Conditions Example:
- **Fire Fox**: Học 10 từ về "Fire" topic
- **Water Dragon**: Học 20 từ về "Water" topic + Level 5
- **Grass Deer**: Học 15 từ về "Nature" topic

---

## ⚔️ 6. Battle System Flow

### 6.1. Solo Battle (1v1)

```
[User vào Battle Screen]
    ↓
[Check PK Access]
    ├─ [Level Test Passed?] → [Allow]
    ├─ [VIP?] → [Allow]
    └─ [None] → [Show "Cần pass level test hoặc VIP"]
    ↓
[Select Opponent]
    ├─ [Friends] → Chọn từ danh sách bạn bè
    ├─ [Random Match] → Tìm opponent ngẫu nhiên
    └─ [Room Code] → Nhập code để join room
    ↓
[Create Battle]
    → POST /battles/create
    ↓
[Load Vocab Cards]
    - Từ vựng đã học của cả 2 người
    - Random 10-20 cards
    ↓
[Battle Starts]
    - Turn-based combat
    - Mỗi round: 1 card
    ↓
[Round 1]
    ├─ [Hiển thị Kanji/Kana]
    ├─ [User gõ nghĩa]
    ├─ [Check answer]
    ├─ [Calculate damage]
    │   - Base damage: 10
    │   - Response time bonus/penalty
    │   - Element advantage: x1.5
    │   - Element disadvantage: x0.75
    └─ [Apply damage to opponent]
    ↓
[Round 2, 3, ...]
    - Lặp lại cho đến hết cards
    ↓
[Battle Ends]
    - Tính tổng điểm
    - Xác định winner
    ↓
[Winner Rewards]
    - EXP +50
    - Gold +20
    - Friendship +5 với Active Japamon
    - Battle win count +1
    ↓
[Loser Penalties]
    - EXP +10
    - Reset mastery score của các từ sai về 0
    - Battle loss count +1
    ↓
[Show Results Screen]
    - Winner/Loser
    - Stats comparison
    - Rewards summary
```

### 6.2. Room Battle (Team 3v3)

```
[User tạo Battle Room]
    ↓
[Chọn mode]
    ├─ [Solo (1v1)]
    └─ [Team (3v3)]
    ↓
[Chọn level]
    - Level 1-5 (difficulty)
    ↓
[Generate Room Code]
    - Random 6-digit code
    ↓
[Share với bạn bè]
    ↓
[Friends join room]
    - Nhập room code
    - POST /battle-rooms/:code/join
    ↓
[Wait for players]
    - Solo: Cần 2 người
    - Team: Cần 6 người (3v3)
    ↓
[Creator start battle]
    - POST /battle-rooms/:code/start
    ↓
[Team Battle]
    - Team 1 vs Team 2
    - Mỗi player đấu với 1 opponent
    ↓
[Calculate Team Scores]
    - Tổng điểm của team
    ↓
[Winner Team]
    - Rewards cho tất cả members
    - EXP +30 mỗi người
    - Gold +15 mỗi người
```

---

## 🏛️ 7. Cultivation System Flow (Hệ Thống Tu Luyện)

### 7.1. Cultivation Progress

```
[User học từ vựng / tham gia battle]
    ↓
[Gain Cultivation EXP]
    - Base: +1 per card/battle
    - Multiplier từ realm level
    ↓
[Update UserCultivation]
    - cultivationExp += gained
    - totalCultivationExp += gained
    ↓
[Check Sub-level Progress]
    - Realm 1 (Phàm Nhân): Không có sub-level
    - Realm 2+: 4 sub-levels
        ├─ Sơ Kỳ (1): 0-25% exp
        ├─ Trung Kỳ (2): 25-50% exp
        ├─ Hậu Kỳ (3): 50-75% exp
        └─ Đỉnh Phong (4): 75-100% exp
    ↓
[Reach Đỉnh Phong?]
    ├─ [YES] → [Trigger Tribulation]
    └─ [NO] → [Continue learning]
```

### 7.2. Realm Breakthrough

```
[User đạt Đỉnh Phong (Sub-level 4)]
    ↓
[Check Requirements]
    - Đủ cultivation EXP?
    - Đủ user level?
    - Đủ vocab cards learned?
    ↓
[All Requirements Met?]
    ├─ [YES] → [Show "Ready for Breakthrough"]
    └─ [NO] → [Show missing requirements]
    ↓
[User trigger Tribulation]
    → POST /cultivation/tribulation/trigger
    ↓
[Set Lifespan Deadline]
    - Realm 2 (Luyện Khí): 30 days
    - Realm 3 (Trúc Cơ): 25 days
    - ...
    - Realm 10 (Độ Kiếp): 3 days
    ↓
[Tribulation Status = "pending"]
    ↓
[User must pass JLPT test]
    - Level tương ứng với realm
    - Questions: 10-50 tùy realm
    - Pass score: 60-85% tùy realm
    - Time limit: 20-60 phút
    ↓
[Start Tribulation Test]
    → POST /cultivation/tribulation/start
    ↓
[Take JLPT Test]
    - Questions từ vocab, kanji, grammar
    - Submit answers
    ↓
[Complete Test]
    → POST /cultivation/tribulation/complete/:testId
    ↓
[Check Results]
    ├─ [PASSED]
    │   ↓
    │   [Advance to Next Realm]
    │   - Realm level +1
    │   - Sub-level reset to Sơ Kỳ (1)
    │   - Cultivation EXP reset to 0
    │   ↓
    │   [Apply Realm Bonuses]
    │   - EXP multiplier tăng
    │   - Gold multiplier tăng
    │   - Energy bonus tăng
    │   - Attack/Defense bonus tăng
    │   ↓
    │   [Unlock New Features]
    │   - New techniques
    │   - New dungeons
    │   - New battle environments
    │
    └─ [FAILED]
        ↓
        [Lose Cultivation EXP]
        - Penalty: 10-50% tùy realm
        - cultivationExp -= (cultivationExp * penalty)
        ↓
        [Can Retry]
        - Tribulation attempts +1
        - Still have time before deadline
        ↓
        [Check Lifespan]
        ├─ [Still have time] → [Can retry]
        └─ [Deadline passed] → [ACCOUNT LOCKED]
```

### 7.3. Account Lock Flow (Hết Thọ Nguyên)

```
[Cron Job chạy mỗi giờ]
    ↓
[Check all users with pending tribulation]
    ↓
[Check lifespanDeadline]
    ↓
[Deadline passed?]
    ├─ [YES]
    │   ↓
    │   [Lock Account]
    │   - isAccountLocked = true
    │   - lockedAt = now
    │   - lockedReason = "Hết thọ nguyên, không vượt qua Độ Kiếp"
    │   ↓
    │   [User cannot access]
    │   - Most features locked
    │   - Can only see lock message
    │   ↓
    │   [Unlock Options]
    │   ├─ [Reset Realm] → Reset về Phàm Nhân
    │   ├─ [Pay VIP] → Unlock account (admin config)
    │   └─ [Contact Support] → Admin unlock
    │
    └─ [NO] → [Continue]
```

---

## 🎁 8. Daily Login Bonus Flow

```
[User mở app]
    ↓
[Check Last Login Date]
    ↓
[Last login = today?]
    ├─ [YES] → [Already claimed]
    └─ [NO] → [Check streak]
    ↓
[Calculate Streak]
    - Last login = yesterday? → Streak +1
    - Last login < yesterday? → Streak reset to 1
    ↓
[Show Daily Login Modal]
    - Day 1: 50 Gold
    - Day 2: 100 Gold
    - Day 3: 150 Gold + 1 Free Gacha
    - Day 4: 200 Gold
    - Day 5: 250 Gold + Small EXP boost
    - Day 6: 300 Gold
    - Day 7: 500 Gold + 1 Premium Gacha + Rare Japamon chance
    ↓
[User claim reward]
    → POST /daily-login/claim
    ↓
[Update DailyLogin record]
    - streak += 1
    - lastLoginDate = today
    - rewards claimed
    ↓
[Give rewards]
    - Gold
    - Gacha tickets (nếu có)
    - EXP boost (nếu có)
    ↓
[Show reward animation]
```

---

## 🎲 9. Gacha System Flow

```
[User vào Gacha Screen]
    ↓
[Check available pulls]
    ├─ [Free Gacha] → 1 lần/ngày
    └─ [Premium Gacha] → Dùng Gold hoặc VIP
    ↓
[Select Banner]
    - Standard Banner
    - Event Banner (nếu có)
    ↓
[Select Pull Type]
    ├─ [Single Pull] → 1 item
    └─ [10-Pull] → 10 items (guaranteed rare)
    ↓
[User confirm pull]
    → POST /gacha/pull/:bannerId/single
    hoặc POST /gacha/pull/:bannerId/ten
    ↓
[Calculate Rewards]
    - Random theo rates:
        - ⭐ Common (70%): Vocab cards, Small EXP
        - ⭐⭐ Rare (20%): Medium EXP, Gold
        - ⭐⭐⭐ Epic (8%): Rare Japamon, Large EXP
        - ⭐⭐⭐⭐ Legendary (2%): Ultra Rare Japamon, Massive rewards
    ↓
[Save to GachaHistory]
    ↓
[Show Gacha Animation]
    - Card flip animation
    - Rarity reveal
    ↓
[Add rewards to inventory]
    - Japamon → UserJapamon
    - Gold → User.gold
    - EXP → User.exp
    - Items → User inventory
    ↓
[Show Results Screen]
```

---

## 🏰 10. Dungeon System Flow (Phó Bản)

```
[User vào Dungeon Screen]
    ↓
[Check Access]
    ├─ [VIP?] → [Allow]
    ├─ [30-day streak?] → [Allow]
    └─ [None] → [Show "Cần VIP hoặc 30 ngày streak"]
    ↓
[Select Dungeon]
    - Dungeon 1: Easy (N5 vocab)
    - Dungeon 2: Medium (N4 vocab)
    - Dungeon 3: Hard (N3 vocab)
    - ...
    ↓
[Check Energy]
    - Cost: 50-100 energy
    ↓
[Start Dungeon]
    → POST /dungeons/:id/start
    ↓
[Dungeon Structure]
    - 5-10 floors
    - Mỗi floor: 5-10 vocab questions
    - Boss floor: Harder questions
    ↓
[Floor 1]
    - Show vocab questions
    - User answers
    - Check correct/incorrect
    ↓
[Floor 2, 3, ...]
    - Continue until boss
    ↓
[Boss Floor]
    - Harder questions
    - More rewards if passed
    ↓
[Complete Dungeon]
    ↓
[Calculate Rewards]
    - EXP: 100-500
    - Gold: 50-200
    - Rare items chance
    - Japamon chance (rare)
    ↓
[Save Dungeon Progress]
    - Best time
    - Completion count
    ↓
[Show Rewards Screen]
```

---

## 🤖 11. Bot Hunt Flow (Săn Bot - VIP Only)

```
[User vào Bot Hunt Screen]
    ↓
[Check VIP Status]
    ├─ [VIP?] → [Allow]
    └─ [Not VIP] → [Show "Cần VIP để săn bot"]
    ↓
[Select Bot Type]
    - Easy Bot (N5 level)
    - Medium Bot (N4 level)
    - Hard Bot (N3+ level)
    ↓
[Start Bot Hunt]
    → POST /bot-hunt/start
    ↓
[Battle with Bot]
    - Similar to PvP battle
    - Bot AI answers questions
    ↓
[User wins]
    ↓
[Get Rewards]
    - EXP: 200-1000
    - Gold: 100-500
    - Special items (admin config)
    - Rare Japamon chance
    ↓
[Save Bot Hunt History]
    ↓
[Show Results]
```

---

## 💎 12. VIP System Flow

### 12.1. Purchase VIP

```
[User vào VIP Screen]
    ↓
[Select Plan]
    ├─ [Monthly] → $9.99/month
    ├─ [Yearly] → $99.99/year (save 17%)
    └─ [Lifetime] → $299.99 (one-time)
    ↓
[Click "Purchase"]
    ↓
[Redirect to Stripe Checkout]
    ↓
[User completes payment]
    ↓
[Stripe Webhook]
    → POST /vip/webhook
    ↓
[Verify Payment]
    ↓
[Update User VIP Status]
    - isVip = true
    - vipExpiresAt = now + plan duration
    - vipPlan = selected plan
    ↓
[Apply VIP Benefits]
    - Unlimited energy
    - Access to VIP features
    - Bot hunt access
    - Dungeon access
    - No account limits
    ↓
[Send confirmation email]
    ↓
[Show success message]
```

### 12.2. VIP Benefits

- ✅ **Unlimited Energy**: Không giới hạn energy
- ✅ **No Account Limits**: Bỏ mọi giới hạn
- ✅ **Bot Hunt Access**: Săn bot để nhận rewards
- ✅ **Dungeon Access**: Vào phó bản không cần streak
- ✅ **Free PK Access**: Không cần pass level test
- ✅ **Premium Gacha**: 1 free pull/ngày
- ✅ **EXP/Gold Boost**: +20% multiplier

---

## 📊 13. Account Limits Flow

```
[User thực hiện action]
    ↓
[Check Account Type]
    ├─ [VIP?] → [No limits]
    ├─ [30-day streak?] → [No limits]
    └─ [Regular] → [Check limits]
    ↓
[Check Specific Limit]
    ├─ [Daily Study Limit] → Max 50 cards/day
    ├─ [Daily Battle Limit] → Max 5 battles/day
    ├─ [Daily Energy Limit] → Max 100 energy/day
    └─ [PK Access] → Need level test
    ↓
[Limit Reached?]
    ├─ [YES] → [Show limit message]
    │   - "Bạn đã đạt giới hạn hôm nay"
    │   - "Nâng VIP để bỏ giới hạn"
    │   - "Hoặc học liên tục 30 ngày"
    └─ [NO] → [Allow action]
```

---

## 🎯 14. Study Goals Flow

```
[User vào Goals Screen]
    ↓
[View Active Goals]
    - Daily: Học 10 cards
    - Weekly: Học 50 cards
    - Monthly: Học 200 cards
    ↓
[User sets Custom Goal]
    → POST /study-goals/create
    - Type: cards, exp, streak, etc.
    - Target: number
    - Deadline: date
    ↓
[Track Progress]
    - Update progress khi học
    ↓
[Goal Completed?]
    ├─ [YES]
    │   ↓
    │   [Give Rewards]
    │   - EXP bonus
    │   - Gold bonus
    │   - Achievement unlock
    │   ↓
    │   [Show Completion Animation]
    │
    └─ [NO] → [Continue tracking]
```

---

## 🏆 15. Achievements Flow

```
[User thực hiện action]
    ↓
[Check Achievement Conditions]
    - Study 10 cards? → "First Steps"
    - Study 100 cards? → "Century Scholar"
    - Win 10 battles? → "Battle Master"
    - 30-day streak? → "Dedicated Learner"
    ↓
[Condition Met?]
    ├─ [YES]
    │   ↓
    │   [Unlock Achievement]
    │   - Save to UserAchievement
    │   - Give badge
    │   ↓
    │   [Show Notification]
    │   - "🏆 Achievement Unlocked!"
    │   - Badge image
    │   - Description
    │   ↓
    │   [Give Rewards]
    │   - EXP bonus
    │   - Gold bonus
    │   - Title unlock
    │
    └─ [NO] → [Continue]
```

---

## 👥 16. Friends & Chat Flow

### 16.1. Add Friend

```
[User vào Friends Screen]
    ↓
[Search User]
    - By username or email
    ↓
[Send Friend Request]
    → POST /friends/request
    ↓
[Friend receives notification]
    ↓
[Friend accepts/rejects]
    → POST /friends/:id/accept
    hoặc POST /friends/:id/reject
    ↓
[Friendship established]
    - Status: "accepted"
    ↓
[Can now chat and battle]
```

### 16.2. Chat Flow

```
[User vào Chat Screen]
    ↓
[Select Friend]
    ↓
[Open Conversation]
    → GET /messages/conversation/:friendId
    ↓
[Load Messages]
    - Text messages
    - Quiz messages
    - Images
    ↓
[Send Message]
    ├─ [Text] → POST /messages/send
    ├─ [Quiz] → POST /messages/send-quiz
    └─ [Image] → POST /messages/send-image
    ↓
[Friend receives message]
    ↓
[If Quiz Message]
    - Friend answers
    - Auto-check answer
    - Update StudyProgress nếu đúng
```

---

## 📈 17. Analytics & Progress Flow

```
[User vào Profile Screen]
    ↓
[View Statistics]
    ├─ [Study Stats]
    │   - Total cards studied
    │   - Mastery distribution
    │   - JLPT level progress
    │   - Topic stats
    │
    ├─ [Battle Stats]
    │   - Wins/Losses
    │   - Win rate
    │   - Best combo
    │
    ├─ [Cultivation Stats]
    │   - Current realm
    │   - Sub-level
    │   - Total cultivation EXP
    │   - Tribulation status
    │
    └─ [Achievements]
        - Unlocked badges
        - Progress to next
    ↓
[View Leaderboards]
    - Overall ranking
    - Weekly ranking
    - Category rankings
    ↓
[Compare with Friends]
    - Friend stats comparison
```

---

## 🔄 18. Energy Regeneration Flow

```
[User login hoặc check energy]
    ↓
[User is VIP?]
    ├─ [YES] → [Skip] (unlimited energy)
    └─ [NO] → [Check energy]
    ↓
[Energy < maxEnergy?]
    ├─ [YES]
    │   ↓
    │   [Calculate Regenerated Energy]
    │   - Time elapsed since last update
    │   - Regeneration rate: 1 energy per 5 minutes
    │   - Max regeneration: maxEnergy (default 100)
    │   ↓
    │   [Update User.energy]
    │
    └─ [NO] → [Skip]
```

### Chi tiết:
- **Regeneration Rate**: 1 energy per 5 minutes (12 energy per hour)
- **Max Energy**: 100 (default, có thể tăng theo level hoặc VIP)
- **Calculation**: Dựa trên `updatedAt` timestamp của user
- **VIP Users**: Unlimited energy, không cần regenerate

---

## 🎓 19. JLPT Test Flow

```
[User vào JLPT Test Screen]
    ↓
[Select Level]
    - N5, N4, N3, N2, N1
    ↓
[Check Requirements]
    - Unlocked level?
    - Energy đủ? (50 energy)
    ↓
[Start Test]
    → POST /jlpt/tests/start
    ↓
[Load Questions]
    - Vocab questions
    - Kanji questions
    - Grammar questions
    ↓
[Take Test]
    - Answer questions
    - Time limit: 60-180 phút tùy level
    ↓
[Submit Test]
    → POST /jlpt/tests/:id/submit
    ↓
[Calculate Score]
    - Correct answers / Total questions
    ↓
[Check Pass/Fail]
    - Pass score: 60-85% tùy level
    ↓
[Save Test Result]
    - Score
    - Passed/Failed
    - Time taken
    ↓
[Give Rewards]
    - EXP: 100-500
    - Gold: 50-200
    - Achievement unlock nếu pass
    ↓
[Show Results Screen]
```

---

## 🔄 20. Review Queue Flow (Spaced Repetition)

```
[User vào Review Screen]
    ↓
[Load Review Queue]
    → GET /review-queue
    ↓
[Filter Cards]
    - Next review date <= today
    - Sort by priority (mastery score)
    ↓
[Show Cards to Review]
    ↓
[User reviews card]
    - Same flow as Study Vocabulary
    ↓
[Update Next Review Date]
    - Based on mastery score
    - Spaced repetition algorithm
    ↓
[Continue until queue empty]
```

---

## 📱 21. Mobile App Navigation Flow

```
[App Start]
    ↓
[Check Auth] → [Not logged in?] → [Login Screen]
    ↓                              ↓
[Logged in]                    [After login]
    ↓                              ↓
[Home Screen (Tab Navigator)]
    ├─ [Home Tab]
    │   ├─ [Study] → Study Screen
    │   ├─ [Battle] → Battle Screen
    │   ├─ [Collection] → Inventory Screen
    │   └─ [Profile] → Profile Screen
    │
    ├─ [Study Tab]
    │   ├─ [Vocabulary] → Vocab Study
    │   ├─ [Kanji] → Kanji Study
    │   ├─ [Grammar] → Grammar Study
    │   └─ [Review] → Review Queue
    │
    ├─ [Battle Tab]
    │   ├─ [Solo Battle] → Solo Battle
    │   ├─ [Room Battle] → Room Battle
    │   └─ [History] → Battle History
    │
    ├─ [Social Tab]
    │   ├─ [Friends] → Friends List
    │   ├─ [Chat] → Chat List
    │   └─ [Leaderboard] → Rankings
    │
    └─ [More Tab]
        ├─ [VIP] → VIP Screen
        ├─ [Gacha] → Gacha Screen
        ├─ [Dungeons] → Dungeon Screen
        ├─ [Cultivation] → Cultivation Screen
        ├─ [Achievements] → Achievements Screen
        ├─ [Goals] → Goals Screen
        └─ [Settings] → Settings Screen
```

---

## 🎯 22. Complete User Journey Example

```
[Day 1: New User]
    ↓
[Register] → [Choose Starter Japamon] → [Tutorial]
    ↓
[Study 10 cards] → [Unlock "First Steps" achievement]
    ↓
[Gain EXP] → [Level up to 2]
    ↓
[Claim Daily Login] → [50 Gold]
    ↓

[Day 2]
    ↓
[Daily Login] → [100 Gold] → [Streak = 2]
    ↓
[Study 20 cards] → [5 combo streak] → [x1.5 EXP multiplier]
    ↓
[Unlock Fire Fox Japamon] → [Set as Active]
    ↓
[Pass Level Test] → [Unlock PK access]
    ↓

[Day 7]
    ↓
[Daily Login] → [500 Gold + Premium Gacha] → [Streak = 7]
    ↓
[Pull Gacha] → [Get Rare Japamon]
    ↓
[Reach Cultivation Realm 2] → [Luyện Khí - Sơ Kỳ]
    ↓
[Study 50 cards] → [Reach Trung Kỳ]
    ↓

[Day 30]
    ↓
[30-day streak] → [Unlock all limits]
    ↓
[Reach Đỉnh Phong] → [Trigger Tribulation]
    ↓
[Take N5 JLPT Test] → [Pass with 70%]
    ↓
[Advance to Realm 3] → [Trúc Cơ]
    ↓
[Unlock new features]
    ↓

[Day 60]
    ↓
[Purchase VIP] → [Unlimited energy]
    ↓
[Access Bot Hunt] → [Get rare rewards]
    ↓
[Access Dungeons] → [Complete dungeon 1]
    ↓
[Reach Realm 4] → [Kim Đan]
    ↓
[Master 200 vocab cards] → [Unlock "Century Scholar"]
```

---

## 🔧 23. Technical Flow: API Request Flow

```
[Frontend Action]
    ↓
[API Service Call]
    - GET/POST/PUT/DELETE
    - Headers: Authorization (JWT token)
    ↓
[Backend Controller]
    - Validate request
    - Extract user from JWT
    ↓
[Service Layer]
    - Business logic
    - Database queries (Prisma)
    ↓
[Prisma ORM]
    - SQLite queries
    ↓
[Database]
    - Read/Write data
    ↓
[Response]
    - Success: 200 + data
    - Error: 400/401/403/404/500 + error message
    ↓
[Frontend]
    - Handle response
    - Update UI
    - Show notifications
```

---

## 🎮 24. Game Loop Summary

### Core Loop:
1. **Study** → Gain EXP/Gold → Level up → Unlock features
2. **Collect** → Unlock Japamon → Set Active → Gain Friendship
3. **Battle** → Win/Lose → Rewards/Penalties → Improve
4. **Cultivate** → Gain Cultivation EXP → Breakthrough → Advance Realm
5. **Repeat** → Daily login → Gacha → Dungeons → Achievements

### Progression Systems:
- **User Level**: EXP từ study/battle → Unlock features
- **Cultivation Realm**: Cultivation EXP → Breakthrough → Tribulation
- **Japamon Level**: Friendship → Level up → Evolution
- **Mastery Score**: Study cards → Spaced repetition → Mastery

### Monetization:
- **VIP Subscription**: Monthly/Yearly/Lifetime
- **Gacha Pulls**: Premium currency
- **Energy Potions**: In-app purchases (future)

---

## 📝 Notes

### Account Limits (Regular Users):
- Daily study: 50 cards max
- Daily battles: 5 battles max
- Daily energy: 100 max (regenerates 1/min)
- PK access: Need level test

### VIP Benefits:
- Unlimited energy
- No account limits
- Bot hunt access
- Dungeon access
- Free PK access
- Premium gacha daily
- EXP/Gold boost

### Streak Benefits (30 days):
- Unlock all limits (same as VIP)
- Access dungeons
- No account restrictions

### Tribulation System:
- **Trigger**: Reach Đỉnh Phong (Sub-level 4)
- **Deadline**: 3-30 days tùy realm
- **Test**: JLPT level tương ứng
- **Pass**: Advance realm
- **Fail**: Lose EXP, can retry
- **Timeout**: Account locked

---

## 🚀 Next Steps for Implementation

1. ✅ **Core Features**: Authentication, Study, Battle, Collection
2. ✅ **Game Mechanics**: Combo, Daily Login, Gacha, Cultivation
3. ✅ **Premium Features**: VIP, Bot Hunt, Dungeons
4. ✅ **Social Features**: Friends, Chat, Leaderboards
5. 🔄 **Polish**: UI/UX improvements, animations, tutorials
6. 🔄 **Content**: More vocab, kanji, grammar content
7. 🔄 **Events**: Seasonal events, tournaments

---

**Tài liệu này mô tả flow logic chi tiết của toàn bộ ứng dụng JapaMon. Sử dụng làm reference khi phát triển và debug.**
