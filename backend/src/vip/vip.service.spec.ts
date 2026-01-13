import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { VipService, VIP_PLANS } from './vip.service';
import { PrismaService } from '../prisma/prisma.service';

describe('VipService', () => {
  let service: VipService;
  let prisma: PrismaService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    vipPayment: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VipService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<VipService>(VipService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getVipPlans', () => {
    it('should return all VIP plans', () => {
      const plans = service.getVipPlans();
      expect(plans).toHaveLength(3);
      expect(plans).toContainEqual(VIP_PLANS.monthly);
      expect(plans).toContainEqual(VIP_PLANS.yearly);
      expect(plans).toContainEqual(VIP_PLANS.lifetime);
    });
  });

  describe('getVipPlan', () => {
    it('should return plan when valid planId', () => {
      const plan = service.getVipPlan('monthly');
      expect(plan).toEqual(VIP_PLANS.monthly);
    });

    it('should throw BadRequestException when invalid planId', () => {
      expect(() => service.getVipPlan('invalid')).toThrow(BadRequestException);
    });
  });

  describe('checkVipStatus', () => {
    it('should return VIP status when user has active VIP', async () => {
      const mockUser = {
        id: 1,
        isVip: true,
        vipExpiresAt: new Date(Date.now() + 86400000), // tomorrow
        vipPlan: 'monthly',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.checkVipStatus(1);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        select: {
          isVip: true,
          vipExpiresAt: true,
          vipPlan: true,
        },
      });
      expect(result.isVip).toBe(true);
      expect(result.vipPlan).toBe('monthly');
      expect(result.daysRemaining).toBeGreaterThan(0);
    });

    it('should return non-VIP status when user has no VIP', async () => {
      const mockUser = {
        id: 1,
        isVip: false,
        vipExpiresAt: null,
        vipPlan: null,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.checkVipStatus(1);

      expect(result.isVip).toBe(false);
      expect(result.vipExpiresAt).toBeNull();
      expect(result.vipPlan).toBeNull();
    });

    it('should throw NotFoundException when user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.checkVipStatus(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('activateVip', () => {
    it('should activate VIP for user', async () => {
      const mockUser = {
        id: 1,
        isVip: false,
        vipExpiresAt: null,
      };

      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.vipPayment.create.mockResolvedValue({
        id: 1,
        userId: 1,
        plan: 'monthly',
        amount: 999,
        status: 'completed',
      });
      mockPrismaService.user.update.mockResolvedValue({
        ...mockUser,
        isVip: true,
        vipLevel: 1,
        vipExpiresAt: expect.any(Date),
        vipPlan: 'monthly',
      });

      await service.activateVip(1, 'monthly');

      expect(mockPrismaService.vipPayment.create).toHaveBeenCalled();
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          isVip: true,
          vipLevel: 1,
          vipExpiresAt: expect.any(Date),
          vipPlan: 'monthly',
          isPremium: true,
          premiumUntil: expect.any(Date),
        },
      });
    });
  });
});

