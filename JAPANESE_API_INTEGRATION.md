# 🇯🇵 Japanese API Integration - Từ Vựng Tiếng Nhật

## Tổng Quan

Tích hợp các API tiếng Nhật để xây dựng cơ sở dữ liệu từ vựng:
- **Jisho API** (unofficial) - Từ điển tiếng Nhật
- **JLPT Words** - Từ vựng theo cấp độ JLPT
- **Topic-based Words** - Từ vựng theo chủ đề

---

## 🎮 Features

### 1. **Jisho API Integration**
- Search words từ Jisho.org
- Convert sang format VocabCard
- Extract: kanji, kana, romaji, meaning, JLPT level

### 2. **JLPT Word Lists**
- N5, N4, N3, N2, N1 word lists
- Common words cho mỗi cấp độ
- Auto-seed vào database

### 3. **Topic-based Words**
- Greetings, Animals, Food, Numbers, Colors, etc.
- Tự động phân loại topic
- Seed theo chủ đề

---

## 📊 Data Structure

### VocabCard Format:
```typescript
{
  kanji?: string;      // Kanji (optional)
  kana: string;       // Hiragana/Katakana (required)
  romaji: string;     // Romaji pronunciation
  meaning: string;    // English meaning (có thể translate sang Vietnamese)
  jlptLevel: string;  // N5, N4, N3, N2, N1
  topic: string;      // Topic category
  audioUrl?: string;  // Audio URL (optional)
  imageUrl?: string;  // Image URL (optional) - tự động từ Unsplash/Pexels
}
```

---

## 🔧 API Endpoints

### Japanese API:

#### 1. **Search Words**
```
GET /japanese-api/search?query=こんにちは
```

**Response:**
```json
{
  "data": [
    {
      "slug": "こんにちは",
      "japanese": [{"word": "こんにちは", "reading": "こんにちは"}],
      "senses": [{
        "english_definitions": ["hello", "good afternoon"]
      }],
      "jlpt": ["jlpt-n5"]
    }
  ]
}
```

#### 2. **Get JLPT Words**
```
GET /japanese-api/jlpt/N5?limit=50
```

**Response:**
```json
[
  {
    "kanji": "日",
    "kana": "ひ",
    "romaji": "hi",
    "meaning": "day, sun",
    "jlptLevel": "N5",
    "topic": "Basic"
  },
  ...
]
```

#### 3. **Get Words by Topic**
```
GET /japanese-api/topic/Greetings?limit=30
```

**Available Topics:**
- Greetings
- Animals
- Food
- Numbers
- Colors
- Family
- Time
- Places
- Verbs
- Basic

#### 4. **Seed Vocab Cards**
```
POST /japanese-api/seed-vocab
Authorization: Bearer <token>
Content-Type: application/json

{
  "jlptLevel": "N5",
  "limit": 50,
  "fetchImages": true  // Tự động lấy hình ảnh (default: true)
}
```

**Or by topic:**
```json
{
  "topic": "Animals",
  "limit": 30
}
```

**Or custom queries:**
```json
{
  "queries": ["猫", "犬", "鳥"],
  "topic": "Animals"
}
```

**Response:**
```json
{
  "message": "Seeded 45 new vocab cards",
  "totalFound": 50,
  "created": 45,
  "cards": [...]
}
```

#### 5. **Convert Single Word**
```
GET /japanese-api/convert/こんにちは
```

**Response:**
```json
{
  "kanji": "こんにちは",
  "kana": "こんにちは",
  "romaji": "konnichiwa",
  "meaning": "hello, good afternoon",
  "jlptLevel": "N5",
  "topic": "Greetings"
}
```

---

## 🚀 Usage Examples

### 1. Seed N5 Words

```bash
POST /japanese-api/seed-vocab
Authorization: Bearer <token>
{
  "jlptLevel": "N5",
  "limit": 100
}
```

### 2. Seed by Topic

```bash
POST /japanese-api/seed-vocab
Authorization: Bearer <token>
{
  "topic": "Food",
  "limit": 50
}
```

### 3. Seed Custom Words

```bash
POST /japanese-api/seed-vocab
Authorization: Bearer <token>
{
  "queries": [
    "猫", "犬", "鳥", "魚",
    "りんご", "ご飯", "水", "お茶"
  ],
  "topic": "Mixed"
}
```

### 4. Search Word

```bash
GET /japanese-api/search?query=ありがとう
```

---

## 📈 Topic Mapping

### Automatic Topic Detection:

| Parts of Speech/Tags | Topic |
|---------------------|-------|
| noun | Basic |
| verb | Verbs |
| adjective | Adjectives |
| adverb | Adverbs |
| food | Food |
| animal | Animals |
| body | Body |
| time | Time |
| place | Places |
| greeting | Greetings |
| number | Numbers |
| color | Colors |
| family | Family |
| weather | Weather |
| transportation | Transportation |

