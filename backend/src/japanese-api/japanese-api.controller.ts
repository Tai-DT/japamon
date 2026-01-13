import { Controller, Get, Post, Query, Body, UseGuards, Request, Param } from '@nestjs/common';
import { JapaneseApiService } from './japanese-api.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { N5_VOCAB_LISTS, getAllN5Words, getN5LessonWords, getN5LessonKeys } from './vocab-lists';

@Controller('japanese-api')
export class JapaneseApiController {
  constructor(
    private readonly japaneseApiService: JapaneseApiService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Search words from Jisho
   */
  @Get('search')
  async searchWords(@Query('query') query: string) {
    if (!query) {
      return { error: 'Query parameter is required' };
    }
    return this.japaneseApiService.searchJisho(query);
  }

  /**
   * Get common JLPT words
   */
  @Get('jlpt/:level')
  async getJlptWords(
    @Query('level') level: 'N5' | 'N4' | 'N3' | 'N2' | 'N1' = 'N5',
    @Query('limit') limit?: string,
    @Query('fetchImages') fetchImages?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 50;
    const fetchImagesBool = fetchImages !== 'false';
    return this.japaneseApiService.getCommonJlptWords(level, limitNum, fetchImagesBool);
  }

  /**
   * Get words by topic
   */
  @Get('topic/:topic')
  async getWordsByTopic(
    @Query('topic') topic: string,
    @Query('limit') limit?: string,
    @Query('fetchImages') fetchImages?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 30;
    const fetchImagesBool = fetchImages !== 'false';
    return this.japaneseApiService.getWordsByTopic(topic, limitNum, fetchImagesBool);
  }

  /**
   * Seed vocab cards from Jisho API
   */
  @Post('seed-vocab')
  @UseGuards(JwtAuthGuard)
  async seedVocabCards(
    @Request() req,
    @Body() body?: {
      jlptLevel?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
      topic?: string;
      queries?: string[];
      limit?: number;
      fetchImages?: boolean;
    },
  ) {
    let vocabCards;

    const fetchImages = body?.fetchImages !== false;

    if (body?.queries && body.queries.length > 0) {
      // Seed from custom queries
      vocabCards = await this.japaneseApiService.searchAndConvertWords(
        body.queries,
        body.topic || 'N5-Lesson1',
        fetchImages,
      );
    } else if (body?.topic) {
      // Seed by topic
      vocabCards = await this.japaneseApiService.getWordsByTopic(
        body.topic,
        body.limit || 30,
        fetchImages,
      );
    } else {
      // Seed by JLPT level
      vocabCards = await this.japaneseApiService.getCommonJlptWords(
        body?.jlptLevel || 'N5',
        body?.limit || 50,
        fetchImages,
      );
    }

    // Save to database
    const createdCards: any[] = [];
    for (const card of vocabCards) {
      try {
        const existing = await this.prisma.vocabCard.findFirst({
          where: {
            kana: card.kana,
            meaning: card.meaning,
          },
        });

        if (!existing) {
          const created = await this.prisma.vocabCard.create({
            data: {
              kanji: card.kanji,
              kana: card.kana,
              romaji: card.romaji,
              meaning: card.meaning,
              audioUrl: card.audioUrl,
              imageUrl: card.imageUrl,
              jlptLevel: card.jlptLevel,
              topic: card.topic,
            },
          });
          createdCards.push(created);
        }
      } catch (error) {
        console.error(`Failed to create vocab card:`, error);
      }
    }

    return {
      message: `Seeded ${createdCards.length} new vocab cards`,
      totalFound: vocabCards.length,
      created: createdCards.length,
      cards: createdCards,
    };
  }

  /**
   * Seed N5 Lesson 1 vocabulary with images
   */
  @Post('seed-n5-lesson1')
  @UseGuards(JwtAuthGuard)
  async seedN5Lesson1(
    @Request() req,
    @Body() body?: {
      fetchImages?: boolean;
    },
  ) {
    const fetchImages = body?.fetchImages !== false;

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
    ];

    // Use searchAndConvertWords to get vocab cards with images
    const vocabCards = await this.japaneseApiService.searchAndConvertWords(
      N5_LESSON1_WORDS,
      'N5-Lesson1',
      fetchImages,
    );

    // Save to database
    const createdCards: any[] = [];
    const skippedCards: any[] = [];

    for (const card of vocabCards) {
      try {
        const existing = await this.prisma.vocabCard.findFirst({
          where: {
            kana: card.kana,
            meaning: card.meaning,
          },
        });

        if (!existing) {
          const created = await this.prisma.vocabCard.create({
            data: {
              kanji: card.kanji,
              kana: card.kana,
              romaji: card.romaji,
              meaning: card.meaning,
              audioUrl: card.audioUrl,
              imageUrl: card.imageUrl,
              jlptLevel: card.jlptLevel || 'N5',
              topic: card.topic || 'N5-Lesson1',
            },
          });
          createdCards.push(created);
        } else {
          skippedCards.push(existing);
        }
      } catch (error) {
        console.error(`Failed to create vocab card for "${card.kana}":`, error);
      }
    }

          return {
            message: `Seeded N5 Lesson 1 vocabulary`,
            totalQueries: N5_LESSON1_WORDS.length,
            totalFound: vocabCards.length,
            created: createdCards.length,
            skipped: skippedCards.length,
            withImages: createdCards.filter(c => c.imageUrl).length,
            cards: createdCards,
          };
        }

