# Đề Xuất Tính Năng Mới - Tận Dụng CSDL Tiếng Nhật

## 🎯 Các Tính Năng Đề Xuất

### 1. 📚 Study Together (Học Cùng Bạn Bè) ⭐⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Tạo phòng học cùng bạn bè, cùng học từ vựng và thi đua

**Tính năng**:
- Tạo Study Room với bạn bè
- Cùng học cùng một bộ từ vựng (topic/JLPT level)
- Real-time progress tracking
- Leaderboard trong room
- Chat trong room để trao đổi

**CSDL cần thêm**:
```prisma
model StudyRoom {
  id            Int      @id @default(autoincrement())
  creatorId     Int      @map("creator_id")
  name          String
  topic         String?  // Optional: focus on specific topic
  jlptLevel     String?  @map("jlpt_level") // Optional: focus on JLPT level
  status        String   @default("active") // active, completed
  createdAt     DateTime @default(now()) @map("created_at")
  
  participants  StudyRoomParticipant[]
  studySessions StudySession[]
}

model StudyRoomParticipant {
  id            Int      @id @default(autoincrement())
  studyRoomId   Int      @map("study_room_id")
  userId        Int      @map("user_id")
  cardsStudied  Int      @default(0) @map("cards_studied")
  correctCount  Int      @default(0) @map("correct_count")
  joinedAt      DateTime @default(now()) @map("joined_at")
  
  studyRoom     StudyRoom @relation(fields: [studyRoomId], references: [id])
  user          User     @relation(fields: [userId], references: [id])
  
  @@unique([studyRoomId, userId])
}

model StudySession {
  id            Int      @id @default(autoincrement())
  studyRoomId   Int      @map("study_room_id")
  userId        Int      @map("user_id")
  vocabCardId   Int      @map("vocab_card_id")
  isCorrect     Boolean  @map("is_correct")
  responseTime  Int      @map("response_time") // milliseconds
  createdAt     DateTime @default(now()) @map("created_at")
  
  studyRoom     StudyRoom @relation(fields: [studyRoomId], references: [id])
  vocabCard     VocabCard @relation(fields: [vocabCardId], references: [id])
  user          User     @relation(fields: [userId], references: [id])
}
```

**API Endpoints**:
- `POST /study-rooms` - Tạo study room
- `POST /study-rooms/:id/join` - Join room
- `GET /study-rooms/:id` - Lấy thông tin room
- `GET /study-rooms/:id/leaderboard` - Leaderboard
- `POST /study-rooms/:id/study` - Submit study session
- `GET /study-rooms/:id/progress` - Progress của tất cả participants

**Frontend**: StudyRoomScreen với real-time updates

---

### 2. 🏆 Vocab Challenge (Thách Đố Từ Vựng) ⭐⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Gửi thách đố từ vựng cho bạn bè qua chat hoặc trực tiếp

**Tính năng**:
- Chọn từ vựng để thách đố bạn bè
- Gửi challenge qua chat hoặc notification
- Bạn bè nhận challenge và làm bài
- So sánh kết quả và điểm số
- Reward cho người thắng

**CSDL cần thêm**:
```prisma
model VocabChallenge {
  id            Int      @id @default(autoincrement())
  challengerId  Int      @map("challenger_id")
  opponentId    Int      @map("opponent_id")
  vocabCardId   Int      @map("vocab_card_id")
  status        String   @default("pending") // pending, accepted, completed, expired
  challengerScore Int?   @map("challenger_score") // 0-100
  opponentScore   Int?   @map("opponent_score")
  challengerTime  Int?   @map("challenger_time") // milliseconds
  opponentTime     Int?   @map("opponent_time")
  winnerId      Int?     @map("winner_id")
  createdAt     DateTime @default(now()) @map("created_at")
  completedAt   DateTime? @map("completed_at")
  
  challenger    User     @relation("ChallengerChallenges", fields: [challengerId], references: [id])
  opponent      User     @relation("OpponentChallenges", fields: [opponentId], references: [id])
  vocabCard     VocabCard @relation(fields: [vocabCardId], references: [id])
  winner        User?    @relation("WonChallenges", fields: [winnerId], references: [id])
}
```

**API Endpoints**:
- `POST /vocab-challenges` - Tạo challenge
- `GET /vocab-challenges` - Lấy challenges (sent/received)
- `POST /vocab-challenges/:id/accept` - Chấp nhận challenge
- `POST /vocab-challenges/:id/submit` - Submit answer
- `GET /vocab-challenges/:id/result` - Xem kết quả

**Frontend**: 
- Button "Challenge" trong ConversationScreen
- VocabChallengeScreen để làm challenge
- Notification khi nhận challenge

---

### 3. 📊 Friend Study Stats (Thống Kê Học Tập Bạn Bè) ⭐⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH-CAO**

**Mô tả**: Xem thống kê học tập của bạn bè để thi đua

**Tính năng**:
- Xem số từ đã học của bạn bè
- Xem mastery score trung bình
- Xem study streak
- So sánh với bản thân
- Leaderboard bạn bè

**API Endpoints** (sử dụng CSDL hiện có):
- `GET /friends/:friendId/stats` - Stats của bạn bè
- `GET /friends/leaderboard` - Leaderboard bạn bè
- `GET /study-progress/comparison/:friendId` - So sánh progress