---

## 🔄 Data Flow

### Seed Process:
1. **Query Jisho API** → Get word data
2. **Extract Information**:
   - Kanji, Kana, Romaji
   - English meanings
   - JLPT level
   - Parts of speech
3. **Determine Topic** → Based on tags/parts of speech
4. **Convert Format** → VocabCard structure
5. **Save to Database** → Check duplicates first

---

## ⚠️ Rate Limiting

**Jisho API:**
- No official rate limit
- **Best practice**: 500ms delay between requests
- Avoid too many concurrent requests

**Recommendations:**
- Batch requests
- Cache results
- Seed in background jobs

---

## 🖼️ Image Integration

### **Unsplash API** (Primary)
- ✅ Free tier available
- ✅ High-quality photos
- ✅ No key required for basic usage (Unsplash Source)
- 🔑 Optional: Get access key for better rate limits

### **Pexels API** (Fallback)
- ✅ Free API key
- ✅ High-quality photos
- 🔑 Requires API key registration

### **Image Search Logic:**
1. Extract main word from meaning (before comma, parentheses)
2. Search Unsplash first
3. Fallback to Pexels if Unsplash fails
4. Try kanji/kana if meaning search fails

---

## 🌐 Alternative APIs

### 1. **Jisho API** (Current)
- ✅ Free, no API key
- ✅ Rich data (JLPT, meanings, examples)
- ⚠️ Unofficial (web scraping)

### 2. **Google Translate API** (Future)
- Translate meanings to Vietnamese
- Requires API key
- Paid service

### 3. **Tatoeba API** (Future)
- Example sentences
- Free, open source
- Good for context

### 4. **Kanji API** (Future)
- Kanji information
- Stroke order
- Radicals

---

## 📝 Example: Seed Complete JLPT Set

```bash
# Seed N5 (100 words)
POST /japanese-api/seed-vocab
{ "jlptLevel": "N5", "limit": 100 }

# Seed N4 (200 words)
POST /japanese-api/seed-vocab
{ "jlptLevel": "N4", "limit": 200 }

# Seed N3 (300 words)
POST /japanese-api/seed-vocab
{ "jlptLevel": "N3", "limit": 300 }
```

---

## 🔮 Future Enhancements

1. **Vietnamese Translation**:
   - Integrate Google Translate API
   - Or use Vietnamese dictionary API
   - Store both English and Vietnamese meanings

2. **Audio URLs**:
   - Generate audio from text-to-speech
   - Or use Forvo API
   - Store pronunciation audio

3. **Example Sentences**:
   - Integrate Tatoeba API
   - Add example sentences to vocab cards
   - Help with context

4. **Kanji Breakdown**:
   - Show kanji radicals
   - Stroke order
   - Meaning breakdown

5. **Spaced Repetition Data**:
   - Frequency data
   - Difficulty rating
   - Learning priority

---

## ✅ Implementation Status

- ✅ Jisho API integration
- ✅ Word search functionality
- ✅ JLPT word lists
- ✅ Topic-based word lists
- ✅ Convert to VocabCard format
- ✅ Seed vocab cards endpoint
- ✅ **Image integration (Unsplash/Pexels)**
- ✅ **Auto-fetch images for vocab cards**
- ⚠️ Romaji conversion (basic, needs improvement)
- ⚠️ Vietnamese translation (pending)
- ⚠️ Audio URLs (pending)

---

## 🔑 API Keys Setup (Optional)

### Unsplash API Key (Recommended):
1. Go to https://unsplash.com/developers
2. Create a new application
3. Copy your Access Key
4. Add to `.env`:
   ```
   UNSPLASH_ACCESS_KEY=your_access_key_here
   ```

### Pexels API Key (Optional):
1. Go to https://www.pexels.com/api/
2. Sign up and get your API key
3. Add to `.env`:
   ```
   PEXELS_API_KEY=your_api_key_here
   ```

**Note:** Both APIs work without keys (using Unsplash Source), but with keys you get:
- Better rate limits
- More reliable results
- Higher quality images

---

## 🎯 Quick Start

### 1. Seed N5 Words (with images):
```bash
curl -X POST http://localhost:3000/japanese-api/seed-vocab \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"jlptLevel": "N5", "limit": 50, "fetchImages": true}'
```

### 2. Seed without images (faster):
```bash
curl -X POST http://localhost:3000/japanese-api/seed-vocab \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"jlptLevel": "N5", "limit": 50, "fetchImages": false}'
```

### 2. Seed by Topic:
```bash
curl -X POST http://localhost:3000/japanese-api/seed-vocab \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"topic": "Animals", "limit": 30}'
```

### 3. Search Word:
```bash
curl http://localhost:3000/japanese-api/search?query=猫
```

---

**Tích hợp Japanese API giúp tự động xây dựng cơ sở dữ liệu từ vựng phong phú cho JapaMon!** 🎯
