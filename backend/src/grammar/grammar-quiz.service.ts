import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GrammarService } from './grammar.service';

export interface GrammarQuestion {
  id: number;
  grammarId: number;
  type: 'structure' | 'meaning' | 'usage' | 'complete';
  question: string;
  questionVi?: string;
  options?: { text: string; isCorrect: boolean }[];
  correctAnswer: string;
  grammar: {
    structure: string;
    meaning: string;
    meaningVi?: string;
    explanation?: string;
    explanationVi?: string;
    examples: any[];
  };
}

@Injectable()
export class GrammarQuizService {
  private readonly logger = new Logger(GrammarQuizService.name);

  constructor(
    private prisma: PrismaService,
    private grammarService: GrammarService,
  ) {}

  /**
   * Generate quiz questions for Grammar
   */
  async generateQuiz(
    userId: number,
    jlptLevel: string = 'N5',
    questionCount: number = 10,
    questionTypes?: ('structure' | 'meaning' | 'usage' | 'complete')[],
  ): Promise<GrammarQuestion[]> {
    // Get grammar based on user's study progress
    const studyProgress = await this.prisma.grammarStudyProgress.findMany({
      where: { userId },
      include: { grammar: true },
      orderBy: { nextReviewDate: 'asc' },
      take: 50,
    });

    // If user hasn't studied much grammar, get random N5 grammar
    let grammarList;
    if (studyProgress.length < questionCount) {
      grammarList = await this.prisma.grammar.findMany({
        where: { jlptLevel },
        take: questionCount * 2,
      });
    } else {
      grammarList = studyProgress.map((sp) => sp.grammar);
    }

    // Shuffle and take needed amount
    const shuffled = grammarList.sort(() => Math.random() - 0.5);
    const selectedGrammar = shuffled.slice(0, questionCount);

    const types = questionTypes || ['structure', 'meaning', 'usage', 'complete'];
    const questions: GrammarQuestion[] = [];

    for (let i = 0; i < selectedGrammar.length; i++) {
      const grammar = selectedGrammar[i];
      const type = types[i % types.length];

      let question: GrammarQuestion;

      try {
        switch (type) {
          case 'structure':
            question = await this.generateStructureQuestion(grammar, grammarList);
            break;
          case 'meaning':
            question = await this.generateMeaningQuestion(grammar, grammarList);
            break;
          case 'usage':
            question = await this.generateUsageQuestion(grammar, grammarList);
            break;
          case 'complete':
            question = await this.generateCompleteQuestion(grammar, grammarList);
            break;
          default:
            question = await this.generateMeaningQuestion(grammar, grammarList);
        }
        questions.push(question);
      } catch (error) {
        this.logger.warn(`Failed to generate question for grammar ${grammar.id}: ${error.message}`);
      }
    }

    return questions;
  }

