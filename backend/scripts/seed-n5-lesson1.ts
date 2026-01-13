/**
 * Script to seed N5 Lesson 1 vocabulary with images
 * Run with: npx ts-node scripts/seed-n5-lesson1.ts
 */

import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// N5 Lesson 1 - Basic Greetings and Common Words
const N5_LESSON1_WORDS = [
  // Greetings
  'こんにちは', // Hello
  'おはよう', // Good morning
  'こんばんは', // Good evening
  'ありがとう', // Thank you
  'すみません', // Excuse me / Sorry
  'さようなら', // Goodbye
  'おやすみ', // Good night
  
  // Basic Pronouns
  '私', // I / me
  'あなた', // You
  '彼', // He
  '彼女', // She
  
  // Time - Days
  '日', // Day / Sun
  '月', // Month / Moon
  '火', // Fire
  '水', // Water
  '木', // Tree / Wood
  '金', // Gold / Money
  '土', // Earth / Soil
  
  // Time - Periods
  '時', // Time / Hour
  '年', // Year
  '今', // Now
  '今日', // Today
  '昨日', // Yesterday
  '明日', // Tomorrow
  
  // Basic Verbs
  '食べる', // To eat
  '飲む', // To drink
  '行く', // To go
  '来る', // To come
  '見る', // To see / watch
  '聞く', // To hear / listen
  'する', // To do
  'ある', // To exist (inanimate)
  'いる', // To exist (animate)
  
  // Basic Adjectives
  '大きい', // Big
  '小さい', // Small
  '新しい', // New
  '古い', // Old
  '良い', // Good
  '悪い', // Bad
  '高い', // High / Expensive
  '低い', // Low
  '暑い', // Hot (weather)
  '寒い', // Cold (weather)
  
  // Common Nouns - People
  '人', // Person
  '男', // Man
  '女', // Woman
  '子供', // Child
  '学生', // Student
  
  // Common Nouns - Places
  '家', // House / Home
  '学校', // School
  '店', // Store
  '病院', // Hospital
  
  // Common Nouns - Food
  'ご飯', // Rice / Meal
  '水', // Water
  'お茶', // Tea
  'りんご', // Apple
  'パン', // Bread
  
  // Common Nouns - Animals
  '猫', // Cat
  '犬', // Dog
  '鳥', // Bird
  '魚', // Fish
  
  // Numbers 1-10
  '一', // One
  '二', // Two
  '三', // Three
  '四', // Four
  '五', // Five
  '六', // Six
  '七', // Seven
  '八', // Eight
  '九', // Nine
  '十', // Ten
  
  // Basic Particles & Grammar
  'は', // Topic particle
  'が', // Subject particle
  'を', // Object particle
  'に', // Direction / Time particle
  'で', // Location / Means particle
  'の', // Possessive particle
  'と', // And / With
  'も', // Also / Too
];

interface SeedResult {
  totalQueries: number;
  found: number;
  created: number;
  skipped: number;
  errors: number;
}

async function seedN5Lesson1(fetchImages: boolean = true): Promise<SeedResult> {
  const result: SeedResult = {
    totalQueries: N5_LESSON1_WORDS.length,
    found: 0,
    created: 0,
    skipped: 0,
    errors: 0,
  };

  console.log(`\n🌱 Starting N5 Lesson 1 seed...`);
  console.log(`📝 Total words: ${N5_LESSON1_WORDS.length}`);
  console.log(`🖼️  Fetch images: ${fetchImages ? 'Yes (Yahoo Japan → Google JP → Unsplash → Pexels)' : 'No'}\n`);

  const adminToken = process.env.ADMIN_TOKEN;
  
  if (!adminToken) {
    console.error('❌ ADMIN_TOKEN not set!');
    console.log('💡 Set ADMIN_TOKEN environment variable to use API endpoint');
    console.log('   Example: ADMIN_TOKEN=your_token npx ts-node scripts/seed-n5-lesson1.ts');
    result.errors = N5_LESSON1_WORDS.length;
    return result;
  }
  
  try {
    // Use the dedicated seed-n5-lesson1 endpoint
    console.log(`📡 Calling API: ${API_BASE_URL}/japanese-api/seed-n5-lesson1`);
    console.log(`⏳ This may take a few minutes (fetching images from Yahoo Japan)...\n`);
    
    const response = await axios.post(
      `${API_BASE_URL}/japanese-api/seed-n5-lesson1`,
      {
        fetchImages: fetchImages,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`,
        },
        timeout: 300000, // 5 minutes timeout for image fetching
      }
    );

    console.log(`\n✅ Seed completed!`);
    console.log(`📊 Results:`);
    console.log(`   📚 Total queries: ${response.data.totalQueries || N5_LESSON1_WORDS.length}`);
    console.log(`   🔍 Total found: ${response.data.totalFound || 0}`);
    console.log(`   ✨ Created: ${response.data.created || 0}`);
    console.log(`   ⏭️  Skipped (duplicates): ${response.data.skipped || 0}`);
    if (fetchImages) {
      console.log(`   🖼️  With images: ${response.data.withImages || 0}`);
    }
    
    result.found = response.data.totalFound || 0;
    result.created = response.data.created || 0;
    result.skipped = response.data.skipped || 0;
    
    // Show some sample cards
    if (response.data.cards && response.data.cards.length > 0) {
      console.log(`\n📝 Sample cards created:`);
      response.data.cards.slice(0, 5).forEach((card: any, index: number) => {
        console.log(`   ${index + 1}. ${card.kana} (${card.kanji || 'N/A'}) - ${card.meaning}`);
        if (card.image_url) {
          console.log(`      🖼️  Image: ${card.image_url.substring(0, 60)}...`);
        }
      });
      if (response.data.cards.length > 5) {
        console.log(`   ... and ${response.data.cards.length - 5} more`);
      }
    }
    
  } catch (error: any) {
    console.error('\n❌ Error seeding:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('No response received. Is the backend running?');
      console.error('Check:', API_BASE_URL);
    }
    result.errors = N5_LESSON1_WORDS.length;
  }

  return result;
}

// Alternative: Direct Prisma seeding (if running server-side)
async function seedN5Lesson1Direct(fetchImages: boolean = true): Promise<SeedResult> {
  const result: SeedResult = {
    totalQueries: N5_LESSON1_WORDS.length,
    found: 0,
    created: 0,
    skipped: 0,
    errors: 0,
  };

  console.log(`\n🌱 Starting N5 Lesson 1 seed (Direct Prisma)...`);
  console.log(`📝 Total words: ${N5_LESSON1_WORDS.length}`);
  console.log(`🖼️  Fetch images: ${fetchImages ? 'Yes' : 'No'}\n`);

  // Import JapaneseApiService
  // Note: This requires running in NestJS context or importing the service directly
  // For simplicity, we'll use the API endpoint approach
  
  return result;
}

// Main execution
async function main() {
  const fetchImages = process.argv.includes('--no-images') ? false : true;
  
  console.log('🚀 N5 Lesson 1 Vocabulary Seeder');
  console.log('================================');
  console.log(`🇯🇵 Image Source: Yahoo Japan → Google JP → Unsplash → Pexels`);
  console.log(`📡 API: ${API_BASE_URL}\n`);
  
  const result = await seedN5Lesson1(fetchImages);
  
  console.log(`\n📈 Summary:`);
  console.log(`   Total: ${result.totalQueries}`);
  console.log(`   Found: ${result.found}`);
  console.log(`   Created: ${result.created}`);
  console.log(`   Skipped: ${result.skipped}`);
  console.log(`   Errors: ${result.errors}`);
  
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
