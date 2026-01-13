# 🇯🇵 Yahoo Japan Image Search Integration

## Tổng Quan

Tích hợp tìm kiếm hình ảnh từ **Yahoo Japan Image Search** để lấy hình ảnh phù hợp với ngữ cảnh tiếng Nhật cho từ vựng.

## ⚠️ Lưu Ý Quan Trọng

- **Yahoo Japan không còn cung cấp Image Search API công khai** (đã đóng từ 2013)
- Giải pháp hiện tại sử dụng **web scraping** để parse HTML từ Yahoo Japan Image Search
- Cần tuân thủ **Terms of Service** của Yahoo Japan khi sử dụng
- Có thể bị rate limit hoặc block nếu request quá nhiều

## 🔧 Implementation

### 1. **Yahoo Japan Image Search Method**

```typescript
async searchImageFromYahooJP(query: string): Promise<string | null>
```

**Cách hoạt động:**
1. Gửi request đến `https://search.yahoo.co.jp/image/search?p={query}`
2. Parse HTML response để tìm image URLs
3. Sử dụng nhiều phương pháp:
   - Parse JSON-LD structured data
   - Tìm img tags với src/data-src attributes
   - Extract từ JavaScript variables
   - Tìm background-image URLs

**Ưu tiên tìm kiếm:**
- Kanji (漢字) - ưu tiên cao nhất
- Kana (かな) - ưu tiên thứ hai
- Meaning (English) - fallback

### 2. **Google Japan Image Search (Fallback)**

```typescript
async searchImageFromGoogleJP(query: string): Promise<string | null>
```

Sử dụng Google Image Search với locale Japan (`hl=ja&gl=jp`) như fallback.

### 3. **Image Search Priority**

Thứ tự ưu tiên khi tìm hình ảnh:

1. **Yahoo Japan** (với kanji)
2. **Yahoo Japan** (với kana)
3. **Yahoo Japan** (với meaning)
4. **Google JP** (với kanji)
5. **Google JP** (với kana)
6. **Google JP** (với meaning)
7. **Unsplash** (fallback)
8. **Pexels** (fallback)

## 📊 Usage

### Trong `getImageForVocab()`:

```typescript
const imageUrl = await this.japaneseApiService.getImageForVocab(
  'hello, good afternoon',  // meaning
  'こんにちは',              // kanji (optional)
  'こんにちは'              // kana (optional)
);
```

### Khi Seed Vocab Cards:

```typescript
POST /japanese-api/seed-n5-lesson1
{
  "fetchImages": true  // Tự động sử dụng Yahoo Japan search
}
```

## 🚀 Features

### ✅ Đã Implement:

- ✅ Yahoo Japan Image Search parsing
- ✅ Google Japan Image Search fallback
- ✅ Multiple parsing methods (JSON-LD, img tags, data attributes)
- ✅ Filter Yahoo/Google logos và icons
- ✅ Priority-based search (kanji > kana > meaning)
- ✅ Error handling và logging
- ✅ Rate limiting awareness

### 🔄 Có thể Cải Thiện:

- [ ] Sử dụng Cheerio để parse HTML tốt hơn
- [ ] Cache image URLs để tránh duplicate requests
- [ ] Sử dụng SerpAPI (paid) cho Yahoo Images (hợp pháp hơn)
- [ ] Implement proxy rotation để tránh rate limit
- [ ] Add retry logic với exponential backoff
- [ ] Validate image URLs trước khi lưu

## ⚙️ Configuration

Không cần API key cho Yahoo Japan (web scraping), nhưng cần:

- Proper User-Agent headers
- Accept-Language: ja
- Rate limiting (1-2 giây giữa các requests)

## 📝 Example Response

```json
{
  "kanji": "猫",
  "kana": "ねこ",
  "meaning": "cat",
  "imageUrl": "https://example.com/cat-image.jpg"  // Từ Yahoo Japan
}
```

## 🐛 Troubleshooting

### Không tìm thấy hình ảnh:

1. **Check logs**: Xem warning messages trong console
2. **Verify query**: Đảm bảo query có ký tự hợp lệ
3. **Check network**: Yahoo Japan có thể block requests từ một số IP
4. **Try fallback**: Hệ thống tự động fallback sang Google JP, Unsplash, Pexels

### Rate Limit:

- Giảm số lượng requests đồng thời
- Tăng delay giữa các requests (hiện tại: 1 giây khi fetchImages=true)
- Sử dụng proxy rotation

## 📚 References

- Yahoo Japan Image Search: https://search.yahoo.co.jp/image/
- Google Image Search: https://www.google.com/imghp?hl=ja
- Yahoo Japan Developer Network: https://developer.yahoo.co.jp/

## ⚖️ Legal Considerations

- Web scraping có thể vi phạm Terms of Service
- Nên sử dụng API chính thức nếu có (ví dụ: SerpAPI)
- Respect robots.txt và rate limits
- Chỉ sử dụng cho mục đích giáo dục/học tập
