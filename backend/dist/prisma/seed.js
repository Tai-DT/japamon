"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_better_sqlite3_1 = require("@prisma/adapter-better-sqlite3");
const path = __importStar(require("path"));
const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
const absolutePath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);
const adapter = new adapter_better_sqlite3_1.PrismaBetterSqlite3({ url: absolutePath });
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    console.log('🌱 Seeding database...');
    const japamons = await Promise.all([
        prisma.japamon.upsert({
            where: { id: 1 },
            update: {},
            create: {
                name: 'Fire Fox',
                element: 'Fire',
                imageUrl: 'https://via.placeholder.com/200x200/DC143C/FFFFFF?text=Fire+Fox',
                baseHp: 100,
                baseAttack: 50,
                evolutionLevel: 5,
            },
        }),
        prisma.japamon.upsert({
            where: { id: 2 },
            update: {},
            create: {
                name: 'Water Turtle',
                element: 'Water',
                imageUrl: 'https://via.placeholder.com/200x200/4169E1/FFFFFF?text=Water+Turtle',
                baseHp: 120,
                baseAttack: 40,
                evolutionLevel: 5,
            },
        }),
        prisma.japamon.upsert({
            where: { id: 3 },
            update: {},
            create: {
                name: 'Grass Deer',
                element: 'Grass',
                imageUrl: 'https://via.placeholder.com/200x200/32CD32/FFFFFF?text=Grass+Deer',
                baseHp: 90,
                baseAttack: 55,
                evolutionLevel: 5,
            },
        }),
        prisma.japamon.upsert({
            where: { id: 4 },
            update: {},
            create: {
                name: 'Electric Mouse',
                element: 'Electric',
                imageUrl: 'https://via.placeholder.com/200x200/FFD700/000000?text=Electric+Mouse',
                baseHp: 80,
                baseAttack: 60,
                evolutionLevel: 5,
            },
        }),
    ]);
    console.log(`✅ Created ${japamons.length} Japamons`);
    const vocabCards = [
        {
            kanji: '日',
            kana: 'ひ',
            romaji: 'hi',
            meaning: 'day, sun',
            jlptLevel: 'N5',
            topic: 'Basic',
        },
        {
            kanji: '月',
            kana: 'つき',
            romaji: 'tsuki',
            meaning: 'moon, month',
            jlptLevel: 'N5',
            topic: 'Basic',
        },
        {
            kanji: '水',
            kana: 'みず',
            romaji: 'mizu',
            meaning: 'water',
            jlptLevel: 'N5',
            topic: 'Basic',
        },
        {
            kanji: '火',
            kana: 'ひ',
            romaji: 'hi',
            meaning: 'fire',
            jlptLevel: 'N5',
            topic: 'Basic',
        },
        {
            kanji: 'こんにちは',
            kana: 'こんにちは',
            romaji: 'konnichiwa',
            meaning: 'hello (daytime)',
            jlptLevel: 'N5',
            topic: 'Greetings',
        },
        {
            kanji: 'ありがとう',
            kana: 'ありがとう',
            romaji: 'arigatou',
            meaning: 'thank you',
            jlptLevel: 'N5',
            topic: 'Greetings',
        },
        {
            kanji: '猫',
            kana: 'ねこ',
            romaji: 'neko',
            meaning: 'cat',
            jlptLevel: 'N5',
            topic: 'Animals',
        },
        {
            kanji: '犬',
            kana: 'いぬ',
            romaji: 'inu',
            meaning: 'dog',
            jlptLevel: 'N5',
            topic: 'Animals',
        },
        {
            kanji: 'りんご',
            kana: 'りんご',
            romaji: 'ringo',
            meaning: 'apple',
            jlptLevel: 'N5',
            topic: 'Food',
        },
        {
            kanji: 'ご飯',
            kana: 'ごはん',
            romaji: 'gohan',
            meaning: 'rice, meal',
            jlptLevel: 'N5',
            topic: 'Food',
        },
    ];
    for (const card of vocabCards) {
        await prisma.vocabCard.upsert({
            where: {
                id: vocabCards.indexOf(card) + 1,
            },
            update: {},
            create: card,
        });
    }
    console.log(`✅ Created ${vocabCards.length} VocabCards`);
    console.log('🎉 Seeding completed!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map