  /**
   * Seed N5 vocabulary by lesson number
   */
  @Post('seed-n5-lesson/:lesson')
  @UseGuards(JwtAuthGuard)
  async seedN5Lesson(
    @Request() req,
    @Param('lesson') lesson: string,
    @Body() body?: {
      fetchImages?: boolean;
    },
  ) {
    const fetchImages = body?.fetchImages !== false;
    const lessonKey = `lesson${lesson}` as keyof typeof N5_VOCAB_LISTS;

    if (!N5_VOCAB_LISTS[lessonKey]) {
      return {
        error: `Lesson ${lesson} not found`,
        availableLessons: getN5LessonKeys().map(k => k.replace('lesson', '')),
      };
    }

    const words = getN5LessonWords(lessonKey);
    const vocabCards = await this.japaneseApiService.searchAndConvertWords(
      words,
      `N5-Lesson${lesson}`,
      fetchImages,
    );

    const createdCards: any[] = [];
    const skippedCards: any[] = [];

    for (const card of vocabCards) {
      try {
        const existing = await this.prisma.vocabCard.findFirst({
          where: {
            kana: card.kana,
            meaning: card.meaning,
          },
        });

        if (!existing) {
          const created = await this.prisma.vocabCard.create({
            data: {
              kanji: card.kanji,
              kana: card.kana,
              romaji: card.romaji,
              meaning: card.meaning,
              audioUrl: card.audioUrl,
              imageUrl: card.imageUrl,
              jlptLevel: card.jlptLevel || 'N5',
              topic: card.topic || `N5-Lesson${lesson}`,
            },
          });
          createdCards.push(created);
        } else {
          skippedCards.push(existing);
        }
      } catch (error) {
        console.error(`Failed to create vocab card for "${card.kana}":`, error);
      }
    }

    return {
      message: `Seeded N5 Lesson ${lesson} vocabulary`,
      lesson: lesson,
      totalQueries: words.length,
      totalFound: vocabCards.length,
      created: createdCards.length,
      skipped: skippedCards.length,
      withImages: createdCards.filter(c => c.imageUrl).length,
      cards: createdCards,
    };
  }

