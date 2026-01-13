"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const axios_1 = __importDefault(require("axios"));
const prisma = new client_1.PrismaClient();
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const N5_LESSON1_WORDS = [
    'こんにちは',
    'おはよう',
    'こんばんは',
    'ありがとう',
    'すみません',
    'さようなら',
    'おやすみ',
    '私',
    'あなた',
    '彼',
    '彼女',
    '日',
    '月',
    '火',
    '水',
    '木',
    '金',
    '土',
    '時',
    '年',
    '今',
    '今日',
    '昨日',
    '明日',
    '食べる',
    '飲む',
    '行く',
    '来る',
    '見る',
    '聞く',
    'する',
    'ある',
    'いる',
    '大きい',
    '小さい',
    '新しい',
    '古い',
    '良い',
    '悪い',
    '高い',
    '低い',
    '暑い',
    '寒い',
    '人',
    '男',
    '女',
    '子供',
    '学生',
    '家',
    '学校',
    '店',
    '病院',
    'ご飯',
    '水',
    'お茶',
    'りんご',
    'パン',
    '猫',
    '犬',
    '鳥',
    '魚',
    '一',
    '二',
    '三',
    '四',
    '五',
    '六',
    '七',
    '八',
    '九',
    '十',
    'は',
    'が',
    'を',
    'に',
    'で',
    'の',
    'と',
    'も',
];
async function seedN5Lesson1(fetchImages = true) {
    const result = {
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
        console.log(`📡 Calling API: ${API_BASE_URL}/japanese-api/seed-n5-lesson1`);
        console.log(`⏳ This may take a few minutes (fetching images from Yahoo Japan)...\n`);
        const response = await axios_1.default.post(`${API_BASE_URL}/japanese-api/seed-n5-lesson1`, {
            fetchImages: fetchImages,
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`,
            },
            timeout: 300000,
        });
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
        if (response.data.cards && response.data.cards.length > 0) {
            console.log(`\n📝 Sample cards created:`);
            response.data.cards.slice(0, 5).forEach((card, index) => {
                console.log(`   ${index + 1}. ${card.kana} (${card.kanji || 'N/A'}) - ${card.meaning}`);
                if (card.image_url) {
                    console.log(`      🖼️  Image: ${card.image_url.substring(0, 60)}...`);
                }
            });
            if (response.data.cards.length > 5) {
                console.log(`   ... and ${response.data.cards.length - 5} more`);
            }
        }
    }
    catch (error) {
        console.error('\n❌ Error seeding:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', JSON.stringify(error.response.data, null, 2));
        }
        else if (error.request) {
            console.error('No response received. Is the backend running?');
            console.error('Check:', API_BASE_URL);
        }
        result.errors = N5_LESSON1_WORDS.length;
    }
    return result;
}
async function seedN5Lesson1Direct(fetchImages = true) {
    const result = {
        totalQueries: N5_LESSON1_WORDS.length,
        found: 0,
        created: 0,
        skipped: 0,
        errors: 0,
    };
    console.log(`\n🌱 Starting N5 Lesson 1 seed (Direct Prisma)...`);
    console.log(`📝 Total words: ${N5_LESSON1_WORDS.length}`);
    console.log(`🖼️  Fetch images: ${fetchImages ? 'Yes' : 'No'}\n`);
    return result;
}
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
//# sourceMappingURL=seed-n5-lesson1.js.map