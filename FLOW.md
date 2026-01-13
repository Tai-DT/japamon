# Flow Hệ Thống JapaMon

## Tổng Quan

JapaMon là ứng dụng học tiếng Nhật kết hợp với game monster collection. Người dùng học từ vựng để thu thập và nuôi các Japamon (quái vật Nhật Bản).

---

## 1. Flow Đăng Ký & Đăng Nhập

```
[User] → [Đăng ký/Đăng nhập] → [Tạo User mới hoặc Xác thực]
    ↓
[Khởi tạo game stats] → [Level 1, EXP 0, Gold 0, Energy 100]
    ↓
[Chọn Starter Japamon] → [Nhận Japamon đầu tiên]
    ↓
[Vào màn hình chính]
```

### Chi tiết:
- User đăng ký với email/password
- Hệ thống tự động tạo game stats mặc định
- User chọn 1 trong 4 starter Japamon (mỗi element một con)
- User được thêm vào UserJapamon inventory

---

## 2. Flow Học Từ Vựng (Study Flow)

```
[User mở Study Screen] → [Chọn Topic/JLPT Level]
    ↓
[Hệ thống load VocabCards] → [Hiển thị card đầu tiên]
    ↓
[User xem card] → [Kanji, Kana, Romaji, Meaning, Audio]
    ↓
[User làm bài tập] → [Multiple choice / Typing / Matching]
    ↓
[Kiểm tra đáp án] → [Đúng/Sai]
    ↓
[Cập nhật StudyProgress] → [Tăng mastery_score nếu đúng]
    ↓
[Giảm Energy] → [Trừ 10 energy mỗi card]
    ↓
[Reward] → [EXP +10, Gold +5, Friendship +1 với Japamon đang dùng]
    ↓
[Spaced Repetition] → [Card sẽ xuất hiện lại sau X ngày dựa trên mastery_score]
```

### Chi tiết StudyProgress:
- **mastery_score**: 0-100
  - 0-30: Beginner (xuất hiện mỗi ngày)
  - 31-60: Intermediate (xuất hiện mỗi 3 ngày)
  - 61-80: Advanced (xuất hiện mỗi 7 ngày)
  - 81-100: Mastered (xuất hiện mỗi 30 ngày)

---

## 3. Flow Thu Thập Japamon

```
[User học từ vựng] → [Đạt milestone] → [Unlock Japamon mới]
    ↓
[Hiển thị notification] → [Japamon mới đã được thêm vào inventory]
    ↓
[User vào Inventory] → [Xem danh sách Japamon]
    ↓
[Chọn Japamon] → [Xem thông tin chi tiết]
    ↓
[Set Active Japamon] → [Japamon này sẽ nhận friendship khi học]
```

### Điều kiện unlock:
- Học đủ X từ vựng trong một topic
- Đạt JLPT level nhất định
- Hoàn thành quest/special event

---

## 4. Flow Nuôi & Level Up Japamon

```
[User học từ vựng với Active Japamon] → [Tăng friendship]
    ↓
[Friendship đạt threshold] → [Japamon level up]
    ↓
[Tăng current_level] → [Tăng base_hp, base_attack]
    ↓
[Kiểm tra evolution_level] → [Đủ điều kiện evolve?]
    ↓
[YES] → [Hiển thị evolution screen] → [User xác nhận evolve]
    ↓
[Evolve thành công] → [Japamon mới với stats cao hơn]
```

### Công thức:
- **Friendship**: +1 mỗi card học đúng, +0.5 mỗi card học sai
- **Level up**: Cần friendship = current_level × 10
- **Evolution**: current_level >= evolution_level

---

## 5. Flow Battle/Combat (Tùy chọn - Future Feature)

```
[User vào Battle Mode] → [Chọn Japamon]
    ↓
[Match với opponent] → [AI hoặc Player khác]
    ↓
[Turn-based combat] → [Attack, Defend, Special Move]
    ↓
[Win] → [EXP +50, Gold +20, Friendship +5]
    ↓
[Lose] → [EXP +10, Friendship +2]
```

---

## 6. Flow Energy System

```
[User bắt đầu học] → [Kiểm tra Energy]
    ↓
[Energy >= 10?] → [YES: Cho phép học] / [NO: Hiển thị thông báo]
    ↓
[Mỗi card học] → [Trừ 10 Energy]
    ↓
[Energy = 0] → [Không thể học thêm]
    ↓
[Chờ regenerate] → [1 Energy mỗi 5 phút] hoặc [Dùng Gold để refill]
```

### Energy Management:
- Max Energy: 100
- Regeneration: 1 energy / 5 phút
- Refill cost: 100 Gold cho 50 Energy

---

## 7. Flow Spaced Repetition System

```
[Hệ thống kiểm tra StudyProgress] → [Lọc cards cần review]
    ↓
[Tính toán next_review_date] → [Dựa trên mastery_score]
    ↓
[Hiển thị cards trong Study Queue] → [Ưu tiên cards cũ nhất]
    ↓
[User học card] → [Cập nhật mastery_score]
    ↓
[Tính lại next_review_date] → [Công thức SM-2 algorithm]
```

### Spaced Repetition Logic:
```javascript
if (answer_correct) {
  mastery_score = min(100, mastery_score + 10);
  interval_days = calculate_interval(mastery_score); // Tăng dần
} else {
  mastery_score = max(0, mastery_score - 5);
  interval_days = 1; // Review lại ngay
}
```

