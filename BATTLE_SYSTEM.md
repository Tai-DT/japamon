# JapaMon Battle System - Card Flip & PvP

## Tính Năng Mới

### 1. Card Flip Study Mode
- **Thay đổi**: Study screen giờ sử dụng card flip animation thay vì quiz format
- **Cách hoạt động**:
  - Mặt trước: Hiển thị Kanji, Kana, Romaji
  - Tap để flip card
  - Mặt sau: Hiển thị nghĩa và nút Yes/No
  - Chọn Yes/No để đánh giá mức độ nhớ từ vựng

### 2. PvP Battle System
- **Tạo Battle**: Chọn Japamon của bạn và đối thủ (hoặc AI)
- **Turn-based Combat**: Lượt chơi theo thứ tự
- **Moves**:
  - ⚔️ **Attack**: Gây damage cơ bản
  - 🛡️ **Defend**: Giảm damage nhận vào
  - ✨ **Special**: Gây damage x1.5
- **Rewards**: Thắng battle nhận EXP và Gold

## Database Schema

### Battle Model
```prisma
model Battle {
  id            Int
  player1Id     Int
  player2Id     Int?      // null for AI battles
  player1JapamonId Int
  player2JapamonId Int?
  status        String    // pending, active, completed, cancelled
  winnerId      Int?
  turn          Int
  currentPlayerId Int?
  battleMoves   BattleMove[]
}
```

### BattleMove Model
```prisma
model BattleMove {
  id            Int
  battleId      Int
  playerId      Int
  moveType      String    // attack, defend, special
  damage        Int
  turnNumber    Int
}
```

## API Endpoints

### Battle Endpoints
- `POST /battles/create` - Tạo battle mới
  ```json
  {
    "japamonId": 1,
    "opponentId": 2  // optional, null for AI
  }
  ```

- `POST /battles/:id/move` - Thực hiện move
  ```json
  {
    "moveType": "attack" | "defend" | "special"
  }
  ```

- `GET /battles/:id` - Lấy thông tin battle
- `GET /battles/my-battles` - Lấy danh sách battles của user
- `GET /battles/find-opponent` - Tìm đối thủ phù hợp

## Game Flow

### Study Flow (Card Flip)
1. User vào Study screen
2. Load study queue từ backend
3. Hiển thị card với animation flip
4. User tap để flip card
5. User chọn Yes/No
6. Backend update progress và rewards
7. Load card tiếp theo

### Battle Flow (PvP)
1. User vào Battle screen
2. Chọn Japamon của mình
3. Chọn đối thủ (Player hoặc AI)
4. Battle bắt đầu
5. Lượt chơi:
   - Player 1 chọn move
   - Player 2 chọn move (hoặc AI tự động)
   - Lặp lại cho đến khi có người thắng
6. Kết thúc battle, trao rewards

## Battle Mechanics

### Damage Calculation
- **Attack**: `baseAttack + (level * 5)`
- **Special**: `(baseAttack + (level * 5)) * 1.5`
- **Defend**: Giảm 50% damage nhận vào

### Battle End Conditions
- Battle kết thúc sau 10 turns
- Hoặc khi tổng damage >= 100
- Người gây damage cao hơn thắng

### Rewards
- **Winner**: +50 EXP, +20 Gold
- **Loser**: +10 EXP, +5 Gold (participation reward)

## Frontend Components

### CardFlip Component
- Animation flip card 3D
- Front: Kanji/Kana/Romaji
- Back: Meaning + Yes/No buttons
- Auto reset sau khi answer

### BattleScreen
- Hiển thị 2 Japamon đối đầu
- Turn indicator
- Move buttons (Attack/Defend/Special)
- Battle status và history

## Next Steps

1. **Improve Battle Logic**:
   - Track HP properly
   - Element advantages/disadvantages
   - Special abilities per Japamon

2. **Real-time Updates**:
   - WebSocket cho PvP battles
   - Push notifications khi đến lượt

3. **Battle History**:
   - Xem lại các battles đã chơi
   - Statistics và win rate

4. **Tournament Mode**:
   - Tournament brackets
   - Seasonal rankings




