# Tính Năng Kết Bạn và Chat

## Tổng Quan

Tính năng kết bạn và chat cho phép người dùng:
- Tìm kiếm và kết bạn với các user khác
- Gửi/nhận lời mời kết bạn
- Chat trực tiếp với bạn bè
- Xem danh sách conversations và tin nhắn

## Cấu Trúc Database

### Models

#### Friendship
- Quản lý mối quan hệ bạn bè giữa các user
- Status: `pending`, `accepted`, `rejected`, `blocked`
- Unique constraint trên `(senderId, receiverId)`

#### Conversation
- Quản lý các cuộc trò chuyện (direct hoặc group)
- Type: `direct`, `group`
- Có thể có name cho group conversations

#### ConversationParticipant
- Quản lý participants trong mỗi conversation
- Track `lastReadAt` để tính unread messages
- `leftAt` để track khi user rời conversation

#### Message
- Lưu trữ tin nhắn
- Type: `text`, `image`, `system`
- `isRead` để track trạng thái đã đọc

## Backend API

### Friends Endpoints

#### `GET /friends/search?q={query}`
Tìm kiếm user theo email
- **Auth**: Required
- **Response**: Array of users with friendship status

#### `POST /friends/request`
Gửi lời mời kết bạn
- **Body**: `{ receiverId: number }`
- **Response**: FriendRequest object

#### `POST /friends/accept/:friendId`
Chấp nhận lời mời kết bạn
- **Response**: Updated FriendRequest

#### `DELETE /friends/reject/:friendId`
Từ chối lời mời kết bạn

#### `DELETE /friends/:friendId`
Hủy kết bạn

#### `GET /friends`
Lấy danh sách bạn bè
- **Response**: Array of friends

#### `GET /friends/sent`
Lấy danh sách lời mời đã gửi

#### `GET /friends/received`
Lấy danh sách lời mời đã nhận

### Messages Endpoints

#### `POST /messages/conversation`
Tạo hoặc lấy conversation với một user
- **Body**: `{ userId: number }`
- **Response**: Conversation object
- **Note**: Chỉ tạo được conversation nếu đã là bạn bè

#### `GET /messages/conversations`
Lấy danh sách conversations của user
- **Response**: Array of conversations với lastMessage và unreadCount

#### `POST /messages/conversation/:conversationId`
Gửi tin nhắn
- **Body**: `{ content: string, messageType?: string }`
- **Response**: Message object

#### `GET /messages/conversation/:conversationId`
Lấy tin nhắn của conversation
- **Query**: `?page=1&limit=50`
- **Response**: Array of messages
- **Note**: Tự động mark as read khi load

#### `POST /messages/conversation/:conversationId/read`
Đánh dấu tin nhắn đã đọc

#### `DELETE /messages/:messageId`
Xóa tin nhắn (chỉ tin nhắn của chính mình)

## Frontend Screens

### FriendsScreen
- **Tabs**: Friends, Search, Requests
- **Features**:
  - Xem danh sách bạn bè
  - Tìm kiếm user theo email
  - Gửi lời mời kết bạn
  - Chấp nhận/từ chối lời mời
  - Hủy kết bạn
  - Mở chat với bạn bè

### ChatScreen
- **Features**:
  - Danh sách conversations
  - Hiển thị last message và unread count
  - Pull to refresh
  - Auto refresh mỗi 5 giây
  - Navigate to conversation

### ConversationScreen
- **Features**:
  - Hiển thị tin nhắn (my messages vs other messages)
  - Gửi tin nhắn
  - Auto refresh mỗi 2 giây
  - Auto scroll to bottom
  - Mark as read khi load
  - Keyboard handling

## Flow Logic

### Kết Bạn
1. User A tìm kiếm User B
2. User A gửi friend request → Status: `pending`
3. User B nhận được request trong tab "Requests"
4. User B chấp nhận → Status: `accepted`
5. Cả hai user có thể chat với nhau

### Chat
1. User mở ChatScreen → Load danh sách conversations
2. Click vào conversation → Navigate to ConversationScreen
3. Nếu chưa có conversation:
   - Click "Chat" từ FriendsScreen
   - Tự động tạo conversation (nếu đã là bạn bè)
4. Gửi tin nhắn → Update conversation `lastMessageAt`
5. Tin nhắn được mark as read khi recipient mở conversation

## Security & Validation

### Backend
- Tất cả endpoints yêu cầu JWT authentication
- Chỉ có thể chat với bạn bè (status = `accepted`)
- Chỉ có thể xóa tin nhắn của chính mình
- Validate user exists trước khi tạo friendship
- Prevent duplicate friend requests

### Frontend
- Error handling với Alert
- Loading states
- Refresh controls
- Input validation

## Future Enhancements

1. **Real-time messaging**: WebSocket/Socket.io cho instant messages
2. **Group chats**: Tạo group conversations với nhiều participants
3. **Message types**: Support images, files, emojis
4. **Notifications**: Push notifications cho tin nhắn mới
5. **Message reactions**: Like, emoji reactions
6. **Typing indicators**: Hiển thị khi user đang gõ
7. **Message search**: Tìm kiếm trong conversations
8. **Block users**: Block feature để chặn user
9. **Online status**: Hiển thị online/offline status
10. **Read receipts**: Xác nhận đã đọc chi tiết

## Testing

### Backend
```bash
cd backend
npm run start:dev
```

Test endpoints với Postman hoặc curl:
```bash
# Search users
curl -H "Authorization: Bearer {token}" http://localhost:3000/friends/search?q=test

# Send friend request
curl -X POST -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"receiverId": 2}' \
  http://localhost:3000/friends/request
```

### Frontend
```bash
cd frontend
npm start
```

Test flow:
1. Login với 2 accounts khác nhau
2. Tìm kiếm user từ account 1
3. Gửi friend request
4. Accept từ account 2
5. Chat giữa 2 accounts

## Notes

- SQLite không support `mode: 'insensitive'` cho case-insensitive search
- Cần implement case-insensitive search manually hoặc migrate to PostgreSQL
- Auto-refresh có thể được optimize với WebSocket
- Unread count được tính mỗi lần load conversations (có thể cache)
