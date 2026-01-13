# 🌱 Hướng Dẫn Seed N5 Bài 1 với Hình Ảnh từ Yahoo Japan

## 🎯 Mục Tiêu

Seed toàn bộ từ vựng N5 Bài 1 (khoảng 80+ từ) kèm hình ảnh từ **Yahoo Japan Image Search**.

## 🚀 Cách 1: Seed từ Admin Dashboard (Khuyến Nghị - Dễ Nhất)

### Bước 1: Khởi động Backend và Admin Dashboard

```bash
# Terminal 1: Backend
cd backend
npm run start:dev

# Terminal 2: Admin Dashboard
cd admin-dashboard
npm start
```

### Bước 2: Đăng nhập Admin Dashboard

1. Mở trình duyệt: http://localhost:3001
2. Đăng nhập:
   - Email: `admin@japamon.com`
   - Password: `admin123`

### Bước 3: Seed N5 Bài 1

1. Vào trang **"Quản lý Từ vựng"** (VocabCardManagement)
2. Click nút **"📚 Seed N5 Bài 1 (với hình ảnh)"**
3. Xác nhận khi được hỏi
4. Đợi vài phút (quá trình tìm hình ảnh từ Yahoo Japan có thể mất thời gian)
5. Xem kết quả:
   - Tổng từ tìm thấy
   - Số từ đã tạo mới
   - Số từ đã bỏ qua (trùng lặp)
   - Số từ có hình ảnh

### Kết Quả Mong Đợi

```
✅ Hoàn thành!

📚 Tổng từ tìm thấy: 80+
✨ Đã tạo mới: 80+
⏭️  Đã bỏ qua (trùng): 0
🖼️  Có hình ảnh: 70+ (từ Yahoo Japan/Google JP)
```

## 🔧 Cách 2: Seed từ Command Line

### Bước 1: Lấy Admin Token

**Option A: Từ Admin Dashboard**
1. Login vào Admin Dashboard
2. Mở Developer Console (F12)
3. Chạy lệnh:
```javascript
localStorage.getItem('admin_token')
```
4. Copy token

**Option B: Tạo Token Mới**
```bash
# Login và lấy token từ API
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@japamon.com","password":"admin123"}'
```

### Bước 2: Set Environment Variable

```bash
export ADMIN_TOKEN="your_token_here"
```

### Bước 3: Chạy Script Seed

```bash
cd backend
npx ts-node scripts/seed-n5-lesson1.ts
```

**Hoặc không fetch images (nhanh hơn):**
```bash
npx ts-node scripts/seed-n5-lesson1.ts --no-images
```

## 📊 Thông Tin Chi Tiết

### Danh Sách Từ Vựng N5 Bài 1

Script sẽ seed khoảng **80+ từ vựng** bao gồm:

- **Lời chào**: こんにちは, おはよう, こんばんは, ありがとう, すみません, さようなら, おやすみ
- **Đại từ**: 私, あなた, 彼, 彼女
- **Thời gian**: 日, 月, 火, 水, 木, 金, 土, 時, 年, 今, 今日, 昨日, 明日
- **Động từ**: 食べる, 飲む, 行く, 来る, 見る, 聞く, する, ある, いる
- **Tính từ**: 大きい, 小さい, 新しい, 古い, 良い, 悪い, 高い, 低い, 暑い, 寒い
- **Danh từ**: 人, 男, 女, 子供, 学生, 家, 学校, 店, 病院, ご飯, 水, お茶, りんご, パン
- **Động vật**: 猫, 犬, 鳥, 魚
- **Số đếm**: 一, 二, 三, 四, 五, 六, 七, 八, 九, 十
- **Trợ từ**: は, が, を, に, で, の, と, も

### Nguồn Hình Ảnh

Hệ thống sẽ tìm hình ảnh theo thứ tự ưu tiên:

1. **Yahoo Japan Image Search** (với kanji/kana) - Ưu tiên cao nhất
2. **Google Japan Image Search** (với kanji/kana) - Fallback 1
3. **Unsplash** (với English meaning) - Fallback 2
4. **Pexels** (với English meaning) - Fallback 3

### Thời Gian Ước Tính

- **Không fetch images**: ~30 giây - 1 phút
- **Có fetch images**: ~3-5 phút (do rate limiting và parsing HTML)

## ⚠️ Lưu Ý

1. **Rate Limiting**: Yahoo Japan có thể rate limit nếu request quá nhiều
   - Script tự động delay 1 giây giữa các requests khi fetch images
   
2. **Duplicate Prevention**: Hệ thống tự động kiểm tra và bỏ qua từ vựng trùng lặp (dựa trên `kana` + `meaning`)

3. **Image Quality**: 
   - Hình ảnh từ Yahoo Japan thường phù hợp với ngữ cảnh tiếng Nhật
   - Một số từ có thể không tìm thấy hình ảnh phù hợp → sẽ fallback sang các nguồn khác

4. **Backend Phải Chạy**: Đảm bảo backend đang chạy trên port 3000

## 🐛 Troubleshooting

### Lỗi: "ADMIN_TOKEN not set"
- **Giải pháp**: Set environment variable `ADMIN_TOKEN` hoặc seed từ Admin Dashboard

### Lỗi: "Connection refused"
- **Giải pháp**: Đảm bảo backend đang chạy (`npm run start:dev` trong thư mục `backend`)

### Lỗi: "401 Unauthorized"
- **Giải pháp**: Token không hợp lệ hoặc đã hết hạn. Login lại và lấy token mới

### Không tìm thấy hình ảnh cho một số từ
- **Bình thường**: Một số từ (như trợ từ は, が) khó tìm hình ảnh
- Hệ thống sẽ tự động fallback sang các nguồn khác

### Seed quá chậm
- **Giải pháp**: Seed không fetch images trước (`--no-images`), sau đó update images sau
- Hoặc giảm số lượng từ trong một lần seed

## 📝 Sau Khi Seed

1. **Kiểm tra trong Admin Dashboard**:
   - Vào "Quản lý Từ vựng"
   - Xem danh sách từ vựng đã được tạo
   - Kiểm tra hình ảnh hiển thị đúng chưa

2. **Kiểm tra trong Database**:
```bash
cd backend
npx prisma studio
```

3. **Test trong Frontend**:
   - Mở app Expo
   - Vào màn hình Study
   - Xem từ vựng N5 Bài 1 có hình ảnh không

## 🎉 Hoàn Thành!

Sau khi seed thành công, bạn sẽ có:
- ✅ ~80+ từ vựng N5 Bài 1
- ✅ Hình ảnh minh họa từ Yahoo Japan
- ✅ Dữ liệu sẵn sàng để học tập và battle