  /**
   * Seed all N5 vocabulary (all lessons)
   */
  @Post('seed-n5-all')
  @UseGuards(JwtAuthGuard)
  async seedN5All(
    @Request() req,
    @Body() body?: {
      fetchImages?: boolean;
      lessons?: string[]; // Optional: specific lessons to seed (e.g., ['1', '2', '3'])
    },
  ) {
    const fetchImages = body?.fetchImages !== false;
    const lessonsToSeed = body?.lessons || getN5LessonKeys().map(k => k.replace('lesson', ''));

    const results: any[] = [];
    let totalCreated = 0;
    let totalSkipped = 0;
    let totalWithImages = 0;

    for (const lessonNum of lessonsToSeed) {
      const lessonKey = `lesson${lessonNum}` as keyof typeof N5_VOCAB_LISTS;
      
      if (!N5_VOCAB_LISTS[lessonKey]) {
        results.push({
          lesson: lessonNum,
          error: 'Lesson not found',
        });
        continue;
      }

      try {
        const words = getN5LessonWords(lessonKey);
        const vocabCards = await this.japaneseApiService.searchAndConvertWords(
          words,
          `N5-Lesson${lessonNum}`,
          fetchImages,
        );

        const createdCards: any[] = [];
        const skippedCards: any[] = [];

        for (const card of vocabCards) {
          try {
            const existing = await this.prisma.vocabCard.findFirst({
              where: {
                kana: card.kana,
                meaning: card.meaning,
              },
            });

            if (!existing) {
              const created = await this.prisma.vocabCard.create({
                data: {
                  kanji: card.kanji,
                  kana: card.kana,
                  romaji: card.romaji,
                  meaning: card.meaning,
                  audioUrl: card.audioUrl,
                  imageUrl: card.imageUrl,
                  jlptLevel: card.jlptLevel || 'N5',
                  topic: card.topic || `N5-Lesson${lessonNum}`,
                },
              });
              createdCards.push(created);
            } else {
              skippedCards.push(existing);
            }
          } catch (error) {
            console.error(`Failed to create vocab card for "${card.kana}":`, error);
          }
        }

        const lessonResult = {
          lesson: lessonNum,
          totalQueries: words.length,
          totalFound: vocabCards.length,
          created: createdCards.length,
          skipped: skippedCards.length,
          withImages: createdCards.filter(c => c.imageUrl).length,
        };

        results.push(lessonResult);
        totalCreated += lessonResult.created;
        totalSkipped += lessonResult.skipped;
        totalWithImages += lessonResult.withImages;

        // Small delay between lessons
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        results.push({
          lesson: lessonNum,
          error: error.message || 'Unknown error',
        });
      }
    }

    return {
      message: `Seeded N5 vocabulary for ${lessonsToSeed.length} lesson(s)`,
      lessons: lessonsToSeed,
      totalCreated,
      totalSkipped,
      totalWithImages,
      results,
    };
  }

  /**
   * Get available N5 lessons
   */
  @Get('n5-lessons')
  @UseGuards(JwtAuthGuard)
  getN5Lessons() {
    const lessons = getN5LessonKeys().map(key => ({
      lesson: key.replace('lesson', ''),
      wordCount: N5_VOCAB_LISTS[key as keyof typeof N5_VOCAB_LISTS].length,
      words: N5_VOCAB_LISTS[key as keyof typeof N5_VOCAB_LISTS],
    }));

    return {
      totalLessons: lessons.length,
      totalWords: getAllN5Words().length,
      lessons,
    };
  }

  /**
   * Search and convert single word
   */
  @Get('convert/:query')
  async convertWord(
    @Query('query') query: string,
    @Query('fetchImage') fetchImage?: string,
  ) {
    const words = await this.japaneseApiService.searchJisho(query);
    if (words.length === 0) {
      return { error: 'No results found' };
    }

    const fetchImageBool = fetchImage !== 'false';
    const vocabCard = await this.japaneseApiService.convertJishoToVocabCard(
      words[0],
      undefined,
      fetchImageBool,
    );
    return vocabCard;
  }
}
