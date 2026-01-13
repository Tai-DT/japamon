# 🔴 PokeAPI Integration - JapaMon

## Tổng Quan

Tích hợp PokeAPI (https://pokeapi.co/) để:
- **Seed Japamons** từ dữ liệu Pokemon thực tế
- **Validate Element Advantages** dựa trên Pokemon type effectiveness
- **Sync Type Data** từ PokeAPI

---

## 🎮 Features

### 1. **Fetch Pokemon Data**
- Lấy thông tin Pokemon từ PokeAPI
- Convert sang format Japamon
- Map Pokemon types → Japamon elements

### 2. **Seed Japamons**
- Tự động seed Japamons từ Pokemon
- Map stats (HP, Attack) từ Pokemon stats
- Sử dụng official artwork images

### 3. **Type Effectiveness**
- Lấy type effectiveness từ PokeAPI
- Validate element advantages
- Sync với Pokemon type system

---

## 📊 Type Mapping

### Pokemon Types → Japamon Elements:

| Pokemon Type | Japamon Element |
|--------------|-----------------|
| Fire         | Fire            |
| Water        | Water           |
| Grass        | Grass           |
| Electric     | Electric        |
| Ground       | Electric        |
| Rock         | Fire            |
| Ice          | Water           |
| Bug          | Grass           |

---

## 🔧 API Endpoints

### PokeAPI Integration:

#### 1. **Get Pokemon**
```
GET /pokeapi/pokemon/:idOrName
```
**Example:**
```bash
GET /pokeapi/pokemon/25      # Pikachu
GET /pokeapi/pokemon/charizard
```

**Response:**
```json
{
  "id": 25,
  "name": "pikachu",
  "types": [{"type": {"name": "electric"}}],
  "sprites": {...},
  "stats": [...]
}
```

#### 2. **Get Multiple Pokemons**
```
GET /pokeapi/pokemons?limit=20&offset=0
```

#### 3. **Convert Pokemon to Japamon**
```
GET /pokeapi/pokemon/:idOrName/convert
```

**Response:**
```json
{
  "name": "Pikachu",
  "element": "Electric",
  "imageUrl": "https://...",
  "baseHp": 35,
  "baseAttack": 55,
  "evolutionLevel": 5,
  "unlockTopic": "technology",
  "unlockVocabCount": 10,
  "level": 1
}
```

#### 4. **Seed Japamons from PokeAPI**
```
POST /pokeapi/seed-japamons?limit=20&offset=0
```
**Auth Required:** Yes (JWT)

**Response:**
```json
{
  "message": "Seeded 20 Japamons from PokeAPI",
  "japamons": [...]
}
```

#### 5. **Get Element Advantages from PokeAPI**
```
GET /pokeapi/element-advantages
```

**Response:**
```json
{
  "Fire": {
    "Grass": 2.0,
    "Water": 0.5,
    ...
  },
  "Water": {...},
  ...
}
```

#### 6. **Validate Element Advantages**
```
GET /pokeapi/validate-advantages
```

**Response:**
```json
{
  "ourAdvantages": {...},
  "pokeapiAdvantages": {...},
  "differences": [
    {
      "attacker": "Fire",
      "defender": "Water",
      "our": 0.5,
      "pokeapi": 0.5
    }
  ],
  "isValid": true
}
```

---

## 🚀 Usage Examples

### 1. Seed Japamons từ PokeAPI

```bash
# Seed 20 Pokemons đầu tiên
POST /pokeapi/seed-japamons?limit=20&offset=0
Authorization: Bearer <token>

# Seed tiếp 20 Pokemons tiếp theo
POST /pokeapi/seed-japamons?limit=20&offset=20
```

### 2. Get Pokemon Info

```bash
# Get Pikachu
GET /pokeapi/pokemon/25

# Get Charizard
GET /pokeapi/pokemon/charizard
```

### 3. Convert Pokemon to Japamon Format

```bash
GET /pokeapi/pokemon/25/convert
```

### 4. Validate Element Advantages

```bash
GET /pokeapi/validate-advantages
```

---

## 📈 Data Conversion Logic

### Stats Mapping:
- **HP**: `pokemon.stats.hp` → `japamon.baseHp` (clamped 50-150)
- **Attack**: `pokemon.stats.attack` → `japamon.baseAttack` (clamped 30-100)

### Image URL Priority:
1. `sprites.other['official-artwork'].front_default`
2. `sprites.front_default`
3. Fallback: PokeAPI CDN URL

### Unlock Topic Mapping:
- **Fire** → `"fire"`
- **Water** → `"water"`
- **Grass** → `"nature"`
- **Electric** → `"technology"`

---

## 🔄 Type Effectiveness Sync

### PokeAPI Type Relations:
- **double_damage_to** → `2.0x` multiplier
- **half_damage_to** → `0.5x` multiplier
- **no_damage_to** → `0x` (skip, use 0.5x instead)

### Validation Process:
1. Fetch type effectiveness từ PokeAPI
2. Map Pokemon types → Japamon elements
3. Compare với our advantages
4. Report differences

---

## 🎯 Integration Points

### 1. **JapamonsService**
- Có thể sử dụng PokeapiService để seed Japamons
- Validate element data từ PokeAPI

### 2. **BattleEnvironmentsService**
- Có thể sync element advantages từ PokeAPI
- Validate multipliers

### 3. **Admin Panel**
- UI để seed Japamons từ PokeAPI
- View Pokemon data
- Validate advantages

---

## 📝 Example: Seed Popular Pokemons

```typescript
// Seed first 151 Pokemons (Gen 1)
POST /pokeapi/seed-japamons?limit=151&offset=0

// Popular Pokemons:
// - Pikachu (25) - Electric
// - Charizard (6) - Fire
// - Blastoise (9) - Water
// - Venusaur (3) - Grass
```

---

## ⚠️ Rate Limiting

PokeAPI có rate limiting:
- **No API key required** (free)
- **Rate limit**: ~100 requests/minute
- **Best practice**: Batch requests, add delays

---

## 🔮 Future Enhancements

1. **Auto-sync**: Tự động sync element advantages từ PokeAPI
2. **Pokemon Search**: Search Pokemons by type, name
3. **Evolution Chain**: Map Pokemon evolution → Japamon evolution
4. **Moves**: Map Pokemon moves → Japamon abilities
5. **Abilities**: Map Pokemon abilities → Japamon special abilities

---

## ✅ Implementation Status

- ✅ PokeapiService với fetch Pokemon
- ✅ Type mapping logic
- ✅ Convert Pokemon → Japamon
- ✅ Seed Japamons endpoint
- ✅ Element advantages validation
- ✅ API endpoints
- ⚠️ Frontend UI (pending)

---

**Tích hợp PokeAPI giúp JapaMon có dữ liệu Pokemon thực tế và validate logic element advantages!** 🎯
