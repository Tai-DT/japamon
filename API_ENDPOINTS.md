# JapaMon API Endpoints

## Base URL
`http://localhost:3000`

## Authentication

### Register
```
POST /users/register
Body: {
  email: string
  password: string
}
```

### Login
```
POST /auth/login
Body: {
  email: string
  password: string
}
Response: {
  access_token: string
  user: { id, email, role }
}
```

### Get Profile (Protected)
```
GET /users/profile
Headers: Authorization: Bearer <token>
```

## Japamons

### Get All Japamons
```
GET /japamons
Query: ?element=Fire (optional)
```

### Get Japamon by ID
```
GET /japamons/:id
```

## Vocab Cards

### Get All Vocab Cards
```
GET /vocab-cards
Query: ?jlptLevel=N5&topic=Animals (optional)
```

### Get Study Queue (Protected)
```
GET /vocab-cards/study-queue
Headers: Authorization: Bearer <token>
Returns: Cards that need review (nextReviewDate <= now)
```

### Get Vocab Card by ID
```
GET /vocab-cards/:id
```

## User Japamons (Inventory)

### Get Inventory (Protected)
```
GET /user-japamons/inventory
Headers: Authorization: Bearer <token>
```

### Get Active Japamon (Protected)
```
GET /user-japamons/active
Headers: Authorization: Bearer <token>
```

### Add Japamon to User (Protected)
```
POST /user-japamons/add
Headers: Authorization: Bearer <token>
Body: {
  japamonId: number
}
```

### Activate Japamon (Protected)
```
POST /user-japamons/:id/activate
Headers: Authorization: Bearer <token>
```

### Check Evolution (Protected)
```
GET /user-japamons/:id/evolution
Headers: Authorization: Bearer <token>
```

## Study Progress

### Get All Progress (Protected)
```
GET /study-progress
Headers: Authorization: Bearer <token>
```

### Get Progress for Card (Protected)
```
GET /study-progress/:vocabCardId
Headers: Authorization: Bearer <token>
```

### Complete Study Session (Protected)
```
POST /study-progress/complete
Headers: Authorization: Bearer <token>
Body: {
  vocabCardId: number
  isCorrect: boolean
}
Response: {
  progress: StudyProgress
  rewards: { exp, gold, energy }
  user: User (updated stats)
  friendshipUpdate: UserJapamon (if correct)
  levelUp: boolean
}
```

## User Stats

### Get Stats (Protected)
```
GET /users/stats
Headers: Authorization: Bearer <token>
```

## Admin Endpoints (Protected - Admin only)

### Statistics
```
GET /admin/statistics
Headers: Authorization: Bearer <admin_token>
```

### Japamon CRUD
```
GET /admin/japamons
POST /admin/japamons
GET /admin/japamons/:id
PUT /admin/japamons/:id
DELETE /admin/japamons/:id
```

### VocabCard CRUD
```
GET /admin/vocab-cards
POST /admin/vocab-cards
GET /admin/vocab-cards/:id
PUT /admin/vocab-cards/:id
DELETE /admin/vocab-cards/:id
```

## Flow Example

### 1. Register & Login
```javascript
// Register
POST /users/register
{ email: "user@example.com", password: "password123" }

// Login
POST /auth/login
{ email: "user@example.com", password: "password123" }
// Returns: { access_token: "...", user: {...} }
```

### 2. Get Study Queue
```javascript
GET /vocab-cards/study-queue
Headers: { Authorization: "Bearer <token>" }
// Returns: Array of cards that need review
```

### 3. Study a Card
```javascript
POST /study-progress/complete
Headers: { Authorization: "Bearer <token>" }
Body: { vocabCardId: 1, isCorrect: true }
// Returns: { progress, rewards, user, friendshipUpdate, levelUp }
```

### 4. Get Active Japamon
```javascript
GET /user-japamons/active
Headers: { Authorization: "Bearer <token>" }
// Returns: Active Japamon with stats
```

### 5. Add Japamon to Inventory
```javascript
POST /user-japamons/add
Headers: { Authorization: "Bearer <token>" }
Body: { japamonId: 1 }
// Adds Japamon to user's inventory
```

### 6. Activate Japamon
```javascript
POST /user-japamons/1/activate
Headers: { Authorization: "Bearer <token>" }
// Sets this Japamon as active (will receive friendship when studying)
```




