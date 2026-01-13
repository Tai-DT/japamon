# Sơ Đồ Flow JapaMon

## 1. Flow Đăng Ký & Khởi Tạo

```
┌─────────────┐
│   Register  │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│ Create User     │
│ - email         │
│ - password_hash │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Init Game Stats │
│ - level: 1      │
│ - exp: 0        │
│ - gold: 0        │
│ - energy: 100   │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Select Starter  │
│ Japamon         │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Create          │
│ UserJapamon     │
│ - current_level: 1
│ - friendship: 0 │
└──────┬──────────┘
       │
       ▼
┌─────────────┐
│   Home      │
└─────────────┘
```

## 2. Flow Học Từ Vựng

```
┌─────────────┐
│ Study Screen│
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│ Load Study Queue│
│ (Spaced Rep)    │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Display Card    │
│ - Kanji         │
│ - Kana          │
│ - Meaning       │
│ - Audio         │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ User Answers    │
└──────┬──────────┘
       │
       ├─── Correct ───┐
       │               │
       └─── Wrong ────┘
       │               │
       ▼               ▼
┌──────────┐    ┌──────────┐
│ Update    │    │ Update    │
│ mastery   │    │ mastery   │
│ +10       │    │ -5        │
└─────┬─────┘    └─────┬─────┘
      │                │
      └────────┬───────┘
               │
               ▼
┌─────────────────┐
│ Update Progress  │
│ - mastery_score  │
│ - next_review    │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Update Game     │
│ - Energy -10    │
│ - EXP +10       │
│ - Gold +5       │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Update          │
│ Friendship +1   │
│ (Active Japamon)│
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Check Level Up  │
│ - User?         │
│ - Japamon?      │
│ - Evolution?    │
└──────┬──────────┘
       │
       ▼
┌─────────────┐
│ Next Card   │
└─────────────┘
```

## 3. Flow Level Up & Evolution

```
┌─────────────────┐
│ Friendship      │
│ Increases       │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Check Threshold │
│ friendship >=  │
│ level × 10      │
└──────┬──────────┘
       │
       ├─── YES ───┐
       │           │
       └─── NO ────┘
       │           │
       ▼           ▼
┌──────────┐  ┌──────────┐
│ Level Up │  │ Continue │
│ - level++│  │ Learning │
│ - stats++│  └──────────┘
└─────┬─────┘
      │
      ▼
┌─────────────────┐
│ Check Evolution │
│ level >=        │
│ evolution_level │
└──────┬──────────┘
       │
       ├─── YES ───┐
       │           │
       └─── NO ────┘
       │           │
       ▼           ▼
┌──────────┐  ┌──────────┐
│ Show     │  │ Done     │
│ Evolution│  └──────────┘
│ Screen   │
└─────┬─────┘
      │
      ▼
┌─────────────────┐
│ User Confirms   │
│ Evolution       │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Create New      │
│ Evolved Japamon │
│ - Higher stats  │
│ - New image     │
└─────────────────┘
```

## 4. Flow Spaced Repetition

```
┌─────────────────┐
│ Get Study Queue │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Filter Cards    │
│ - next_review   │
│   <= today      │
│ - Sort by       │
│   oldest first  │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Calculate       │
│ Review Date     │
│ Based on        │
│ mastery_score   │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ mastery 0-30:   │
│   +1 day        │
│ mastery 31-60:  │
│   +3 days       │
│ mastery 61-80:  │
│   +7 days       │
│ mastery 81-100: │
│   +30 days      │
└─────────────────┘
```

## 5. Flow Energy System

```
┌─────────────────┐
│ User Starts     │
│ Study Session    │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Check Energy    │
│ >= 10?          │
└──────┬──────────┘
       │
       ├─── YES ───┐
       │           │
       └─── NO ────┘
       │           │
       ▼           ▼
┌──────────┐  ┌──────────┐
│ Allow    │  │ Show     │
│ Study    │  │ Energy   │
│          │  │ Warning  │
└─────┬────┘  └─────┬────┘
      │             │
      │             ▼
      │      ┌──────────┐
      │      │ Options: │
      │      │ - Wait   │
      │      │ - Refill │
      │      │   (Gold) │
      │      └──────────┘
      │
      ▼
┌─────────────────┐
│ Study Card      │
│ Energy -10      │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Energy = 0?     │
└──────┬──────────┘
       │
       ├─── YES ───┐
       │           │
       └─── NO ────┘
       │           │
       ▼           ▼
┌──────────┐  ┌──────────┐
│ Block    │  │ Continue │
│ Study    │  │ Study    │
└──────────┘  └──────────┘
```

## 6. Flow Database Relationships

```
┌─────────┐
│  User   │
└────┬────┘
     │
     ├──────────────┬──────────────┐
     │              │              │
     ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│UserJapamon│  │StudyProgress│  │Game Stats│
│          │  │          │  │          │
│-level    │  │-mastery │  │-exp      │
│-exp      │  │-review   │  │-gold    │
│-friendship│  │-date     │  │-energy  │
└────┬─────┘  └────┬─────┘  └──────────┘
     │             │
     │             │
     ▼             ▼
┌─────────┐  ┌──────────┐
│Japamon  │  │VocabCard │
│         │  │          │
│-name    │  │-kanji    │
│-element │  │-kana     │
│-stats   │  │-meaning  │
└─────────┘  └──────────┘
```

## 7. Flow API Request/Response

```
┌─────────────┐
│  Frontend   │
│  (Expo)     │
└──────┬──────┘
       │
       │ POST /study/complete
       │ {
       │   vocabCardId: 123,
       │   answer: "correct",
       │   activeJapamonId: 456
       │ }
       │
       ▼
┌─────────────┐
│  Backend    │
│  (NestJS)   │
└──────┬──────┘
       │
       │ 1. Validate Energy
       │ 2. Update StudyProgress
       │ 3. Update UserJapamon
       │ 4. Update User Stats
       │ 5. Check Level Up
       │ 6. Check Evolution
       │
       ▼
┌─────────────┐
│  Database   │
│  (Prisma)   │
└──────┬──────┘
       │
       │ UPDATE queries
       │
       ▼
┌─────────────┐
│  Response   │
│  {
│    success: true,
│    rewards: {...},
│    mastery_score: 75,
│    level_up: false
│  }
│
       ▼
┌─────────────┐
│  Frontend   │
│  Update UI │
└─────────────┘
```

---

Các flow này mô tả cách hệ thống hoạt động từ góc độ người dùng và kỹ thuật.

