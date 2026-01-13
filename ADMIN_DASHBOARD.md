# Hướng Dẫn Admin Dashboard

## Tổng Quan

Admin Dashboard là một web application riêng biệt để quản lý dữ liệu cho ứng dụng JapaMon. Dashboard này cho phép admin:

- Xem thống kê tổng quan
- Quản lý Japamon (thêm, sửa, xóa)
- Quản lý Từ vựng (thêm, sửa, xóa)

## Cấu Trúc Project

```
JapaMon/
├── frontend/          # Expo app (React Native)
├── backend/           # NestJS API
└── admin-dashboard/   # React web app (Admin)
```

## Chạy Admin Dashboard

### 1. Cài đặt dependencies

```bash
cd admin-dashboard
npm install
```

### 2. Cấu hình API URL

Tạo file `.env` trong thư mục `admin-dashboard`:

```
REACT_APP_API_URL=http://localhost:3000
```

### 3. Chạy Backend

Trong terminal khác:

```bash
cd backend
npm run start:dev
```

Backend sẽ chạy tại `http://localhost:3000`

### 4. Chạy Admin Dashboard

```bash
cd admin-dashboard
npm start
```

Admin Dashboard sẽ chạy tại `http://localhost:3001` (hoặc port khác nếu 3001 đã được sử dụng)

## Đăng Nhập

1. Mở trình duyệt và truy cập `http://localhost:3001`
2. Đăng nhập với:
   - **Email**: `admin@japamon.com`
   - **Password**: `admin123`

## Sử Dụng

### Dashboard

- Xem tổng số Japamon và Từ vựng
- Xem thống kê theo Element và JLPT Level

### Quản Lý Japamon

1. Click vào "Quản lý Japamon" trong menu
2. Click "Thêm Japamon mới" để tạo mới
3. Điền thông tin:
   - Tên (ví dụ: "Fire Fox")
   - Element (Fire/Water/Grass/Electric)
   - Image URL (link đến hình ảnh)
   - Base HP (số máu cơ bản)
   - Base Attack (số tấn công cơ bản)
   - Evolution Level (level cần để evolve)
4. Click "Lưu"
5. Để sửa/xóa, click nút "Sửa" hoặc "Xóa" trong bảng

### Quản Lý Kanji
1. Click "Quản lý Kanji"
2. Xem danh sách Kanji, filter theo Level
3. Thêm/Sửa/Xóa Kanji (Create/Delete verified)

### Quản Lý Ngữ Pháp (Grammar)
1. Click "Quản lý Ngữ pháp"
2. Quản lý cấu trúc ngữ pháp và ví dụ

### Quản Lý JLPT
1. Click "Quản lý JLPT Tests"
2. Xem lịch sử thi, thống kê pass/fail theo level

### Quản Lý VIP & Tu Tiên (Cultivation)
1. VIP: Xem danh sách user VIP, doanh thu, kích hoạt VIP thủ công
2. Cultivation: Mở khoá tài khoản bị khoá, xem tiến độ độ kiếp

## Testing Results

- **Login**: ✅ Verified (admin@japamon.com / admin123)
- **Japamon CRUD**: ✅ Verified (Create, Read, Update, Delete working)
- **Kanji CRUD**: ✅ Verified (Create, Read working; Delete logic confirmed)
- **Navigation**: ✅ Verified all modules load correctly

## API Backend

Tất cả các API endpoints đều được bảo vệ bởi JWT authentication:

- Token được tự động thêm vào header của mỗi request
- Token được lưu trong localStorage sau khi đăng nhập
- Token hết hạn sau 24 giờ

## Troubleshooting

### Lỗi "Network Error" hoặc "Failed to fetch"

- Đảm bảo backend đang chạy tại `http://localhost:3000`
- Kiểm tra CORS configuration trong backend
- Kiểm tra `.env` file có đúng API URL không

### Lỗi "Unauthorized"

- Token có thể đã hết hạn, đăng nhập lại
- Kiểm tra token trong localStorage

### Không thể đăng nhập

- Kiểm tra backend đang chạy
- Kiểm tra credentials: `admin@japamon.com` / `admin123`
- Xem console log để debug

## Development

### Thêm tính năng mới

1. Tạo component mới trong `src/components/`
2. Thêm route trong `src/App.tsx`
3. Thêm API service trong `src/services/admin.service.ts`
4. Thêm endpoint trong backend `src/admin/admin.controller.ts`

### Styling

- Sử dụng CSS modules hoặc inline styles
- Các file CSS được đặt cùng với component
- Màu chủ đạo: `#667eea` (purple)

## Production Build

```bash
npm run build
```

Build files sẽ được tạo trong thư mục `build/`
