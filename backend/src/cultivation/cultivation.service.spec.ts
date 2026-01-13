import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CultivationService } from './cultivation.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CultivationService', () => {
  let service: CultivationService;
  let prisma: PrismaService;

  const mockPrismaService = {
    cultivationRealm: {
      count: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    userCultivation: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CultivationService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CultivationService>(CultivationService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllRealms', () => {
    it('should return all realms ordered by level', async () => {
      const mockRealms = [
        { id: 1, level: 1, name: 'Mortal' },
        { id: 2, level: 2, name: 'Qi Refining' },
      ];

      mockPrismaService.cultivationRealm.findMany.mockResolvedValue(mockRealms);

      const result = await service.getAllRealms();

      expect(mockPrismaService.cultivationRealm.findMany).toHaveBeenCalledWith({
        orderBy: { level: 'asc' },
      });
      expect(result).toEqual(mockRealms);
    });
  });

  describe('getOrCreateCultivation', () => {
    it('should return existing cultivation with realm', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        realmId: 1,
        cultivationExp: 1000,
        subLevel: 1,
        realm: { id: 1, name: 'Mortal', level: 1 },
        activeTechnique: null,
        learnedTechniques: [],
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);

      const result = await service.getOrCreateCultivation(1);

      expect(mockPrismaService.userCultivation.findUnique).toHaveBeenCalledWith({
        where: { userId: 1 },
        include: {
          realm: true,
          activeTechnique: true,
          learnedTechniques: {
            include: { technique: true },
          },
        },
      });
      expect(result).toBeDefined();
    });

    it('should create cultivation when not exists', async () => {
      const mockRealm = { id: 1, level: 1, name: 'Mortal' };
      const mockCultivation = {
        id: 1,
        userId: 1,
        realmId: 1,
        subLevel: 1,
        powerLevel: 100,
        realm: mockRealm,
        activeTechnique: null,
        learnedTechniques: [],
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(null);
      mockPrismaService.cultivationRealm.findFirst.mockResolvedValue(mockRealm);
      mockPrismaService.userCultivation.create.mockResolvedValue(mockCultivation);

      const result = await service.getOrCreateCultivation(1);

      expect(mockPrismaService.userCultivation.create).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });


  describe('addCultivationExp', () => {
    it('should add exp to user cultivation', async () => {
      const mockCultivation = {
        id: 1,
        userId: 1,
        realmId: 1,
        cultivationExp: 1000,
        totalCultivationExp: 1000,
        subLevel: 1,
        realm: { level: 1, requiredExp: 4000, expMultiplier: 1.0 },
        activeTechnique: null,
        learnedTechniques: [],
      };

      mockPrismaService.userCultivation.findUnique.mockResolvedValue(mockCultivation);
      mockPrismaService.userCultivation.update.mockResolvedValue({
        ...mockCultivation,
        cultivationExp: 1500,
      });

      const result = await service.addCultivationExp(1, 500);

      expect(result.expGained).toBe(500);
      expect(result.newExp).toBeGreaterThan(1000);
    });
  });
});

