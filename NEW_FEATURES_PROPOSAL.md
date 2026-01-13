# 🚀 Đề Xuất Tính Năng Mới - JapaMon

## 📋 Các Tính Năng Đề Xuất

### 1. 📅 Daily Quests (Thử Thách Hàng Ngày) ⭐⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Thử thách hàng ngày để tăng engagement và reward users

**Tính năng**:
- Tự động tạo quest mỗi ngày
- Các loại quest:
  - Học X từ vựng
  - Đạt streak Y ngày
  - Hoàn thành Y quiz đúng
  - Win Y challenges
- Reward khi hoàn thành (EXP, Gold, Items)
- Reset mỗi ngày

**CSDL cần thêm**:
```prisma
model DailyQuest {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  questType     String   @map("quest_type") // "study_cards", "streak", "quiz", "challenge"
  targetValue   Int      @map("target_value")
  currentValue  Int      @default(0) @map("current_value")
  rewardExp     Int      @default(0) @map("reward_exp")
  rewardGold    Int      @default(0) @map("reward_gold")
  status        String   @default("active") // active, completed, claimed
  questDate     DateTime @map("quest_date") // Ngày của quest
  completedAt   DateTime? @map("completed_at")
  claimedAt     DateTime? @map("claimed_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([userId, questDate, questType])
  @@index([userId, questDate])
  @@map("daily_quests")
}
```

---

### 2. 🔄 Vocab Review Queue (Hệ Thống Ôn Tập) ⭐⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Hệ thống ôn tập thông minh dựa trên spaced repetition

**Tính năng**:
- Tự động tạo review queue dựa trên:
  - Cards cần review (nextReviewDate <= today)
  - Cards có masteryScore thấp
  - Cards chưa học trong X ngày
- Priority system: Cards quan trọng hơn được ưu tiên
- Review session tracking
- Progress tracking cho review sessions

**CSDL cần thêm**:
```prisma
model ReviewSession {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  startedAt     DateTime @default(now()) @map("started_at")
  completedAt   DateTime? @map("completed_at")
  cardsReviewed Int      @default(0) @map("cards_reviewed")
  correctCount  Int      @default(0) @map("correct_count")
  incorrectCount Int     @default(0) @map("incorrect_count")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, startedAt])
  @@map("review_sessions")
}
```

**Note**: Sử dụng StudyProgress hiện có với nextReviewDate

---

### 3. 📊 Learning Analytics Dashboard ⭐⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH-CAO**

**Mô tả**: Dashboard phân tích tiến độ học tập chi tiết

**Tính năng**:
- Weekly/Monthly progress charts
- Learning velocity (tốc độ học)
- Mastery distribution (phân bố mastery scores)
- Topic/JLPT level breakdown
- Study time tracking
- Performance trends

**CSDL**: Sử dụng dữ liệu từ StudyProgress, StudySession, ReviewSession

---

### 4. 🔔 Study Reminders (Nhắc Nhở Học Tập) ⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH**

**Mô tả**: Nhắc nhở user học tập theo lịch

**Tính năng**:
- Set reminder times
- Notification khi đến giờ học
- Reminder preferences (daily, specific days)
- Snooze functionality

**CSDL cần thêm**:
```prisma
model StudyReminder {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  time          String   // HH:mm format
  daysOfWeek    String   @map("days_of_week") // "1,2,3,4,5" (Mon-Fri)
  isActive      Boolean  @default(true) @map("is_active")
  createdAt     DateTime @default(now()) @map("created_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@map("study_reminders")
}
```

---

### 5. 📚 Vocab Collections (Bộ Sưu Tập Từ Vựng) ⭐⭐⭐⭐
**Mức độ ưu tiên: TRUNG BÌNH**

**Mô tả**: Tạo bộ sưu tập từ vựng tùy chỉnh

**Tính năng**:
- Tạo collection với tên và mô tả
- Thêm/xóa vocab cards vào collection
- Share collections với bạn bè
- Study từ collection
- Public/Private collections

**CSDL cần thêm**:
```prisma
model VocabCollection {
  id            Int      @id @default(autoincrement())
  userId        Int      @map("user_id")
  name          String
  description   String?
  isPublic      Boolean  @default(false) @map("is_public")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  items         VocabCollectionItem[]
  
  @@index([userId])
  @@index([isPublic])
  @@map("vocab_collections")
}

model VocabCollectionItem {
  id            Int      @id @default(autoincrement())
  collectionId  Int      @map("collection_id")
  vocabCardId   Int      @map("vocab_card_id")
  addedAt       DateTime @default(now()) @map("added_at")
  
  collection    VocabCollection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  vocabCard     VocabCard @relation(fields: [vocabCardId], references: [id], onDelete: Cascade)
  
  @@unique([collectionId, vocabCardId])
  @@index([collectionId])
  @@map("vocab_collection_items")
}
```

---

### 6. ⚡ Energy Regeneration System ⭐⭐⭐⭐
**Mức độ ưu tiên: CAO**

**Mô tả**: Tự động regenerate energy theo thời gian

**Tính năng**:
- Energy tự động tăng theo thời gian (ví dụ: 1 energy/5 phút)
- Max energy cap
- Premium users có thể có energy regeneration nhanh hơn
- Energy boost items

**Implementation**: Cron job hoặc tính toán khi user login

---

## 🎯 Ưu Tiên Implementation

### Phase 1 (Ngay lập tức):
1. ✅ **Daily Quests** - Tăng engagement, reward system
2. ✅ **Vocab Review Queue** - Cải thiện learning experience
3. ✅ **Energy Regeneration** - Core game mechanic

### Phase 2:
4. ✅ **Vocab Collections** - User customization
5. ✅ **Learning Analytics** - Data insights

### Phase 3:
6. Study Reminders - Nice to have

---

## 💡 Implementation Strategy

1. **Daily Quests**: Auto-generate mỗi ngày, track progress, reward system
2. **Review Queue**: Extend StudyProgress với review queue logic
3. **Energy Regeneration**: Background job hoặc tính toán real-time
4. **Collections**: CRUD operations, sharing, study from collection
5. **Analytics**: Aggregate data từ các tables hiện có
