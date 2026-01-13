# JapaMon Complete System Documentation

## 🎮 Tính Năng Hoàn Chỉnh

### 1. Học Từ Vựng Để Nhận Pokemon
- **Cơ chế**: Mỗi Japamon có `unlockTopic` và `unlockVocabCount`
- **Ví dụ**: Fire Fox cần học 10 từ về chủ đề "Fire" (masteryScore >= 70)
- **API**: `GET /japamons/:id` → check `checkUnlock` endpoint
- **Tự động unlock**: Khi học đủ số từ, Japamon tự động được thêm vào inventory

### 2. Vocab-Based Battle System
- **Cách chơi**: Sử dụng từ vựng đã học trong battle
- **Mechanics**:
  - Battle sử dụng từ vựng đã học của cả 2 người chơi
  - Hiển thị Kanji/Kana/Romaji, người chơi phải gõ nghĩa
  - Đúng + nhanh = damage cao hơn
  - Sai = không có damage
- **API**: 
  - `POST /battles/create` - Tạo vocab battle
  - `POST /battles/:id/vocab-answer` - Submit answer với response time

### 3. Punishment System
- **Người thua**: 
  - Các từ chọn sai bị reset masteryScore về 0
  - Các từ chưa chọn cũng bị reset
  - Tự động áp dụng sau khi battle kết thúc

### 4. Level System
- **Cấp độ**: 1-5 tương ứng với JLPT N5-N1
- **Level Test**: 
  - `POST /level-tests/create` - Tạo test
  - `POST /level-tests/:id/submit` - Submit answers
  - Cần 70% để pass
  - Pass test → unlock PK access

### 5. Room System
- **Tạo phòng**: 
  - Solo (1v1) hoặc Team (3v3)
  - Có room code để share
  - Chọn cấp độ phòng
- **Join phòng**: Nhập room code
- **Start battle**: Creator có thể start khi đủ người
- **API**:
  - `POST /battle-rooms/create`
  - `POST /battle-rooms/join`
  - `POST /battle-rooms/:id/start`
  - `POST /battle-rooms/:id/answer`

### 6. VIP System
- **PK Access Unlock**:
  - Hoàn thành level test (pass 70%)
  - HOẶC nạp VIP/Premium
- **Free User Limits**:
  - Mặc định: 3 lần PK free
  - Admin có thể chỉnh sửa qua `POST /admin/config/free-pk-attempts`
  - Reset tất cả: `POST /admin/config/reset-free-attempts`
- **VIP Benefits**:
  - Unlimited PK attempts
  - No ads
  - PK access unlocked immediately

### 7. Admin Config
- **Endpoints**:
  - `GET /admin/config` - Lấy tất cả configs
  - `GET /admin/config/:key` - Lấy config theo key
  - `POST /admin/config` - Set config
  - `POST /admin/config/free-pk-attempts` - Set free PK limit
  - `POST /admin/config/reset-free-attempts` - Reset attempts cho tất cả free users

## 📊 Database Schema

### New Models

#### BattleRoom
- Room code, battle type (solo/team), status
- Teams và members
- Level của phòng

#### Team & TeamMember
- Team 1 và Team 2
- Mỗi team tối đa 3 members
- Track correct/wrong count và total time

#### LevelTest
- Test theo level
- Vocab cards và user answers (JSON)
- Score và passed status

#### AdminConfig
- Key-value configs
- Admin có thể chỉnh sửa free user limits

### Updated Models

#### User
- `vipLevel`: 0=free, 1=vip
- `pkAccessUnlocked`: Đã unlock PK chưa
- `freePkAttempts`: Số lần PK free còn lại
- `levelTestsPassed`: Số bài test đã pass

#### Japamon
- `unlockTopic`: Chủ đề cần học
- `unlockVocabCount`: Số từ cần học
- `level`: Cấp độ của Japamon

#### BattleMove
- `vocabCardId`: Từ vựng được sử dụng
- `isCorrect`: Đúng hay sai
- `responseTime`: Thời gian phản hồi (ms)

## 🎯 Game Flow

### Flow 1: Học Từ Vựng → Nhận Pokemon
1. User học từ vựng về một topic (ví dụ: "Fire")
2. Khi masteryScore >= 70, từ được tính là "learned"
3. Khi học đủ số từ (ví dụ: 10 từ về "Fire")
4. Japamon tự động unlock và được thêm vào inventory

### Flow 2: PK Battle với Từ Vựng
1. User có PK access (test passed hoặc VIP)
2. Tạo battle hoặc join room
3. Battle sử dụng từ vựng đã học của cả 2 người
4. Hiển thị Kanji/Kana/Romaji
5. User gõ nghĩa → tính điểm dựa trên đúng/sai và tốc độ
6. Người thắng: +EXP, +Gold
7. Người thua: Các từ sai bị reset về masteryScore = 0

### Flow 3: Level Test → Unlock PK
1. User vào Level Test screen
2. Chọn level (1-5)
3. Làm test 10 câu hỏi
4. Submit answers
5. Nếu >= 70% → Pass → `pkAccessUnlocked = true`
6. Có thể PK ngay sau đó

### Flow 4: Room Battle (Team)
1. User tạo room (solo hoặc team)
2. Share room code
3. Các user khác join bằng code
4. Creator start battle khi đủ người
5. Battle sử dụng từ vựng của tất cả members
6. Team nào có tổng điểm cao hơn thắng

## 🔐 VIP & Access Control

### PK Access Check
```typescript
canAccessPK(user) {
  return user.pkAccessUnlocked || user.isPremium || user.vipLevel > 0;
}
```

### Free User Limits
- Default: 3 attempts
- Admin có thể thay đổi qua AdminConfig
- Mỗi lần PK → `freePkAttempts--`
- VIP: Unlimited

## 📱 Frontend Screens

1. **StudyScreen**: Card flip để học từ vựng
2. **BattleScreen**: Menu PK với options:
   - Create/Join Room
   - Take Level Test (nếu chưa unlock)
   - Start Solo Battle
3. **VocabBattleScreen**: Battle sử dụng từ vựng
4. **BattleRoomScreen**: Tạo/join room, team management
5. **LevelTestScreen**: Làm test để unlock PK

## 🚀 Next Steps

1. **Real-time Updates**: WebSocket cho room battles
2. **Better Battle UI**: Animated vocab cards, timer
3. **Statistics**: Win rate, vocab mastery stats
4. **Tournament Mode**: Seasonal rankings
5. **Social Features**: Friends, leaderboards




