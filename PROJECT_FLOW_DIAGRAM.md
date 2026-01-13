# 🎮 JapaMon - Flow Diagrams

## 📊 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      JapaMon Ecosystem                        │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Mobile     │         │    Backend   │         │    Admin     │
│    App       │◄───────►│   (NestJS)   │◄───────►│  Dashboard   │
│  (Expo RN)   │         │              │         │   (React)    │
└──────────────┘         └──────────────┘         └──────────────┘
       │                        │                        │
       │                        │                        │
       ▼                        ▼                        ▼
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│  AsyncStorage│         │   SQLite     │         │   Browser    │
│   (Tokens)   │         │   (Prisma)   │         │  (LocalStorage)│
└──────────────┘         └──────────────┘         └──────────────┘
                                │
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Stripe     │         │   PokeAPI    │         │  Yahoo JP    │
│  (Payments)  │         │  (Pokemon)   │         │ (Images)      │
└──────────────┘         └──────────────┘         └──────────────┘
```

---

## 🔄 User Journey Flow

```
                    ┌─────────────┐
                    │   START     │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Register  │
                    │   / Login   │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │  Home Screen │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   Study     │   │   Battle    │   │   Social    │
│  Vocabulary │   │   System    │   │   Features  │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘
        │                 │                 │
        │                 │                 │
        ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│ Collect    │   │  Unlock PK  │   │  Friends &  │
│  Japamon   │   │   Access     │   │    Chat     │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘
        │                 │                 │
        │                 │                 │
        └─────────────────┼─────────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Progress  │
                    │   & Stats   │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │  Level Up   │
                    │  & Rewards  │
                    └─────────────┘
```

---

## 📚 Study Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    STUDY VOCABULARY FLOW                    │
└─────────────────────────────────────────────────────────────┘

[User] → [Study Screen]
    │
    ├─→ [Select Topic/JLPT Level]
    │       │
    │       └─→ [Load VocabCards]
    │               │
    │               └─→ [Display Card]
    │                       │
    │                       ├─→ [View Card]
    │                       │   - Kanji, Kana, Meaning
    │                       │   - Image, Audio
    │                       │
    │                       └─→ [Practice]
    │                           │
    │                           ├─→ [Multiple Choice]
    │                           ├─→ [Typing]
    │                           └─→ [Matching]
    │                               │
    │                               └─→ [Submit Answer]
    │                                       │
    │                                       ├─→ [Correct] ──┐
    │                                       │               │
    │                                       └─→ [Wrong]     │
    │                                                       │
    │                                                       ▼
    │                                           [Update Systems]
    │                                               │
    │                       ┌───────────────────────┼───────────────────────┐
    │                       │                       │                       │
    │                       ▼                       ▼                       ▼
    │               [StudyProgress]         [User Stats]          [Japamon]
    │               - Mastery +10           - EXP +10              - Friendship +1
    │               - Review date          - Gold +5
    │                                     - Energy -10
    │                                                       │
    │                                                       ▼
    │                                           [Check Milestones]
    │                                               │
    │                       ┌───────────────────────┼───────────────────────┐
    │                       │                       │                       │
    │                       ▼                       ▼                       ▼
    │               [Level Up?]            [Japamon Unlock?]      [Achievement?]
    │                       │                       │                       │
    │                       └───────────────────────┼───────────────────────┘
    │                                               │
    │                                               ▼
    │                                       [Load Next Card]
    │                                               │
    │                                               └─→ [Repeat]
```

---

## ⚔️ Battle Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      BATTLE SYSTEM FLOW                      │
└─────────────────────────────────────────────────────────────┘

