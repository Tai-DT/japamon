import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import Database from 'better-sqlite3';
import * as path from 'path';

const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
const absolutePath = path.isAbsolute(dbPath)
  ? dbPath
  : path.join(process.cwd(), dbPath);

const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Create starter Japamons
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

  // Create sample VocabCards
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




