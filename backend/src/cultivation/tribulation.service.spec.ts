import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { TribulationService } from './tribulation.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TribulationService', () => {
  let service: TribulationService;
  let prisma: PrismaService;

  const mockPrismaService = {
    userCultivation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    cultivationRealm: {
      findFirst: jest.fn(),
    },
    tribulationTest: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    vocabCard: {
      findMany: jest.fn(),
    },
    kanji: {
      findMany: jest.fn(),
    },
    user: {
      update: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TribulationService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TribulationService>(TribulationService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('checkTribulationRequired', () => {
    it('should return required when user is at Đỉnh Phong', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        subLevel: 4, // Đỉnh Phong
        tribulationStatus: 'none',
        realm: { id: 1, level: 2, nameVi: 'Luyện Khí' },
      };

      const mockNextRealm = {
        id: 2,
        level: 3,
        nameVi: 'Trúc Cơ',
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);
      mockPrismaService.cultivationRealm.findFirst.mockResolvedValue(mockNextRealm);

      const result = await service.checkTribulationRequired(1);

      expect(result.required).toBe(true);
      expect(result.jlptLevel).toBeDefined();
      expect(result.deadline).toBeInstanceOf(Date);
    });

    it('should return not required when not at Đỉnh Phong', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        subLevel: 2, // Not Đỉnh Phong
        tribulationStatus: 'none',
        realm: { id: 1, level: 2 },
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);

      const result = await service.checkTribulationRequired(1);

      expect(result.required).toBe(false);
    });

    it('should return not required when already in tribulation', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        subLevel: 4,
        tribulationStatus: 'pending', // Already in tribulation
        realm: { id: 1, level: 2 },
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);

      const result = await service.checkTribulationRequired(1);

      expect(result.required).toBe(false);
    });
  });

  describe('startTribulationTest', () => {
    it('should create tribulation test when conditions met', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        subLevel: 4,
        tribulationStatus: 'pending', // Must be pending to start test
        isAccountLocked: false,
        realm: { id: 1, level: 2 },
      };

      const mockNextRealm = {
        id: 2,
        level: 3,
        tribulationJlptLevel: 'N5',
        tribulationQuestions: 10,
        tribulationPassScore: 60,
        tribulationTimeLimit: 20,
      };

      const mockTribulation = {
        id: 1,
        userCultivationId: 1,
        status: 'in_progress',
        realm: mockNextRealm,
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);
      mockPrismaService.cultivationRealm.findFirst.mockResolvedValue(mockNextRealm);
      mockPrismaService.tribulationTest.findFirst.mockResolvedValue(null); // No existing test
      mockPrismaService.tribulationTest.create.mockResolvedValue(mockTribulation);
      mockPrismaService.vocabCard.findMany.mockResolvedValue([]);
      mockPrismaService.kanji.findMany.mockResolvedValue([]);
      mockPrismaService.userCultivation.update.mockResolvedValue({
        ...mockCultivation,
        tribulationStatus: 'in_progress',
      });

      const result = await service.startTribulationTest(1);

      expect(mockPrismaService.tribulationTest.create).toHaveBeenCalled();
      expect(mockPrismaService.userCultivation.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: {
          tribulationStatus: 'in_progress',
          tribulationAttempts: { increment: 1 },
          lastTribulationAt: expect.any(Date),
        },
      });
      expect(result).toBeDefined();
    });

    it('should throw BadRequestException when not pending', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        subLevel: 4,
        tribulationStatus: 'none', // Not pending
        isAccountLocked: false,
        realm: { id: 1, level: 2 },
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);

      await expect(service.startTribulationTest(1)).rejects.toThrow(BadRequestException);
    });
  });

  describe('completeTribulation', () => {
    it('should advance realm when passed', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        realmId: 2,
        cultivationExp: 1000,
        realm: { id: 2, level: 2, nameVi: 'Luyện Khí' },
      };

      const mockTest = {
        id: 1,
        userCultivationId: 1,
        status: 'in_progress',
        questionCount: 10,
        correctAnswers: 7,
        passingScore: 60,
        realmId: 3,
        realm: { id: 3, level: 3, nameVi: 'Trúc Cơ' },
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);
      mockPrismaService.tribulationTest.findFirst.mockResolvedValue(mockTest);
      mockPrismaService.tribulationTest.findUnique.mockResolvedValue(mockTest);
      mockPrismaService.tribulationTest.update.mockResolvedValue({
        ...mockTest,
        status: 'passed',
        score: 70,
      });
      mockPrismaService.userCultivation.update.mockResolvedValue({
        ...mockCultivation,
        realmId: 3,
        subLevel: 1,
        tribulationStatus: 'none',
      });

      const result = await service.completeTribulation(1, 1);

      expect(mockPrismaService.tribulationTest.update).toHaveBeenCalled();
      expect(mockPrismaService.userCultivation.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: expect.objectContaining({
          realmId: 3,
          subLevel: 1,
          tribulationStatus: 'none',
        }),
      });
      expect(result.success).toBe(true);
    });

    it('should apply penalty when failed', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        realmId: 2,
        cultivationExp: 10000,
        realm: { id: 2, level: 2, nameVi: 'Luyện Khí' },
      };

      const mockTest = {
        id: 1,
        userCultivationId: 1,
        status: 'in_progress',
        questionCount: 10,
        correctAnswers: 5,
        passingScore: 60,
        realmId: 3,
        realm: { id: 3, level: 3 },
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);
      mockPrismaService.tribulationTest.findFirst.mockResolvedValue(mockTest);
      mockPrismaService.tribulationTest.findUnique.mockResolvedValue(mockTest);
      mockPrismaService.tribulationTest.update.mockResolvedValue({
        ...mockTest,
        status: 'failed',
        score: 50,
      });
      mockPrismaService.userCultivation.update.mockResolvedValue({
        ...mockCultivation,
        cultivationExp: 9000, // 10% penalty
      });

      const result = await service.completeTribulation(1, 1);

      expect(result.success).toBe(false);
      expect(mockPrismaService.userCultivation.update).toHaveBeenCalledWith({
        where: { userId: 1 },
        data: expect.objectContaining({
          cultivationExp: expect.any(Number),
        }),
      });
    });
  });
});