[User] → [Battle Screen]
    │
    ├─→ [Check PK Access]
    │       │
    │       ├─→ [NO] → [Level Test Screen] → [Take Test] → [Pass?] → [YES: Unlock]
    │       │
    │       └─→ [YES] → [Select Battle Mode]
    │                       │
    │                       ├─→ [Solo Battle (1v1)]
    │                       │       │
    │                       │       └─→ [Select Opponent]
    │                       │               │
    │                       │               └─→ [Create Battle]
    │                       │                       │
    │                       │                       └─→ [VocabBattleScreen]
    │                       │                               │
    │                       │                               └─→ [Battle Rounds]
    │                       │                                       │
    │                       │                                       ▼
    │                       │                               [Round 1]
    │                       │                               - Show Kanji/Kana
    │                       │                               - User types meaning
    │                       │                               - Check answer
    │                       │                               - Calculate damage
    │                       │                                       │
    │                       │                                       └─→ [Round 2, 3...]
    │                       │                                               │
    │                       │                                               └─→ [Battle End]
    │                       │                                                       │
    │                       │                                                       ▼
    │                       │                                               [Winner/Loser]
    │                       │                                               - Rewards/Punishment
    │                       │
    │                       └─→ [Room Battle (Team)]
    │                               │
    │                               ├─→ [Create Room]
    │                               │       │
    │                               │       └─→ [Generate Room Code]
    │                               │               │
    │                               │               └─→ [Share Code]
    │                               │                       │
    │                               │                       └─→ [Friends Join]
    │                               │                               │
    │                               │                               └─→ [Start Battle]
    │                               │                                       │
    │                               │                                       └─→ [Team Battle]
    │                               │                                               │
    │                               │                                               └─→ [Team Scores]
    │                               │                                                       │
    │                               │                                                       └─→ [Winner Team]
```

---

## 👥 Social Features Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   SOCIAL FEATURES FLOW                       │
└─────────────────────────────────────────────────────────────┘

[User] → [Friends Screen]
    │
    ├─→ [Send Friend Request]
    │       │
    │       └─→ [Friend Accepts] → [Friendship Created]
    │
    └─→ [Open Chat] → [ConversationScreen]
            │
            ├─→ [Send Text Message]
            │
            ├─→ [Send Vocab Quiz] ──────────────┐
            │       │                           │
            │       └─→ [Select Vocab Card]     │
            │               │                   │
            │               └─→ [Generate Quiz]│
            │                       │          │
            │                       └─→ [Send]│
            │                                   │
            │                                   ▼
            │                           [Friend Receives Quiz]
            │                                   │
            │                                   └─→ [Answer Quiz]
            │                                           │
            │                                           ├─→ [Correct] → [Update StudyProgress]
            │                                           │
            │                                           └─→ [Wrong] → [Show Correct Answer]
            │
            └─→ [View Friend Stats] → [FriendStatsScreen]
                    │
                    ├─→ [Overview Stats]
                    │   - Total cards
                    │   - Mastery average
                    │   - Accuracy
                    │
                    ├─→ [JLPT Progress]
                    │   - N5, N4, N3, N2, N1
                    │
                    ├─→ [Topic Stats]
                    │   - Top 10 topics
                    │
                    └─→ [Comparison]
                        - vs My Stats
                        - Leaderboard
```

---

## 🎯 Complete Feature Matrix

| Feature | Backend | Frontend Service | Frontend UI | Admin | Status |
|---------|---------|------------------|-------------|-------|--------|
| **Authentication** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Vocabulary Learning** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Kanji Learning** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Grammar Learning** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Japamon Collection** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Battle System** | ✅ | ✅ | ✅ | - | Complete |
| **Room Battles** | ✅ | ✅ | ✅ | - | Complete |
| **Level Tests** | ✅ | ✅ | ✅ | ✅ | Complete |
| **JLPT Tests** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Friends System** | ✅ | ✅ | ✅ | - | Complete |
| **Chat & Messages** | ✅ | ✅ | ✅ | - | Complete |
| **Vocab Quiz in Chat** | ✅ | ✅ | ✅ | - | Complete |
| **Friend Stats** | ✅ | ✅ | ✅ | - | Complete |
| **Study Streak** | ✅ | ✅ | ✅ | - | Complete |
| **Study Rooms** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Vocab Challenges** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Study Goals** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Achievements** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Daily Quests** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Review Queue** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Vocab Collections** | ✅ | ✅ | ⚠️ | - | Backend Done |
| **Energy System** | ✅ | ✅ | ✅ | - | Complete |
| **VIP System** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Payment (Stripe)** | ✅ | ✅ | ✅ | ✅ | Complete |
| **Analytics** | ✅ | ✅ | ⚠️ | ✅ | Backend Done |
| **Admin Dashboard** | ✅ | ✅ | ✅ | ✅ | Complete |

