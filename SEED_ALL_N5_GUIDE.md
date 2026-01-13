# 📚 Hướng Dẫn Seed Tất Cả Từ Vựng N5

## 🎯 Tổng Quan

Hệ thống đã được mở rộng để seed **15 bài học N5** với tổng cộng **~500+ từ vựng**, mỗi từ kèm hình ảnh từ Yahoo Japan.

## 📖 Danh Sách Bài Học N5 (25 Bài Học)

1. **Bài 1**: Basic Greetings & Common Words (~80 từ)
2. **Bài 2**: Family & Relationships (~30 từ)
3. **Bài 3**: Daily Activities & Routines (~30 từ)
4. **Bài 4**: Food & Dining (~40 từ)
5. **Bài 5**: Shopping & Money (~30 từ)
6. **Bài 6**: Transportation & Travel (~35 từ)
7. **Bài 7**: Weather & Seasons (~25 từ)
8. **Bài 8**: Body & Health (~30 từ)
9. **Bài 9**: Hobbies & Activities (~30 từ)
10. **Bài 10**: Numbers & Counting (~40 từ)
11. **Bài 11**: Colors & Descriptions (~25 từ)
12. **Bài 12**: Time Expressions (~30 từ)
13. **Bài 13**: School & Education (~30 từ)
14. **Bài 14**: Work & Jobs (~25 từ)
15. **Bài 15**: House & Furniture (~30 từ)
16. **Bài 16**: Directions & Locations (~25 từ)
17. **Bài 17**: Clothing & Accessories (~30 từ)
18. **Bài 18**: Nature & Environment (~30 từ)
19. **Bài 19**: Emotions & Feelings (~30 từ)
20. **Bài 20**: Actions & Movements (~30 từ)
21. **Bài 21**: Descriptions & Qualities (~30 từ)
22. **Bài 22**: Communication (~30 từ)
23. **Bài 23**: Technology & Devices (~30 từ)
24. **Bài 24**: Sports & Recreation (~30 từ)
25. **Bài 25**: Review & Common Phrases (~40 từ)

**Tổng cộng: ~750+ từ vựng N5**

## 🚀 Cách Seed

### Option 1: Seed Tất Cả N5 (Khuyến Nghị)

#### Từ Admin Dashboard:

1. Mở Admin Dashboard: http://localhost:3001
2. Login với `admin@japamon.com` / `admin123`
3. Vào **"Quản lý Từ vựng"**
4. Click nút **"📖 Seed Tất Cả N5"**
5. Trong modal:
   - ✅ Chọn "Tìm hình ảnh từ Yahoo Japan"
   - Chọn bài học muốn seed (hoặc để trống để seed tất cả)
   - Click **"Seed 25 Bài Học"**
6. Đợi ~75-100 phút (25 bài × 3-4 phút/bài)

#### Từ API:

```bash
POST /japanese-api/seed-n5-all
{
  "fetchImages": true,
  "lessons": ["1", "2", "3", ...] // Optional: specific lessons, or omit to seed all
}
```

### Option 2: Seed Từng Bài Học

#### Từ Admin Dashboard:

1. Vào **"Quản lý Từ vựng"**
2. Click **"📖 Seed Tất Cả N5"**
3. Chọn bài học cụ thể trong modal
4. Click seed

#### Từ API:

```bash
POST /japanese-api/seed-n5-lesson/:lesson
{
  "fetchImages": true
}

# Ví dụ: Seed bài 2
POST /japanese-api/seed-n5-lesson/2
```

### Option 3: Seed Bài 1 (Nhanh - Test)

```bash
POST /japanese-api/seed-n5-lesson1
{
  "fetchImages": true
}
```

## 📊 Kết Quả Mong Đợi

### Seed Tất Cả N5:

```
✅ Hoàn thành seed 25 bài học!

✨ Tổng đã tạo: ~750+
⏭️  Tổng đã bỏ qua: 0 (nếu chưa có dữ liệu)
🖼️  Có hình ảnh: ~675+ (90%+)

📊 Chi tiết:
  Bài 1: ✅ 80 từ (75 có hình)
  Bài 2: ✅ 30 từ (28 có hình)
  Bài 3: ✅ 30 từ (27 có hình)
  ...
  Bài 25: ✅ 40 từ (38 có hình)
```

## ⏱️ Thời Gian Ước Tính

- **1 bài học**: ~3-5 phút
- **Tất cả 25 bài**: ~75-100 phút (~1.5 giờ)
- **Không fetch images**: ~10-15 phút (tất cả)

## 🖼️ Nguồn Hình Ảnh

Hệ thống tự động tìm hình ảnh theo thứ tự:

1. **Yahoo Japan** (với kanji/kana) - Ưu tiên cao nhất
2. **Google Japan** (với kanji/kana) - Fallback 1
3. **Unsplash** (với English meaning) - Fallback 2
4. **Pexels** (với English meaning) - Fallback 3

## 🔧 API Endpoints Mới

### 1. Seed một bài học cụ thể

```
POST /japanese-api/seed-n5-lesson/:lesson
Body: { "fetchImages": true }
```

### 2. Seed tất cả bài học N5

```
POST /japanese-api/seed-n5-all
Body: {
  "fetchImages": true,
  "lessons": ["1", "2", "3"] // Optional
}
```

### 3. Xem danh sách bài học

```
GET /japanese-api/n5-lessons
Response: {
  "totalLessons": 25,
  "totalWords": 750+,
  "lessons": [
    {
      "lesson": "1",
      "wordCount": 80,
      "words": [...]
    },
    ...
  ]
}
```

## 💡 Tips

1. **Seed từng bài**: Nếu muốn kiểm tra từng bài, seed từng bài một
2. **Seed tất cả**: Nếu muốn có đầy đủ dữ liệu, seed tất cả một lần
3. **Không fetch images**: Nếu muốn nhanh, seed không hình ảnh trước, sau đó update images sau
4. **Resume**: Nếu bị gián đoạn, có thể seed tiếp các bài chưa seed

## ⚠️ Lưu Ý

- **Rate Limiting**: Yahoo Japan có thể rate limit → hệ thống tự động delay 1 giây giữa các requests
- **Duplicate Prevention**: Tự động bỏ qua từ vựng trùng lặp (dựa trên kana + meaning)
- **Backend Phải Chạy**: Đảm bảo backend đang chạy trên port 3000
- **Thời Gian**: Seed tất cả có thể mất ~1.5-2 giờ, hãy kiên nhẫn!

## 🎉 Sau Khi Seed

1. **Kiểm tra trong Admin Dashboard**: Xem danh sách từ vựng đã được tạo
2. **Kiểm tra hình ảnh**: Xem hình ảnh hiển thị đúng chưa
3. **Test trong Frontend**: Mở app và học từ vựng N5
4. **Battle**: Sử dụng từ vựng N5 trong battle mode

## 📝 File Cấu Hình

Danh sách từ vựng được định nghĩa trong:
```
backend/src/japanese-api/vocab-lists.ts
```

Bạn có thể chỉnh sửa file này để thêm/sửa/xóa từ vựng.
