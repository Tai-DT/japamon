# JapaMon

Dự án full-stack với Expo (React Native) cho frontend và NestJS cho backend.

## Cấu trúc dự án

```
JapaMon/
├── frontend/          # Expo app (React Native + TypeScript)
├── backend/           # NestJS API server
└── admin-dashboard/   # Admin Dashboard (React Web App)
```

## Yêu cầu hệ thống

- Node.js >= 18.x
- npm hoặc yarn
- Expo CLI (sẽ được cài đặt tự động)
- NestJS CLI (sẽ được cài đặt tự động)

## Cài đặt

### Frontend (Expo)

```bash
cd frontend
npm install
```

### Backend (NestJS)

```bash
cd backend
npm install
```

### Admin Dashboard

```bash
cd admin-dashboard
npm install
```

## Chạy ứng dụng

### Frontend

```bash
cd frontend
npm start
```

Sau đó chọn một trong các tùy chọn:
- `a` - Chạy trên Android
- `i` - Chạy trên iOS
- `w` - Chạy trên Web

Hoặc sử dụng các lệnh trực tiếp:
```bash
npm run android  # Chạy trên Android
npm run ios       # Chạy trên iOS
npm run web       # Chạy trên Web
```

### Backend

```bash
cd backend
npm run start:dev
```

Backend sẽ chạy tại: `http://localhost:3000`

### Admin Dashboard

```bash
cd admin-dashboard
npm start
```

Admin Dashboard sẽ chạy tại: `http://localhost:3001`

**Đăng nhập Admin:**
- Email: `admin@japamon.com`
- Password: `admin123`

Xem chi tiết tại [ADMIN_DASHBOARD.md](./ADMIN_DASHBOARD.md)

## Scripts hữu ích

### Frontend
- `npm start` - Khởi động Expo development server
- `npm run android` - Chạy trên Android emulator/device
- `npm run ios` - Chạy trên iOS simulator/device
- `npm run web` - Chạy trên trình duyệt web

### Backend
- `npm run start` - Chạy production mode
- `npm run start:dev` - Chạy development mode với hot-reload
- `npm run start:debug` - Chạy debug mode
- `npm run build` - Build project
- `npm run test` - Chạy unit tests
- `npm run test:e2e` - Chạy end-to-end tests
- `npm run lint` - Kiểm tra code style

## Cấu hình

### Backend CORS

Backend đã được cấu hình để cho phép CORS từ frontend. Nếu cần thay đổi, chỉnh sửa file `backend/src/main.ts`.

### API Endpoints

**Public Endpoints:**
- `GET http://localhost:3000` - Health check
- `POST /auth/admin/login` - Admin login

**Protected Admin Endpoints (require JWT):**
- `GET /admin/statistics` - Thống kê tổng quan
- `GET /admin/japamons` - Lấy danh sách Japamon
- `POST /admin/japamons` - Tạo Japamon mới
- `PUT /admin/japamons/:id` - Cập nhật Japamon
- `DELETE /admin/japamons/:id` - Xóa Japamon
- `GET /admin/vocab-cards` - Lấy danh sách Từ vựng
- `POST /admin/vocab-cards` - Tạo Từ vựng mới
- `PUT /admin/vocab-cards/:id` - Cập nhật Từ vựng
- `DELETE /admin/vocab-cards/:id` - Xóa Từ vựng

## Phát triển tiếp

### Frontend
- Thêm các screen mới trong thư mục `frontend/`
- Cấu hình navigation trong `App.tsx`
- Thêm các dependencies cần thiết với `npm install`

### Backend
- Tạo modules mới: `nest generate module <module-name>`
- Tạo controllers: `nest generate controller <controller-name>`
- Tạo services: `nest generate service <service-name>`

## Tài liệu

- [FLOW.md](./FLOW.md) - Flow hệ thống chi tiết
- [FLOW_DIAGRAM.md](./FLOW_DIAGRAM.md) - Sơ đồ flow
- [ADMIN_DASHBOARD.md](./ADMIN_DASHBOARD.md) - Hướng dẫn Admin Dashboard

## Tài liệu tham khảo

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [NestJS Documentation](https://docs.nestjs.com/)

