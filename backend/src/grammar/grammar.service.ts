import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { N5_GRAMMAR_LIST, N4_GRAMMAR_LIST, GrammarData } from '../japanese-api/grammar-lists';
import { MASTERY_INCREMENT } from '../common/constants';
import { clampMasteryScore, calculateNextReviewDate } from '../common/helpers';

@Injectable()
export class GrammarService {
  private readonly logger = new Logger(GrammarService.name);

  constructor(private prisma: PrismaService) { }

  async findAll(jlptLevel?: string, category?: string) {
    const where: any = {};
    if (jlptLevel) where.jlptLevel = jlptLevel;
    if (category) where.category = category;

    return this.prisma.grammar.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { structure: 'asc' },
      ],
    });
  }

  async findOne(id: number) {
    const grammar = await this.prisma.grammar.findUnique({
      where: { id },
    });

    if (!grammar) {
      throw new NotFoundException(`Grammar with ID ${id} not found`);
    }

    return grammar;
  }

  async findByStructure(structure: string) {
    const grammar = await this.prisma.grammar.findFirst({
      where: { structure },
    });

    if (!grammar) {
      throw new NotFoundException(`Grammar structure "${structure}" not found`);
    }

    return grammar;
  }

  async create(data: {
    structure: string;
    meaning: string;
    meaningVi?: string;
    explanation?: string;
    explanationVi?: string;
    jlptLevel: string;
    category?: string;
    usage?: string;
    usageVi?: string;
    examples: string; // JSON string
    notes?: string;
    notesVi?: string;
    imageUrl?: string;
  }) {
    return this.prisma.grammar.create({
      data,
    });
  }

  async update(id: number, data: Partial<{
    meaning: string;
    meaningVi: string;
    explanation: string;
    explanationVi: string;
    jlptLevel: string;
    category: string;
    usage: string;
    usageVi: string;
    examples: string;
    notes: string;
    notesVi: string;
    imageUrl: string;
  }>) {
    const grammar = await this.findOne(id);

    return this.prisma.grammar.update({
      where: { id },
      data,
    });
  }

  async delete(id: number) {
    const grammar = await this.findOne(id);

    return this.prisma.grammar.delete({
      where: { id },
    });
  }

  async seedN5Grammar() {
    this.logger.log('Starting N5 Grammar seeding...');

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const grammarData of N5_GRAMMAR_LIST) {
      try {
        const existing = await this.prisma.grammar.findFirst({
          where: { structure: grammarData.structure },
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        const examplesJson = JSON.stringify(grammarData.examples);

        await this.prisma.grammar.create({
          data: {
            structure: grammarData.structure,
            meaning: grammarData.meaning,
            meaningVi: grammarData.meaningVi,
            explanation: grammarData.explanation,
            explanationVi: grammarData.explanationVi,
            jlptLevel: 'N5',
            category: grammarData.category,
            usage: grammarData.usage,
            usageVi: grammarData.usageVi,
            examples: examplesJson,
            notes: grammarData.notes,
            notesVi: grammarData.notesVi,
          },
        });

        results.created++;
      } catch (error: any) {
        const errorMsg = `Failed to seed grammar "${grammarData.structure}": ${error.message}`;
        this.logger.error(errorMsg);
        results.errors.push(errorMsg);
      }
    }

    this.logger.log(`N5 Grammar seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);

    return results;
  }

  async seedData(level: string) {
    const validLevels = ['N5', 'N4'];
    if (!validLevels.includes(level.toUpperCase())) {
      throw new Error(`Invalid JLPT level: ${level}. Supported levels: ${validLevels.join(', ')}`);
    }

    const targetLevel = level.toUpperCase();
    const listToSeed = targetLevel === 'N5' ? N5_GRAMMAR_LIST : N4_GRAMMAR_LIST;

    this.logger.log(`Starting ${targetLevel} Grammar seeding...`);

    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const grammarData of listToSeed) {
      try {
        const existing = await this.prisma.grammar.findFirst({
          where: { structure: grammarData.structure },
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        const examplesJson = JSON.stringify(grammarData.examples);

        await this.prisma.grammar.create({
          data: {
            structure: grammarData.structure,
            meaning: grammarData.meaning,
            meaningVi: grammarData.meaningVi,
            explanation: grammarData.explanation,
            explanationVi: grammarData.explanationVi,
            jlptLevel: targetLevel,
            category: grammarData.category,
            usage: grammarData.usage,
            usageVi: grammarData.usageVi,
            examples: examplesJson,
            notes: grammarData.notes,
            notesVi: grammarData.notesVi,
          },
        });

        results.created++;
      } catch (error: any) {
        const errorMsg = `Failed to seed grammar "${grammarData.structure}": ${error.message}`;
        this.logger.error(errorMsg);
        results.errors.push(errorMsg);
      }
    }

    this.logger.log(`${targetLevel} Grammar seeding completed: ${results.created} created, ${results.skipped} skipped, ${results.errors.length} errors`);

    return results;
  }

  async getStudyProgress(userId: number, grammarId?: number) {
    const where: any = { userId };
    if (grammarId) where.grammarId = grammarId;

    return this.prisma.grammarStudyProgress.findMany({
      where,
      include: {
        grammar: true,
      },
      orderBy: {
        nextReviewDate: 'asc',
      },
    });
  }

  async updateStudyProgress(
    userId: number,
    grammarId: number,
    isCorrect: boolean,
  ) {
    const existing = await this.prisma.grammarStudyProgress.findUnique({
      where: {
        userId_grammarId: {
          userId,
          grammarId,
        },
      },
    });

    const now = new Date();
    // Calculate mastery score first
    const masteryScore = existing
      ? clampMasteryScore(
        existing.masteryScore + (isCorrect ? MASTERY_INCREMENT.GRAMMAR_CORRECT : MASTERY_INCREMENT.GRAMMAR_INCORRECT),
      )
      : isCorrect ? MASTERY_INCREMENT.GRAMMAR_CORRECT : 0;

    // Use spaced repetition for next review date
    const nextReviewDate = calculateNextReviewDate(masteryScore);

    if (existing) {
      return this.prisma.grammarStudyProgress.update({
        where: {
          userId_grammarId: {
            userId,
            grammarId,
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
      return this.prisma.grammarStudyProgress.create({
        data: {
          userId,
          grammarId,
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