---

## 8. Flow User Level & Rewards

```
[User học từ vựng] → [Nhận EXP]
    ↓
[EXP tích lũy] → [Kiểm tra level up]
    ↓
[EXP >= required_exp] → [Level up!]
    ↓
[Rewards] → [Gold +100, Energy refill, Unlock features]
    ↓
[Required EXP] → [Level × 100] (Level 1→2: 100 EXP, Level 2→3: 200 EXP...)
```

---

## 9. Flow Daily Quests & Achievements

```
[Hệ thống tạo Daily Quests] → [Mỗi ngày reset]
    ↓
[Quest examples]:
  - Học 10 từ vựng mới
  - Review 20 từ vựng
  - Đạt mastery_score 80+ cho 5 cards
    ↓
[User hoàn thành quest] → [Nhận reward]
    ↓
[Gold, EXP, Special items]
```

---

## 10. Flow Database Relationships

### User → UserJapamon (One-to-Many)
- Một User có nhiều Japamon trong inventory
- Mỗi UserJapamon có current_level, current_exp, friendship riêng

### User → StudyProgress (One-to-Many)
- Một User có nhiều StudyProgress records
- Mỗi record track một VocabCard

### VocabCard → StudyProgress (One-to-Many)
- Một VocabCard có thể được nhiều User học
- Mỗi User có progress riêng cho cùng một card

### Japamon → UserJapamon (One-to-Many)
- Một Japamon có thể được nhiều User sở hữu
- Mỗi User có instance riêng với stats riêng

---

## 11. Flow API Endpoints Cần Thiết

### Authentication
- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `POST /auth/logout` - Đăng xuất

### User
- `GET /user/profile` - Lấy thông tin user
- `GET /user/stats` - Lấy game stats
- `PATCH /user/stats` - Cập nhật stats

### Japamon
- `GET /japamon` - Lấy danh sách Japamon
- `GET /japamon/:id` - Chi tiết Japamon
- `GET /user/japamon` - Lấy inventory của user
- `POST /user/japamon/:id/activate` - Set active Japamon
- `POST /user/japamon/:id/evolve` - Evolve Japamon

### VocabCard
- `GET /vocab` - Lấy danh sách cards (filter by topic, jlpt_level)
- `GET /vocab/:id` - Chi tiết card
- `GET /vocab/study-queue` - Lấy cards cần review

### StudyProgress
- `GET /study/progress` - Lấy progress của user
- `POST /study/progress` - Tạo/cập nhật progress
- `POST /study/complete` - Hoàn thành một card học

### Game
- `POST /game/study-complete` - Xử lý khi học xong (update EXP, Gold, Energy, Friendship)
- `GET /game/daily-quests` - Lấy daily quests
- `POST /game/claim-reward` - Nhận reward

---

## 12. Flow Frontend Screens

### Authentication Screens
1. **Login Screen** - Email/Password
2. **Register Screen** - Email/Password + Chọn starter Japamon

### Main Screens
3. **Home Screen** - Dashboard với stats, active Japamon, daily quests
4. **Study Screen** - Học từ vựng với card interface
5. **Inventory Screen** - Danh sách Japamon của user
6. **Japamon Detail Screen** - Chi tiết Japamon, stats, evolution
7. **Progress Screen** - Thống kê học tập, mastery scores
8. **Shop Screen** - Mua items, refill energy (future)

---

## 13. Flow State Management

### Global State (Redux/Zustand)
- `user` - User info, auth status
- `gameStats` - Level, EXP, Gold, Energy
- `activeJapamon` - Japamon đang được sử dụng
- `studyProgress` - Cache study progress
- `vocabCards` - Cache vocab cards

### Local State
- Study screen: Current card, answer, timer
- Inventory: Filter, sort options
- Battle: Combat state, turn order

---

## 14. Flow Data Flow Example

### Khi User học một card:

```
1. Frontend: User chọn đáp án
   ↓
2. Frontend: Gửi POST /study/complete
   {
     vocabCardId: 123,
     answer: "correct",
     activeJapamonId: 456
   }
   ↓
3. Backend: Xử lý
   - Kiểm tra Energy >= 10
   - Cập nhật StudyProgress (mastery_score)
   - Tính toán next_review_date
   - Cập nhật UserJapamon (friendship +1)
   - Cập nhật User (EXP +10, Gold +5, Energy -10)
   - Kiểm tra level up
   - Kiểm tra evolution
   ↓
4. Backend: Trả về response
   {
     success: true,
     rewards: { exp: 10, gold: 5 },
     mastery_score: 75,
     level_up: false,
     evolution_available: false
   }
   ↓
5. Frontend: Cập nhật UI
   - Hiển thị reward animation
   - Cập nhật stats
   - Load card tiếp theo
```

---

## 15. Flow Error Handling

### Common Errors:
- **Insufficient Energy**: Hiển thị modal "Hết năng lượng"
- **Network Error**: Retry mechanism, offline mode
- **Invalid Answer**: Hiển thị đáp án đúng, giảm mastery_score
- **Server Error**: Log error, hiển thị thông báo user-friendly

---

Đây là flow tổng quan của hệ thống JapaMon. Mỗi flow có thể được mở rộng và chi tiết hóa khi implement.

