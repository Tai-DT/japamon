# Hướng Dẫn Chạy JapaMon

## Cách 1: Chạy Tất Cả Cùng Lúc (Khuyến nghị)

Sử dụng script tự động:

```bash
# Chạy tất cả services
./start-all.sh

# Dừng tất cả services
./stop-all.sh
```

Script sẽ tự động:
- ✅ Khởi động Backend (port 3000)
- ✅ Khởi động Admin Dashboard (port 3001)
- ✅ Khởi động Frontend (Expo)
- ✅ Lưu logs vào thư mục `logs/`
- ✅ Hiển thị URLs và PIDs

## Cách 2: Chạy Từng Service Riêng

### 1. Backend (NestJS)

```bash
cd backend
npm run start:dev
```

Backend sẽ chạy tại: **http://localhost:3000**

### 2. Admin Dashboard (React)

Mở terminal mới:

```bash
cd admin-dashboard
npm start
```

Admin Dashboard sẽ chạy tại: **http://localhost:3001**

**Đăng nhập:**
- Email: `admin@japamon.com`
- Password: `admin123`

### 3. Frontend (Expo)

Mở terminal mới:

```bash
cd frontend
npm start
```

Sau đó:
- Nhấn `a` để chạy trên Android
- Nhấn `i` để chạy trên iOS
- Nhấn `w` để chạy trên Web
- Quét QR code bằng Expo Go app

## Thứ Tự Khuyến Nghị

1. **Chạy Backend trước** (cần thiết cho Frontend và Admin Dashboard)
2. **Chạy Admin Dashboard** (để quản lý dữ liệu)
3. **Chạy Frontend** (ứng dụng chính)

## Kiểm Tra Services

### Backend
```bash
curl http://localhost:3000
```

### Admin Dashboard
Mở trình duyệt: http://localhost:3001

### Frontend
Kiểm tra Expo Dev Tools trong terminal

## Troubleshooting

### Port đã được sử dụng

```bash
# Kiểm tra port 3000
lsof -i :3000

# Kiểm tra port 3001
lsof -i :3001

# Kill process trên port
kill -9 <PID>
```

### Backend không khởi động

```bash
cd backend
npm install
npm run start:dev
```

### Admin Dashboard không khởi động

```bash
cd admin-dashboard
npm install
npm start
```

### Frontend không khởi động

```bash
cd frontend
npm install
npm start
```

### Xóa cache và chạy lại

**Backend:**
```bash
cd backend
rm -rf node_modules dist
npm install
npm run start:dev
```

**Admin Dashboard:**
```bash
cd admin-dashboard
rm -rf node_modules build
npm install
npm start
```

**Frontend:**
```bash
cd frontend
rm -rf node_modules .expo
npm install
npm start
```

## Logs

Nếu sử dụng `start-all.sh`, logs được lưu trong:
- `logs/backend.log`
- `logs/admin-dashboard.log`
- `logs/frontend.log`

Xem logs:
```bash
# Backend logs
tail -f logs/backend.log

# Admin Dashboard logs
tail -f logs/admin-dashboard.log

# Frontend logs
tail -f logs/frontend.log
```

## URLs Tổng Hợp

- **Backend API**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3001
- **Frontend**: Expo Dev Server (QR code trong terminal)

## Lưu Ý

1. Đảm bảo đã cài đặt Node.js >= 18.x
2. Đảm bảo đã chạy `npm install` trong mỗi thư mục
3. Backend phải chạy trước để Frontend và Admin Dashboard có thể kết nối
4. Trên Android/iOS thật, thay `localhost` bằng IP máy tính trong API config




