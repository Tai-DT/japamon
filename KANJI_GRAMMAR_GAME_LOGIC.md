# 🎮 Logic Trò Chơi Kanji và Ngữ Pháp

## 📋 Tổng Quan

Hệ thống đã được mở rộng với logic trò chơi đầy đủ cho **Kanji** và **Grammar**, bao gồm:
- Quiz/Practice mode
- Battle mode tích hợp
- Study progress tracking
- Nhiều loại câu hỏi khác nhau

---

## 🎯 Kanji Game Logic

### 1. **Quiz/Practice Mode**

#### Endpoints:
- `GET /kanji/quiz/generate` - Tạo quiz với các câu hỏi ngẫu nhiên
- `POST /kanji/quiz/practice` - Tạo practice session
- `POST /kanji/quiz/submit` - Submit câu trả lời

#### Các Loại Câu Hỏi:

**Type 1: Meaning (Nghĩa)**
- Hiển thị: Kanji character
- Câu hỏi: "Nghĩa của chữ [kanji] là gì?"
- Đáp án: Chọn nghĩa đúng từ 4 lựa chọn

**Type 2: Character (Chữ)**
- Hiển thị: Nghĩa tiếng Việt/English
- Câu hỏi: "Chữ kanji nào có nghĩa là [meaning]?"
- Đáp án: Chọn kanji đúng từ 4 lựa chọn

**Type 3: Reading (Cách đọc)**
- Hiển thị: Kanji character
- Câu hỏi: "Cách đọc của chữ [kanji] là gì?"
- Đáp án: Chọn on-yomi hoặc kun-yomi đúng

**Type 4: Stroke Count (Số nét)**
- Hiển thị: Kanji character
- Câu hỏi: "Chữ [kanji] có bao nhiêu nét?"
- Đáp án: Chọn số nét đúng

### 2. **Battle Mode**

#### Tích hợp vào Battle System:
- Battle type: `kanji`
- Sử dụng Kanji models thay vì VocabCard
- Dựa trên study progress của cả 2 người chơi
- Tự động fallback về VocabCard nếu không đủ Kanji đã học

#### Logic:
1. Lấy Kanji đã học của cả 2 người chơi (masteryScore >= 50)
2. Tìm intersection (kanji chung)
3. Tạo câu hỏi từ kanji chung
4. Nếu không đủ, fallback về VocabCard với kanji

---

## 📚 Grammar Game Logic

### 1. **Quiz/Practice Mode**

#### Endpoints:
- `GET /grammar/quiz/generate` - Tạo quiz với các câu hỏi ngẫu nhiên
- `POST /grammar/quiz/practice` - Tạo practice session
- `POST /grammar/quiz/submit` - Submit câu trả lời

#### Các Loại Câu Hỏi:

**Type 1: Structure (Cấu trúc)**
- Hiển thị: Nghĩa của cấu trúc
- Câu hỏi: "Cấu trúc ngữ pháp nào có nghĩa là [meaning]?"
- Đáp án: Chọn cấu trúc đúng (ví dụ: "〜は〜です")

**Type 2: Meaning (Nghĩa)**
- Hiển thị: Cấu trúc ngữ pháp
- Câu hỏi: "Nghĩa của cấu trúc [structure] là gì?"
- Đáp án: Chọn nghĩa đúng

**Type 3: Usage (Cách sử dụng)**
- Hiển thị: Câu ví dụ với chỗ trống
- Câu hỏi: "Điền vào chỗ trống: [incomplete sentence]"
- Đáp án: Chọn cấu trúc đúng để điền

**Type 4: Complete (Hoàn thành câu)**
- Hiển thị: Cấu trúc ngữ pháp
- Câu hỏi: "Câu nào sử dụng đúng cấu trúc [structure]?"
- Đáp án: Chọn câu ví dụ đúng

### 2. **Battle Mode**

#### Tích hợp vào Battle System:
- Battle type: `grammar`
- Sử dụng Grammar models thay vì VocabCard
- Dựa trên study progress của cả 2 người chơi
- Tự động fallback về VocabCard nếu không đủ Grammar đã học

#### Logic:
1. Lấy Grammar đã học của cả 2 người chơi (masteryScore >= 50)
2. Tìm intersection (grammar chung)
3. Tạo câu hỏi từ grammar chung với ví dụ
4. Nếu không đủ, fallback về VocabCard

---

## 📊 Study Progress Tracking

### Kanji Study Progress:
- `masteryScore`: 0-100 (tăng/giảm theo đúng/sai)
- `nextReviewDate`: Ngày review tiếp theo
- `reviewCount`: Số lần đã review
- `correctCount`: Số lần trả lời đúng
- `incorrectCount`: Số lần trả lời sai

### Grammar Study Progress:
- Tương tự Kanji Study Progress
- Tracking riêng cho từng điểm ngữ pháp

---

## 🔧 API Endpoints

### Kanji Endpoints:

```typescript
// Generate quiz
GET /kanji/quiz/generate?jlptLevel=N5&count=10&types=meaning,character

// Practice session
POST /kanji/quiz/practice?jlptLevel=N5&count=20

// Submit answer
POST /kanji/quiz/submit
Body: {
  kanjiId: number,
  answer: string,
  responseTime: number
}
```

