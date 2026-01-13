import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { N5_KANJI_LIST, N4_KANJI_LIST, KanjiData } from '../japanese-api/kanji-lists';
import { MASTERY_INCREMENT } from '../common/constants';
import { clampMasteryScore, calculateNextReviewDate } from '../common/helpers';

@Injectable()
export class KanjiService {
  private readonly logger = new Logger(KanjiService.name);

  constructor(private prisma: PrismaService) { }

  async findAll(jlptLevel?: string, grade?: number) {
    const where: any = {};
    if (jlptLevel) where.jlptLevel = jlptLevel;
    if (grade) where.grade = grade;

    return this.prisma.kanji.findMany({
      where,
      orderBy: [
        { grade: 'asc' },
        { strokeCount: 'asc' },
        { character: 'asc' },
      ],
    });
  }

  async findOne(id: number) {
    const kanji = await this.prisma.kanji.findUnique({
      where: { id },
      include: {
        vocabRelations: {
          include: {
            vocabCard: true,
          },
        },
      },
    });

    if (!kanji) {
      throw new NotFoundException(`Kanji with ID ${id} not found`);
    }

    return kanji;
  }

  async findByCharacter(character: string) {
    const kanji = await this.prisma.kanji.findUnique({
      where: { character },
      include: {
        vocabRelations: {
          include: {
            vocabCard: true,
          },
        },
      },
    });

    if (!kanji) {
      throw new NotFoundException(`Kanji "${character}" not found`);
    }

    return kanji;
  }

  async create(data: {
    character: string;
    meaning: string;
    meaningVi?: string;
    onYomi?: string;
    kunYomi?: string;
    strokeCount: number;
    jlptLevel: string;
    grade?: number;
    frequency?: number;
    imageUrl?: string;
    strokeOrder?: string;
    radicals?: string;
    examples?: string;
  }) {
    return this.prisma.kanji.create({
      data,
    });
  }

  async update(id: number, data: Partial<{
    meaning: string;
    meaningVi: string;
    onYomi: string;
    kunYomi: string;
    strokeCount: number;
    jlptLevel: string;
    grade: number;
    frequency: number;
    imageUrl: string;
    strokeOrder: string;
    radicals: string;
    examples: string;
  }>) {
    const kanji = await this.findOne(id);

    return this.prisma.kanji.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    const kanji = await this.findOne(id);

    return this.prisma.kanji.delete({
      where: { id },
    });
  }

  async seedN5Kanji() {
    this.logger.log('Starting N5 Kanji seeding...');

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const kanjiData of N5_KANJI_LIST) {
      try {
        const existing = await this.prisma.kanji.findUnique({
          where: { character: kanjiData.character },
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        const examplesJson = kanjiData.examples
          ? JSON.stringify(kanjiData.examples)
          : null;

        await this.prisma.kanji.create({
          data: {
            character: kanjiData.character,
            meaning: kanjiData.meaning,
            meaningVi: kanjiData.meaningVi,
            onYomi: kanjiData.onYomi,
            kunYomi: kanjiData.kunYomi,
            strokeCount: kanjiData.strokeCount,
            jlptLevel: 'N5',
            grade: kanjiData.grade,
            examples: examplesJson,
          },
        });

        results.created++;
      } catch (error: any) {
        const errorMsg = `Failed to seed kanji "${kanjiData.character}": ${error.message}`;
        this.logger.error(errorMsg);
        results.errors.push(errorMsg);
      }
    }

    this.logger.log(`N5 Kanji seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);

    return results;
  }

  async seedData(level: string) {
    const validLevels = ['N5', 'N4'];
    if (!validLevels.includes(level.toUpperCase())) {
      throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
    }

    const targetLevel = level.toUpperCase();
    const listToSeed = targetLevel === 'N5' ? N5_KANJI_LIST : N4_KANJI_LIST;

    this.logger.log(`Starting ${targetLevel} Kanji seeding...`);

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const kanjiData of listToSeed) {
      try {
        const existing = await this.prisma.kanji.findUnique({
          where: { character: kanjiData.character },
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        const examplesJson = kanjiData.examples
          ? JSON.stringify(kanjiData.examples)
          : null;

        await this.prisma.kanji.create({
          data: {
            character: kanjiData.character,
            meaning: kanjiData.meaning,
            meaningVi: kanjiData.meaningVi,
            onYomi: kanjiData.onYomi,
            kunYomi: kanjiData.kunYomi,
            strokeCount: kanjiData.strokeCount,
            jlptLevel: targetLevel,
            grade: kanjiData.grade,
            examples: examplesJson,
          },
        });

        results.created++;
      } catch (error: any) {
        const errorMsg = `Failed to seed kanji "${kanjiData.character}": ${error.message}`;
        this.logger.error(errorMsg);
        results.errors.push(errorMsg);
      }
    }

    this.logger.log(`${targetLevel} Kanji seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);

    return results;
  }

  async getStudyProgress(userId: number, kanjiId?: number) {
    const where: any = { userId };
    if (kanjiId) where.kanjiId = kanjiId;

    return this.prisma.kanjiStudyProgress.findMany({
      where,
      include: {
        kanji: true,
      },
      orderBy: {
        nextReviewDate: 'asc',
      },
    });
  }

  async updateStudyProgress(
    userId: number,
    kanjiId: number,
    isCorrect: boolean,
  ) {
    const existing = await this.prisma.kanjiStudyProgress.findUnique({
      where: {
        userId_kanjiId: {
          userId,
          kanjiId,
        },
      },
    });

    // Calculate mastery score
    const masteryScore = existing
      ? clampMasteryScore(
        existing.masteryScore + (isCorrect ? MASTERY_INCREMENT.KANJI_CORRECT : MASTERY_INCREMENT.KANJI_INCORRECT),
      )
      : isCorrect ? MASTERY_INCREMENT.KANJI_CORRECT : 0;

    // Use spaced repetition for next review date
    const nextReviewDate = calculateNextReviewDate(masteryScore);

    if (existing) {
      return this.prisma.kanjiStudyProgress.update({
        where: {
          userId_kanjiId: {
            userId,
            kanjiId,
          },
        },
        data: {
          masteryScore,
          nextReviewDate,
          reviewCount: existing.reviewCount + 1,
          correctCount: isCorrect
            ? existing.correctCount + 1
            : existing.correctCount,
          incorrectCount: isCorrect
            ? existing.incorrectCount
            : existing.incorrectCount + 1,
        },
      });
    } else {
      return this.prisma.kanjiStudyProgress.create({
        data: {
          userId,
          kanjiId,
          masteryScore,
          nextReviewDate,
          reviewCount: 1,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: isCorrect ? 0 : 1,
        },
      });
    }
  }
}