**Frontend**: 
- Tab trong FriendsScreen: "Stats"
- FriendStatsScreen với charts và comparisons

---

### 4. 🔥 Study Streak (Chuỗi Ngày Học) ⭐⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH**

**Mô tả**: Track chuỗi ngày học liên tiếp, share với bạn bè

**CSDL cần thêm**:
```prisma
model StudyStreak {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  currentStreak Int      @default(0) @map("current_streak")
  longestStreak Int      @default(0) @map("longest_streak")
  lastStudyDate DateTime? @map("last_study_date")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([userId])
}
```

**Tính năng**:
- Tự động track khi user học từ vựng
- Hiển thị streak trong Profile
- Share streak với bạn bè qua chat
- Reward cho streak milestones (7, 30, 100 ngày)

**API Endpoints**:
- `GET /study-streak` - Lấy streak của user
- `GET /friends/streaks` - Streaks của bạn bè

---

### 5. 💬 Vocab Quiz trong Chat ⭐⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Gửi quiz từ vựng cho bạn bè qua chat

**Tính năng**:
- Button "Send Quiz" trong ConversationScreen
- Chọn từ vựng từ CSDL
- Tạo quiz message với multiple choice
- Bạn bè trả lời trong chat
- Tự động check đáp án và hiển thị kết quả

**CSDL**: Sử dụng Message model với `messageType: 'quiz'`

**Message format**:
```json
{
  "type": "quiz",
  "vocabCardId": 123,
  "question": "What does こんにちは mean?",
  "options": ["Hello", "Goodbye", "Thank you", "Sorry"],
  "correctAnswer": 0,
  "answeredBy": [],
  "results": {}
}
```

**API**: Extend MessagesService để handle quiz messages

**Frontend**: 
- QuizMessageComponent trong ConversationScreen
- Auto-submit và show results

---

### 6. 📅 Daily Vocab Share (Chia Sẻ Từ Vựng Hàng Ngày) ⭐⭐⭐
**Mức độ ưu tiên: THẤP-TRUNG BÌNH**

**Mô tả**: Tự động share từ vựng đã học với bạn bè mỗi ngày

**Tính năng**:
- Tự động chọn 1-3 từ vựng đã học tốt nhất trong ngày
- Share vào feed hoặc gửi cho bạn bè
- Bạn bè có thể học từ đó và nhận bonus

**CSDL**: Sử dụng Message với `messageType: 'vocab_share'`

---

### 7. 🎯 Study Goals (Mục Tiêu Học Tập) ⭐⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH**

**Mô tả**: Đặt mục tiêu học tập và share với bạn bè

**CSDL cần thêm**:
```prisma
model StudyGoal {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  title         String
  description   String?
  targetCount   Int      @map("target_count") // Số từ cần học
  currentCount  Int      @default(0) @map("current_count")
  deadline      DateTime?
  status        String   @default("active") // active, completed, failed
  createdAt     DateTime @default(now()) @map("created_at")
  completedAt   DateTime? @map("completed_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Tính năng**:
- Đặt mục tiêu (ví dụ: "Học 50 từ N5 trong tháng này")
- Share goal với bạn bè
- Track progress
- Notification khi hoàn thành

---

### 8. 🏅 Achievements & Badges ⭐⭐⭐
**Mức độ ưu tiên: THẤP**

**Mô tả**: Badges và achievements dựa trên học tập

**CSDL cần thêm**:
```prisma
model Achievement {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  type          String   // "vocab_master", "streak_7", "challenge_winner", etc.
  title         String
  description   String
  unlockedAt    DateTime @default(now()) @map("unlocked_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([userId, type])
}
```

**Tính năng**:
- Unlock achievements khi đạt milestones
- Share achievements với bạn bè
- Display trong profile

---

## 🎯 Ưu Tiên Implementation

### Phase 1 (Ngay lập tức) - Tận dụng tốt nhất CSDL:
1. ✅ **Vocab Quiz trong Chat** - Dễ implement, tích hợp tốt với chat
2. ✅ **Friend Study Stats** - Sử dụng CSDL hiện có, không cần migration
3. ✅ **Study Streak** - Đơn giản, tăng engagement

### Phase 2 (Sau Phase 1):
4. ✅ **Vocab Challenge** - Tận dụng CSDL vocab, tạo competitive element
5. ✅ **Study Together** - Tạo community learning

### Phase 3 (Tùy chọn):
6. Study Goals
7. Daily Vocab Share
8. Achievements & Badges

---

## 💡 Lợi Ích

1. **Tăng Engagement**: Social features giúp user học nhiều hơn
2. **Tận dụng CSDL**: Sử dụng VocabCard và StudyProgress hiện có
3. **Competitive**: Thêm yếu tố thi đua giữa bạn bè
4. **Community**: Tạo cộng đồng học tập
5. **Retention**: Streak và goals giúp user quay lại hàng ngày

---

## 📝 Implementation Notes

- Tất cả tính năng đều tích hợp với hệ thống Friends/Chat đã có
- Có thể implement từng tính năng độc lập
- Sử dụng tối đa CSDL hiện có để giảm migration
- Real-time features có thể dùng polling trước, upgrade WebSocket sau