**Legend:**
- ✅ = Complete
- ⚠️ = Backend complete, Frontend UI pending

---

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY & AUTH FLOW                      │
└─────────────────────────────────────────────────────────────┘

[Request] → [Check Token]
    │
    ├─→ [No Token] → [401 Unauthorized]
    │
    ├─→ [Invalid Token] → [401 Unauthorized]
    │
    └─→ [Valid Token] → [Extract User ID]
            │
            ├─→ [Admin Endpoint?]
            │       │
            │       ├─→ [YES] → [Check Admin Role] → [Authorized?] → [Process]
            │       │                                           │
            │       │                                           └─→ [NO] → [403 Forbidden]
            │       │
            │       └─→ [NO] → [Check User Permissions]
            │                       │
            │                       ├─→ [VIP Endpoint?] → [Check VIP Status]
            │                       │
            │                       └─→ [Process Request]
            │
            └─→ [Response] → [Return Data]
```

---

## 📊 Data Flow: Complete Study Session

```
┌─────────────────────────────────────────────────────────────┐
│              COMPLETE STUDY SESSION DATA FLOW                │
└─────────────────────────────────────────────────────────────┘

Frontend (React Native)
    │
    │ POST /study-progress/complete
    │ {
    │   vocabCardId: 123,
    │   answer: "correct",
    │   activeJapamonId: 456
    │ }
    │
    ▼
Backend (NestJS)
    │
    ├─→ [Validate Request]
    │   - Check JWT token
    │   - Verify user exists
    │   - Check energy >= 10
    │
    ├─→ [Update StudyProgress]
    │   - Get existing progress
    │   - Update mastery_score
    │   - Calculate next_review_date
    │   - Update correct_count / wrong_count
    │
    ├─→ [Update StudyStreak]
    │   - Check if studied today
    │   - Update current_streak
    │   - Update longest_streak if needed
    │
    ├─→ [Update StudyGoals]
    │   - Find active goals
    │   - Update progress
    │   - Check completion
    │
    ├─→ [Check Achievements]
    │   - vocab_master (100 cards)
    │   - streak_7 (7 days)
    │   - etc.
    │
    ├─→ [Update UserJapamon]
    │   - Increase friendship
    │   - Check level up
    │   - Check evolution
    │
    ├─→ [Update User]
    │   - Increase EXP
    │   - Increase Gold
    │   - Decrease Energy
    │   - Check level up
    │
    ├─→ [Check Japamon Unlock]
    │   - Count learned cards in topic
    │   - Check unlock conditions
    │   - Create UserJapamon if unlocked
    │
    └─→ [Return Response]
        {
          success: true,
          masteryScore: 85,
          rewards: { exp: 10, gold: 5 },
          streakUpdated: true,
          currentStreak: 6,
          goalProgress: {...},
          achievementsUnlocked: [...],
          japamonUnlocked: {...},
          levelUp: false,
          evolutionAvailable: false
        }
        │
        ▼
Frontend Updates UI
    │
    ├─→ [Show Rewards Animation]
    ├─→ [Update Stats Display]
    ├─→ [Show Achievement Badge]
    ├─→ [Show Japamon Unlock Notification]
    └─→ [Load Next Card]
