# 📝 Hệ Thống Thi JLPT

## 📋 Tổng Quan

Hệ thống thi JLPT (Japanese Language Proficiency Test) đã được tích hợp vào ứng dụng, cho phép người dùng:
- Thi thử các cấp độ N5, N4, N3, N2, N1
- Làm bài thi với câu hỏi từ Vocabulary, Kanji, Grammar và Reading
- Xem kết quả và thống kê
- Theo dõi lịch sử thi

---

## 🎯 Cấu Trúc Test

### Các Cấp Độ JLPT:

| Level | Vocab | Kanji | Grammar | Reading | Time Limit | Passing Score |
|-------|-------|-------|---------|---------|------------|---------------|
| N5    | 20    | 15    | 15      | 5       | 60 phút    | 60%           |
| N4    | 25    | 20    | 20      | 8       | 90 phút    | 60%           |
| N3    | 30    | 25    | 25      | 10      | 120 phút   | 60%           |
| N2    | 35    | 30    | 30      | 12      | 150 phút   | 60%           |
| N1    | 40    | 35    | 35      | 15      | 180 phút   | 60%           |

---

## 📊 Database Model

### JLPTTest Model:

```prisma
model JLPTTest {
  id            Int       @id @default(autoincrement())
  userId        Int       @map("user_id")
  jlptLevel     String    @map("jlpt_level") // N5, N4, N3, N2, N1
  status        String    @default("pending") // pending, in_progress, completed, expired
  timeLimit     Int       @map("time_limit") // Time limit in minutes
  questions     String    // JSON array of questions
  answers       String?   // JSON object {questionId: answer}
  score         Int?      // Final score (0-100)
  totalQuestions Int      @default(0) @map("total_questions")
  correctAnswers Int      @default(0) @map("correct_answers")
  passed        Boolean?  // true if score >= passing score
  startedAt     DateTime? @map("started_at")
  completedAt   DateTime? @map("completed_at")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([jlptLevel])
  @@index([status])
  @@index([createdAt])
  @@map("jlpt_tests")
}
```

---

## 🔧 API Endpoints

### 1. **Get Test Configuration**
```http
GET /jlpt/config/:level
```
Trả về cấu hình test cho level (N5-N1)

### 2. **Start Test**
```http
POST /jlpt/start
Body: {
  "jlptLevel": "N5"
}
```
Tạo test mới và trả về questions

### 3. **Get Test**
```http
GET /jlpt/test/:id
```
Lấy thông tin test (questions + answers nếu đã complete)

### 4. **Submit Answer**
```http
POST /jlpt/test/:id/answer
Body: {
  "questionId": "vocab_123",
  "answer": "water"
}
```
Submit câu trả lời cho một question

### 5. **Complete Test**
```http
POST /jlpt/test/:id/complete
```
Hoàn thành test và tính điểm

### 6. **Get Test History**
```http
GET /jlpt/history?jlptLevel=N5
```
Lấy lịch sử tests của user

### 7. **Get Statistics**
```http
GET /jlpt/statistics
```
Lấy thống kê tests của user

---

## 📝 Question Types

### 1. **Vocabulary Questions**
- Hiển thị: Kana + Romaji
- Câu hỏi: "Nghĩa của từ [kana] ([romaji]) là gì?"
- Đáp án: 4 lựa chọn (1 đúng + 3 sai)

### 2. **Kanji Questions**
- Hiển thị: Kanji character
- Câu hỏi: "Nghĩa của chữ [kanji] là gì?"
- Đáp án: 4 lựa chọn (1 đúng + 3 sai)

### 3. **Grammar Questions**
- Hiển thị: Grammar structure
- Câu hỏi: "Nghĩa của cấu trúc [structure] là gì?"
- Đáp án: 4 lựa chọn (1 đúng + 3 sai)

### 4. **Reading Questions**
- Hiển thị: Đoạn văn (từ grammar examples)
- Câu hỏi: "Đọc đoạn văn sau và chọn nghĩa đúng: [passage]"
- Đáp án: 4 lựa chọn (1 đúng + 3 sai)

---

## 🎮 Flow Test

1. **User chọn level** → `POST /jlpt/start`
2. **System generate questions** từ Vocab, Kanji, Grammar theo level
3. **User làm bài** → `POST /jlpt/test/:id/answer` (cho mỗi question)
4. **User submit** → `POST /jlpt/test/:id/complete`
5. **System tính điểm** và update user stats nếu pass
6. **User xem kết quả** → `GET /jlpt/test/:id`

---

## 📈 Scoring System

- **Score Calculation**: `(correctAnswers / totalQuestions) * 100`
- **Passing Score**: 60% (có thể config theo level)
- **Rewards khi pass**:
  - EXP: +200
  - Gold: +100

---

## 🔒 Rules & Constraints

1. **Một test active tại một thời điểm**: User không thể start test mới nếu đang có test pending/in_progress
2. **Time Limit**: Test tự động expire sau time limit
3. **Question Shuffling**: Questions được shuffle ngẫu nhiên
4. **Answer Validation**: Flexible matching (case-insensitive, trim whitespace)

---

## 📊 Admin Dashboard

### Features:
- Xem danh sách tất cả tests
- Thống kê tổng quan:
  - Tổng số test
  - Số test đã pass/fail
  - Điểm trung bình
  - Thống kê theo level
- Filter và search tests

### Endpoints:
- `GET /admin/jlpt-tests` - Lấy danh sách tests
- `GET /admin/jlpt-statistics` - Lấy thống kê tổng quan

---

## 🚀 Usage Examples

### Start N5 Test:
```bash
POST /jlpt/start
{
  "jlptLevel": "N5"
}

Response: {
  "id": 1,
  "userId": 1,
  "jlptLevel": "N5",
  "status": "in_progress",
  "timeLimit": 60,
  "questions": [
    {
      "id": "vocab_1",
      "type": "vocab",
      "question": "Nghĩa của từ \"みず\" (mizu) là gì?",
      "options": [
        {"text": "water", "isCorrect": true},
        {"text": "fire", "isCorrect": false},
        ...
      ]
    },
    ...
  ]
}
```

### Submit Answer:
```bash
POST /jlpt/test/1/answer
{
  "questionId": "vocab_1",
  "answer": "water"
}

Response: {
  "isCorrect": true,
  "correctAnswer": "water"
}
```

### Complete Test:
```bash
POST /jlpt/test/1/complete

Response: {
  "id": 1,
  "status": "completed",
  "score": 75,
  "passed": true,
  "correctAnswers": 41,
  "totalQuestions": 55,
  ...
}
```

---

## 🔮 Future Enhancements

- [ ] Timer countdown trong frontend
- [ ] Auto-submit khi hết thời gian
- [ ] Review answers sau khi complete
- [ ] Detailed explanations cho từng question
- [ ] Mock test mode (không tính điểm)
- [ ] Practice mode (unlimited time)
- [ ] Listening comprehension questions
- [ ] Writing section (typing answers)
- [ ] Test certificates (PDF generation)
- [ ] Leaderboard cho từng level
- [ ] Test recommendations dựa trên performance

---

## 📝 Notes

1. **Questions được lưu dưới dạng JSON** trong database để dễ quản lý
2. **Answers được lưu real-time** khi user submit từng câu
3. **Score chỉ được tính khi complete** test
4. **User stats được update tự động** khi pass test
5. **Questions được shuffle** để tránh pattern