  /**
   * Question Type 1: Show meaning, ask for structure
   */
  private async generateStructureQuestion(
    grammar: any,
    allGrammar: any[],
  ): Promise<GrammarQuestion> {
    const wrongGrammar = allGrammar
      .filter((g) => g.id !== grammar.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: grammar.structure, isCorrect: true },
      ...wrongGrammar.map((g) => ({
        text: g.structure,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    const examples = this.parseExamples(grammar.examples);

    return {
      id: Date.now() + Math.random(),
      grammarId: grammar.id,
      type: 'structure',
      question: `Cấu trúc ngữ pháp nào có nghĩa là "${grammar.meaningVi || grammar.meaning}"?`,
      questionVi: `Cấu trúc ngữ pháp nào có nghĩa là "${grammar.meaningVi || grammar.meaning}"?`,
      options,
      correctAnswer: grammar.structure,
      grammar: {
        structure: grammar.structure,
        meaning: grammar.meaning,
        meaningVi: grammar.meaningVi,
        explanation: grammar.explanation,
        explanationVi: grammar.explanationVi,
        examples,
      },
    };
  }

  /**
   * Question Type 2: Show structure, ask for meaning
   */
  private async generateMeaningQuestion(
    grammar: any,
    allGrammar: any[],
  ): Promise<GrammarQuestion> {
    const wrongGrammar = allGrammar
      .filter((g) => g.id !== grammar.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: grammar.meaningVi || grammar.meaning, isCorrect: true },
      ...wrongGrammar.map((g) => ({
        text: g.meaningVi || g.meaning,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    const examples = this.parseExamples(grammar.examples);

    return {
      id: Date.now() + Math.random(),
      grammarId: grammar.id,
      type: 'meaning',
      question: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
      questionVi: `Nghĩa của cấu trúc "${grammar.structure}" là gì?`,
      options,
      correctAnswer: grammar.meaningVi || grammar.meaning,
      grammar: {
        structure: grammar.structure,
        meaning: grammar.meaning,
        meaningVi: grammar.meaningVi,
        explanation: grammar.explanation,
        explanationVi: grammar.explanationVi,
        examples,
      },
    };
  }

  /**
   * Question Type 3: Show example sentence, ask to complete with correct structure
   */
  private async generateUsageQuestion(
    grammar: any,
    allGrammar: any[],
  ): Promise<GrammarQuestion> {
    const examples = this.parseExamples(grammar.examples);
    if (examples.length === 0) {
      return this.generateMeaningQuestion(grammar, allGrammar);
    }

    const example = examples[0];
    // Create incomplete sentence
    const incompleteSentence = example.japanese.replace(
      grammar.structure,
      '______',
    );

    const wrongGrammar = allGrammar
      .filter((g) => g.id !== grammar.id && g.structure)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: grammar.structure, isCorrect: true },
      ...wrongGrammar.map((g) => ({
        text: g.structure,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      grammarId: grammar.id,
      type: 'usage',
      question: `Điền vào chỗ trống: ${incompleteSentence}`,
      questionVi: `Điền vào chỗ trống: ${incompleteSentence}`,
      options,
      correctAnswer: grammar.structure,
      grammar: {
        structure: grammar.structure,
        meaning: grammar.meaning,
        meaningVi: grammar.meaningVi,
        explanation: grammar.explanation,
        explanationVi: grammar.explanationVi,
        examples,
      },
    };
  }

  /**
   * Question Type 4: Show structure and meaning, ask to complete sentence
   */
  private async generateCompleteQuestion(
    grammar: any,
    allGrammar: any[],
  ): Promise<GrammarQuestion> {
    const examples = this.parseExamples(grammar.examples);
    if (examples.length === 0) {
      return this.generateMeaningQuestion(grammar, allGrammar);
    }

    const example = examples[0];
    // Show structure and ask for correct sentence
    const wrongExamples = allGrammar
      .filter((g) => g.id !== grammar.id)
      .map((g) => this.parseExamples(g.examples))
      .flat()
      .filter((e) => e.japanese)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [
      { text: example.japanese, isCorrect: true },
      ...wrongExamples.map((e) => ({
        text: e.japanese,
        isCorrect: false,
      })),
    ].sort(() => Math.random() - 0.5);

    return {
      id: Date.now() + Math.random(),
      grammarId: grammar.id,
      type: 'complete',
      question: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
      questionVi: `Câu nào sử dụng đúng cấu trúc "${grammar.structure}"?`,
      options,
      correctAnswer: example.japanese,
      grammar: {
        structure: grammar.structure,
        meaning: grammar.meaning,
        meaningVi: grammar.meaningVi,
        explanation: grammar.explanation,
        explanationVi: grammar.explanationVi,
        examples,
      },
    };
  }

  /**
   * Submit answer and update study progress
   */
  async submitAnswer(
    userId: number,
    grammarId: number,
    answer: string,
    responseTime: number,
  ) {
    const grammar = await this.prisma.grammar.findUnique({
      where: { id: grammarId },
    });

    if (!grammar) {
      throw new Error('Grammar not found');
    }

    // Check answer (flexible matching)
    const normalizedAnswer = answer.trim().toLowerCase();
    const examples = this.parseExamples(grammar.examples);
    
    const isCorrect =
      normalizedAnswer === grammar.structure.toLowerCase() ||
      normalizedAnswer === (grammar.meaningVi || grammar.meaning).toLowerCase() ||
      examples.some(
        (e) =>
          e.japanese.toLowerCase() === normalizedAnswer ||
          (e.meaningVi || e.meaning).toLowerCase() === normalizedAnswer,
      );

    // Update study progress
    await this.grammarService.updateStudyProgress(userId, grammarId, isCorrect);

    return {
      isCorrect,
      correctAnswer: grammar.structure,
      meaning: grammar.meaningVi || grammar.meaning,
      grammar,
    };
  }

  /**
   * Get practice session with random grammar
   */
  async getPracticeSession(
    userId: number,
    jlptLevel: string = 'N5',
    count: number = 20,
  ) {
    const questions = await this.generateQuiz(userId, jlptLevel, count);
    return {
      sessionId: Date.now(),
      questions,
      totalQuestions: questions.length,
    };
  }

  /**
   * Parse examples JSON string
   */
  private parseExamples(examplesJson: string): any[] {
    try {
      if (typeof examplesJson === 'string') {
        return JSON.parse(examplesJson);
      }
      return Array.isArray(examplesJson) ? examplesJson : [];
    } catch {
      return [];
    }
  }
}