### Grammar Endpoints:

```typescript
// Generate quiz
GET /grammar/quiz/generate?jlptLevel=N5&count=10&types=structure,meaning

// Practice session
POST /grammar/quiz/practice?jlptLevel=N5&count=20

// Submit answer
POST /grammar/quiz/submit
Body: {
  grammarId: number,
  answer: string,
  responseTime: number
}
```

### Battle Endpoints (Updated):

```typescript
// Create battle with kanji/grammar type
POST /battles/create
Body: {
  japamonId: number,
  battleType: 'kanji' | 'grammar', // New types
  opponentId: number,
  opponentJapamonId: number
}

// Submit answer (works with kanji/grammar)
POST /battles/:id/vocab-answer
Body: {
  vocabCardId: number, // Can be kanjiId or grammarId
  answer: string,
  responseTime: number
}
```

---

## 🎲 Question Generation Logic

### Kanji Questions:
1. **Priority**: Dựa trên `nextReviewDate` (spaced repetition)
2. **Fallback**: Random N5 kanji nếu chưa học đủ
3. **Variety**: Xoay vòng các loại câu hỏi
4. **Options**: Tạo 4 lựa chọn (1 đúng + 3 sai từ kanji khác)

### Grammar Questions:
1. **Priority**: Dựa trên `nextReviewDate`
2. **Fallback**: Random N5 grammar nếu chưa học đủ
3. **Variety**: Xoay vòng các loại câu hỏi
4. **Examples**: Sử dụng ví dụ từ Grammar model
5. **Options**: Tạo 4 lựa chọn (1 đúng + 3 sai từ grammar khác)

---

## 🔄 Answer Validation

### Kanji:
- Flexible matching:
  - Character match (exact)
  - Meaning match (case-insensitive)
  - Reading match (on-yomi hoặc kun-yomi)
  - Stroke count match

### Grammar:
- Flexible matching:
  - Structure match (exact)
  - Meaning match (case-insensitive)
  - Example sentence match

---

## 📈 Progress Updates

### Khi trả lời đúng:
- `masteryScore` +5 (max 100)
- `correctCount` +1
- `nextReviewDate` = tomorrow

### Khi trả lời sai:
- `masteryScore` -5 (min 0)
- `incorrectCount` +1
- `nextReviewDate` = today (review ngay)

### Spaced Repetition:
- Kanji/Grammar với `nextReviewDate` sớm nhất sẽ được ưu tiên
- Giúp học hiệu quả hơn

---

## 🎮 Battle Integration

### Kanji Battle:
- Sử dụng `generateKanjiQuestionsFromKanji()`
- Yêu cầu: Cả 2 người chơi đã học ít nhất 10 kanji chung
- Fallback: Nếu không đủ, dùng VocabCard với kanji

### Grammar Battle:
- Sử dụng `generateGrammarQuestionsFromGrammar()`
- Yêu cầu: Cả 2 người chơi đã học ít nhất 10 grammar chung
- Fallback: Nếu không đủ, dùng VocabCard

### Answer Checking:
- Battle service tự động detect loại question
- Check answer dựa trên Kanji/Grammar models
- Update study progress sau mỗi câu trả lời

---

## 🚀 Usage Examples

### 1. Practice Kanji:
```bash
# Get practice session
POST /kanji/quiz/practice?jlptLevel=N5&count=20

# Submit answers
POST /kanji/quiz/submit
{
  "kanjiId": 1,
  "answer": "日",
  "responseTime": 2000
}
```

### 2. Practice Grammar:
```bash
# Get practice session
POST /grammar/quiz/practice?jlptLevel=N5&count=20

# Submit answers
POST /grammar/quiz/submit
{
  "grammarId": 1,
  "answer": "〜は〜です",
  "responseTime": 3000
}
```

### 3. Kanji Battle:
```bash
# Create battle
POST /battles/create
{
  "japamonId": 1,
  "battleType": "kanji",
  "opponentId": 2,
  "opponentJapamonId": 3
}
```

### 4. Grammar Battle:
```bash
# Create battle
POST /battles/create
{
  "japamonId": 1,
  "battleType": "grammar",
  "opponentId": 2,
  "opponentJapamonId": 3
}
```

---

## 📝 Notes

1. **Study Progress**: Tự động tracking khi làm quiz/practice
2. **Spaced Repetition**: Ưu tiên kanji/grammar cần review
3. **Battle Compatibility**: Tích hợp hoàn toàn với battle system hiện có
4. **Fallback Logic**: Luôn có fallback về VocabCard nếu không đủ data
5. **Flexible Matching**: Answer checking linh hoạt, chấp nhận nhiều format

---

## 🔮 Future Enhancements

- [ ] Stroke order practice (vẽ kanji)
- [ ] Grammar pattern matching (tìm pattern trong câu)
- [ ] Kanji composition (ghép kanji thành từ)
- [ ] Grammar conjugation practice
- [ ] Multi-player grammar challenges
- [ ] Daily kanji/grammar goals
- [ ] Achievement system cho kanji/grammar mastery
