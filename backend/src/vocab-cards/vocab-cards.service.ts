import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JapaneseApiService } from '../japanese-api/japanese-api.service';
import { getAllN5Words, getAllN4Words } from '../japanese-api/vocab-lists';

@Injectable()
export class VocabCardsService {
  private readonly logger = new Logger(VocabCardsService.name);

  constructor(
    private prisma: PrismaService,
    private japaneseApiService: JapaneseApiService,
  ) { }

  async findAll(filters?: { jlptLevel?: string; topic?: string }) {
    const where: any = {};

    if (filters?.jlptLevel) {
      where.jlptLevel = filters.jlptLevel;
    }

    if (filters?.topic) {
      where.topic = filters.topic;
    }

    return this.prisma.vocabCard.findMany({
      where,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const card = await this.prisma.vocabCard.findUnique({
      where: { id },
    });

    if (!card) {
      throw new NotFoundException(`VocabCard with ID ${id} not found`);
    }

    return card;
  }

  async getStudyQueue(userId: number) {
    const now = new Date();

    // Get cards that need review (nextReviewDate <= now)
    const progress = await this.prisma.studyProgress.findMany({
      where: {
        userId,
        nextReviewDate: {
          lte: now,
        },
      },
      include: {
        vocabCard: true,
      },
      orderBy: {
        nextReviewDate: 'asc',
      },
    });

    return progress.map((p) => ({
      ...p.vocabCard,
      masteryScore: p.masteryScore,
      nextReviewDate: p.nextReviewDate,
    }));
  }


  async seedData(level: string) {
    const validLevels = ['N5', 'N4'];
    if (!validLevels.includes(level.toUpperCase())) {
      throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
    }

    const targetLevel = level.toUpperCase();
    this.logger.log(`Starting ${targetLevel} Vocab seeding...`);

    // Get words based on level
    let words: string[] = [];
    if (targetLevel === 'N5') {
      words = getAllN5Words();
    } else {
      words = getAllN4Words();
    }

    // Process in chunks to avoid rate limiting and memory issues
    const chunkSize = 10;
    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize);
      this.logger.log(`Processing chunk ${i / chunkSize + 1}/${Math.ceil(words.length / chunkSize)}...`);

      try {
        // Fetch data from Japanese API
        // We set fetchImages to false for speed during bulk seeding, can be enabled if needed
        const vocabCardsData = await this.japaneseApiService.searchAndConvertWords(chunk, undefined, false);

        for (const cardData of vocabCardsData) {
          // Check if exists
          const existing = await this.prisma.vocabCard.findFirst({
            where: {
              OR: [
                { kanji: cardData.kanji, kana: cardData.kana },
                { kana: cardData.kana, meaning: cardData.meaning } // Fallback check
              ]
            }
          });

          if (existing) {
            results.skipped++;
            continue;
          }

          // Create vocab card
          const createdCard = await this.prisma.vocabCard.create({
            data: {
              kanji: cardData.kanji,
              kana: cardData.kana,
              romaji: cardData.romaji,
              meaning: cardData.meaning,
              jlptLevel: targetLevel, // Force the requested level
              topic: cardData.topic,
              imageUrl: cardData.imageUrl,
              audioUrl: cardData.audioUrl,
            },
          });

          // Link Kanji if present
          if (cardData.kanji) {
            const uniqueChars = new Set(cardData.kanji.split(''));
            for (const char of uniqueChars) {
              // Find kanji in DB
              const kanjiRecord = await this.prisma.kanji.findUnique({
                where: { character: char },
              });

              if (kanjiRecord) {
                // Create relation
                await this.prisma.vocabKanjiRelation.create({
                  data: {
                    vocabCardId: createdCard.id,
                    kanjiId: kanjiRecord.id,
                  },
                }).catch(() => { }); // Ignore duplicate relation errors
              }
            }
          }

          results.created++;
        }
      } catch (error: any) {
        const errorMsg = `Failed to process chunk starting at index ${i}: ${error.message}`;
        this.logger.error(errorMsg);
        results.errors.push(errorMsg);
      }

      // Small delay between chunks
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    this.logger.log(`${targetLevel} Vocab seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);
    return results;
  }
}




