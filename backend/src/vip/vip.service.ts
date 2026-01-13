import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

export interface VipPlan {
  id: string;
  name: string;
  duration: number; // days
  price: number; // in cents
  priceDisplay: string; // "$9.99"
  features: string[];
}

export const VIP_PLANS: Record<string, VipPlan> = {
  monthly: {
    id: 'monthly',
    name: 'VIP Monthly',
    duration: 30,
    price: 250000, // 250,000 VND
    priceDisplay: '250.000đ',
    features: [
      'Unlimited energy',
      'Unlock all Japamons',
      'Priority support',
      'Advanced statistics',
      'Ad-free experience',
      'Exclusive VIP badge',
    ],
  },
  yearly: {
    id: 'yearly',
    name: 'VIP Yearly',
    duration: 365,
    price: 2500000, // 2,500,000 VND (Save 2 months)
    priceDisplay: '2.500.000đ',
    features: [
      'All monthly features',
      'Save 17% vs monthly',
      'Early access to new features',
      'Exclusive yearly badge',
    ],
  },
  lifetime: {
    id: 'lifetime',
    name: 'VIP Lifetime',
    duration: 99999, // ~274 years (effectively lifetime)
    price: 12500000, // 12,500,000 VND
    priceDisplay: '12.500.000đ',
    features: [
      'All yearly features',
      'Lifetime access',
      'No recurring payments',
      'Exclusive lifetime badge',
      'VIP support forever',
    ],
  },
};

@Injectable()
export class VipService {
  private readonly logger = new Logger(VipService.name);

  constructor(private prisma: PrismaService) { }

  /**
   * Get all available VIP plans
   */
  getVipPlans(): VipPlan[] {
    return Object.values(VIP_PLANS);
  }

  /**
   * Get VIP plan by ID
   */
  getVipPlan(planId: string): VipPlan {
    const plan = VIP_PLANS[planId];
    if (!plan) {
      throw new BadRequestException(`Invalid VIP plan: ${planId}`);
    }
    return plan;
  }

  /**
   * Check if user has active VIP
   */
  async checkVipStatus(userId: number): Promise<{
    isVip: boolean;
    vipExpiresAt: Date | null;
    vipPlan: string | null;
    daysRemaining: number | null;
  }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        isVip: true,
        vipExpiresAt: true,
        vipPlan: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if VIP is expired
    if (user.isVip && user.vipExpiresAt) {
      const now = new Date();
      if (user.vipExpiresAt < now) {
        // VIP expired, update status
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            isVip: false,
            vipLevel: 0,
            vipExpiresAt: null,
            vipPlan: null,
          },
        });

        return {
          isVip: false,
          vipExpiresAt: null,
          vipPlan: null,
          daysRemaining: null,
        };
      }

      // Calculate days remaining
      const daysRemaining = Math.ceil(
        (user.vipExpiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );

      return {
        isVip: true,
        vipExpiresAt: user.vipExpiresAt,
        vipPlan: user.vipPlan,
        daysRemaining,
      };
    }

    return {
      isVip: user.isVip || false,
      vipExpiresAt: user.vipExpiresAt,
      vipPlan: user.vipPlan,
      daysRemaining: null,
    };
  }

  /**
   * Activate VIP for user
   */
  async activateVip(
    userId: number,
    planId: string,
    paymentId?: string,
    paymentMethod: string = 'mock',
  ): Promise<{
    isVip: boolean;
    vipExpiresAt: Date;
    vipPlan: string;
  }> {
    const plan = this.getVipPlan(planId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate expiration date
    const now = new Date();
    let expiresAt: Date;

    if (planId === 'lifetime') {
      // Set to far future (effectively lifetime)
      expiresAt = new Date(now.getTime() + 99999 * 24 * 60 * 60 * 1000);
    } else {
      // If user already has VIP, extend from current expiration
      if (user.isVip && user.vipExpiresAt && user.vipExpiresAt > now) {
        expiresAt = new Date(user.vipExpiresAt.getTime() + plan.duration * 24 * 60 * 60 * 1000);
      } else {
        // New VIP or expired, start from now
        expiresAt = new Date(now.getTime() + plan.duration * 24 * 60 * 60 * 1000);
      }
    }

    // Create payment record
    const payment = await this.prisma.vipPayment.create({
      data: {
        userId,
        plan: planId,
        amount: plan.price,
        currency: 'usd',
        paymentMethod,
        paymentId: paymentId || `mock_${Date.now()}`,
        status: 'completed',
        vipExpiresAt: expiresAt,
      },
    });

    // Update user VIP status (Consolidated with Premium)
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        isVip: true,
        vipLevel: 1,
        vipExpiresAt: expiresAt,
        vipPlan: planId,
        // BACKWARD COMPATIBILITY: Sync with Premium fields
        isPremium: true,
        premiumUntil: expiresAt,
      },
    });

    this.logger.log(`VIP activated for user ${userId}, plan: ${planId}, expires: ${expiresAt}`);

    return {
      isVip: updatedUser.isVip,
      vipExpiresAt: updatedUser.vipExpiresAt!,
      vipPlan: updatedUser.vipPlan!,
    };
  }

  /**
   * Get user's VIP payment history
   */
  async getPaymentHistory(userId: number) {
    return this.prisma.vipPayment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get VIP benefits for user
   */
  async getVipBenefits(userId: number): Promise<{
    hasVip: boolean;
    benefits: string[];
    currentPlan: string | null;
  }> {
    const status = await this.checkVipStatus(userId);

    if (!status.isVip) {
      return {
        hasVip: false,
        benefits: [],
        currentPlan: null,
      };
    }

    const plan = status.vipPlan ? VIP_PLANS[status.vipPlan] : null;
    const benefits = plan ? plan.features : [];

    return {
      hasVip: true,
      benefits,
      currentPlan: status.vipPlan,
    };
  }

  /**
   * Cancel VIP (admin only or user request)
   */
  async cancelVip(userId: number): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isVip: false,
        vipLevel: 0,
        vipExpiresAt: null,
        vipPlan: null,
        // Sync Premium
        isPremium: false,
        premiumUntil: null,
      },
    });

    this.logger.log(`VIP cancelled for user ${userId}`);
  }

  /**
   * Check and update expired VIPs (cron job - runs every hour)
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkExpiredVips(): Promise<number> {
    const now = new Date();
    const expiredUsers = await this.prisma.user.findMany({
      where: {
        isVip: true,
        vipExpiresAt: {
          lt: now,
        },
      },
    });

    if (expiredUsers.length > 0) {
      await this.prisma.user.updateMany({
        where: {
          id: { in: expiredUsers.map((u) => u.id) },
        },
        data: {
          isVip: false,
          vipLevel: 0,
          vipExpiresAt: null,
          vipPlan: null,
          // Sync Premium
          isPremium: false,
          premiumUntil: null,
        },
      });

      this.logger.log(`Expired VIP for ${expiredUsers.length} users`);
    }

    return expiredUsers.length;
  }
}