```

---

## 🎮 Game Loop Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    CORE GAME LOOP                            │
└─────────────────────────────────────────────────────────────┘

                    ┌─────────────┐
                    │   START     │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Login    │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
                    │    Home    │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   STUDY     │   │   BATTLE    │   │   SOCIAL    │
│   LOOP      │   │    LOOP     │   │    LOOP     │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘
        │                 │                 │
        │                 │                 │
        ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│ Learn Cards│   │ Fight Others │   │ Make Friends│
│ Get EXP    │   │ Win Rewards  │   │ Share Quiz  │
│ Unlock     │   │ Unlock PK    │   │ Compare Stats│
│ Japamon    │   │              │   │             │
└──────┬──────┘   └──────┬──────┘   └──────┬──────┘
        │                 │                 │
        │                 │                 │
        └─────────────────┼─────────────────┘
                         │
                         ▼
                  ┌─────────────┐
                  │   PROGRESS  │
                  │   & REWARDS │
                  └──────┬──────┘
                         │
                         ▼
                  ┌─────────────┐
                  │  LEVEL UP   │
                  │  UNLOCK NEW │
                  │  FEATURES   │
                  └──────┬──────┘
                         │
                         └─→ [Repeat Loop]
```

---

## 💎 VIP System Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      VIP SYSTEM FLOW                         │
└─────────────────────────────────────────────────────────────┘

[User] → [VipScreen]
    │
    ├─→ [View Plans]
    │   - Monthly ($9.99)
    │   - Yearly ($99.99)
    │   - Lifetime ($299.99)
    │
    ├─→ [Select Plan] → [Purchase]
    │       │
    │       ├─→ [Mock Payment] (Development)
    │       │       │
    │       │       └─→ [Instant Activation]
    │       │
    │       └─→ [Stripe Payment] (Production)
    │               │
    │               ├─→ [Create Checkout Session]
    │               │
    │               ├─→ [Redirect to Stripe]
    │               │
    │               ├─→ [Complete Payment]
    │               │
    │               └─→ [Webhook] → [Activate VIP]
    │
    └─→ [VIP Activated]
            │
            ├─→ [Update User]
            │   - isVip = true
            │   - vipExpiresAt = now + duration
            │   - vipPlan = "monthly/yearly/lifetime"
            │
            ├─→ [Unlock Features]
            │   - Unlimited energy
            │   - Ad-free experience
            │   - Priority matchmaking
            │   - Advanced statistics
            │
            └─→ [Display VIP Badge]
                - Profile screen
                - Home screen
                - Days remaining
```

---

## 🔄 Energy Regeneration Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  ENERGY REGENERATION FLOW                   │
└─────────────────────────────────────────────────────────────┘

[User] → [Study Card]
    │
    ├─→ [Check Energy]
    │       │
    │       ├─→ [Energy >= 10] → [Allow Study] → [Energy -10]
    │       │
    │       └─→ [Energy < 10] → [Show Refill Options]
    │               │
    │               ├─→ [Wait for Regeneration]
    │               │   - 1 Energy / 5 minutes
    │               │   - Auto-refill to max
    │               │
    │               └─→ [Pay Gold to Refill]
    │                   - 100 Gold = 50 Energy
    │
    └─→ [VIP User?]
            │
            ├─→ [YES] → [Unlimited Energy]
            │
            └─→ [NO] → [Normal Energy System]
```

---

## 📱 Screen Navigation Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  NAVIGATION STRUCTURE                        │
└─────────────────────────────────────────────────────────────┘

AppNavigator (Stack)
    │
    ├─→ [Auth Stack] (if !user)
    │       │
    │       ├─→ LoginScreen
    │       └─→ RegisterScreen
    │
    └─→ [Main Stack] (if user)
            │
            ├─→ MainTabs (Bottom Tabs)
            │       │
            │       ├─→ HomeScreen 🏠
            │       ├─→ StudyScreen 📚
            │       ├─→ BattleScreen ⚔️
            │       ├─→ InventoryScreen 👾
            │       ├─→ ChatScreen 💬
            │       └─→ ProfileScreen 👤
            │
            └─→ [Modal Screens]
                    │
                    ├─→ PremiumScreen
                    ├─→ VipScreen
                    ├─→ VocabBattleScreen
                    ├─→ BattleRoomScreen
                    ├─→ LevelTestScreen
                    ├─→ BattleModeSelectionScreen
                    ├─→ SelectOpponentScreen
                    ├─→ FriendsScreen
                    ├─→ ConversationScreen
                    └─→ FriendStatsScreen
```

---

## 🎯 Complete User Journey

```
Day 1: Registration & Onboarding
    │
    ├─→ Register account
    ├─→ Choose starter Japamon
    ├─→ Complete tutorial
    └─→ Study first 5 vocab cards

Day 2-7: Learning Phase
    │
    ├─→ Daily study sessions
    ├─→ Unlock new Japamons
    ├─→ Build study streak
    └─→ Complete daily quests

Week 2: Social & Battle
    │
    ├─→ Add friends
    ├─→ Send vocab quizzes
    ├─→ Take level test
    └─→ Unlock PK access

Week 3+: Advanced Features
    │
    ├─→ Join study rooms
    ├─→ Participate in challenges
    ├─→ Take JLPT tests
    ├─→ Set study goals
    └─→ Unlock achievements

Long-term: Mastery & Competition
    │
    ├─→ Master N5 vocabulary
    ├─→ Progress to N4, N3...
    ├─→ Compete in leaderboards
    ├─→ Help friends learn
    └─→ Become VIP member
```

---

## 🔧 Technical Flow: API Request

```
┌─────────────────────────────────────────────────────────────┐
│                  API REQUEST FLOW                            │
└─────────────────────────────────────────────────────────────┘

Frontend Component
    │
    │ userService.getProfile()
    │
    ▼
Frontend Service (api.ts)
    │
    ├─→ [Get Token from Storage]
    ├─→ [Add Authorization Header]
    └─→ [Axios GET /users/profile]
            │
            ▼
Backend Controller
    │
    ├─→ [JwtAuthGuard] → [Validate Token]
    │
    ├─→ [Extract User ID]
    │
    └─→ [Call Service]
            │
            ▼
Backend Service
    │
    ├─→ [Query Database] (Prisma)
    │
    ├─→ [Transform Data]
    │
    └─→ [Return Response]
            │
            ▼
Frontend Service
    │
    ├─→ [Handle Response]
    │
    └─→ [Update Component State]
            │
            ▼
UI Updates
```

---

## 📈 Progress Tracking Flow

```
┌─────────────────────────────────────────────────────────────┐
│              PROGRESS TRACKING SYSTEM                        │
└─────────────────────────────────────────────────────────────┘

[User Studies] → [Multiple Systems Update]
    │
    ├─→ StudyProgress
    │   - Mastery score
    │   - Review dates
    │   - Correct/wrong counts
    │
    ├─→ StudyStreak
    │   - Current streak
    │   - Longest streak
    │   - Last study date
    │
    ├─→ StudyGoals
    │   - Progress towards target
    │   - Completion status
    │
    ├─→ Achievements
    │   - Unlock conditions
    │   - Badge display
    │
    ├─→ User Stats
    │   - Level, EXP, Gold
    │   - Energy
    │
    ├─→ UserJapamon
    │   - Friendship
    │   - Level, EXP
    │
    └─→ Analytics
        - Study sessions
        - Accuracy rate
        - Time spent
```

---

## 🎮 Battle Integration Flow

```
┌─────────────────────────────────────────────────────────────┐
│              BATTLE INTEGRATION WITH STUDY                   │
└─────────────────────────────────────────────────────────────┘

[Battle Created]
    │
    ├─→ [Load Vocab Cards]
    │   - From StudyProgress
    │   - Mastery >= 50
    │   - Mix of both players
    │
    ├─→ [Each Move]
    │   - Uses a vocab card
    │   - Player types meaning
    │   - Check against StudyProgress
    │
    ├─→ [Battle Ends]
    │   - Calculate scores
    │   - Determine winner
    │
    └─→ [Punishment System]
        │
        ├─→ [Winner]
        │   - EXP +50
        │   - Gold +20
        │   - No penalty
        │
        └─→ [Loser]
            - EXP +10
            - Reset wrong cards
            - Mastery score → 0
```

---

Tất cả các flow đã được mô tả chi tiết. Hệ thống JapaMon đã sẵn sàng để sử dụng! 🚀
