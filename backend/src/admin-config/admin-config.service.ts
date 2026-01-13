import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminConfigService {
  constructor(private prisma: PrismaService) {}

  async getConfig(key: string): Promise<string | null> {
    const config = await this.prisma.adminConfig.findUnique({
      where: { key },
    });
    return config?.value || null;
  }

  async setConfig(key: string, value: string, description?: string) {
    return this.prisma.adminConfig.upsert({
      where: { key },
      update: { value, description },
      create: { key, value, description },
    });
  }

  async getAllConfigs() {
    return this.prisma.adminConfig.findMany({
      orderBy: { key: 'asc' },
    });
  }

  async getFreePkAttemptsLimit(): Promise<number> {
    const value = await this.getConfig('free_pk_attempts_limit');
    return value ? parseInt(value, 10) : 3; // Default 3
  }

  async setFreePkAttemptsLimit(limit: number) {
    return this.setConfig(
      'free_pk_attempts_limit',
      limit.toString(),
      'Maximum number of free PK attempts for free users',
    );
  }

  async resetFreeUserAttempts() {
    // Reset all free users' attempts to the limit
    const limit = await this.getFreePkAttemptsLimit();
    await this.prisma.user.updateMany({
      where: {
        isPremium: false,
        vipLevel: 0,
      },
      data: {
        freePkAttempts: limit,
      },
    });
    return { message: `Reset ${limit} attempts for all free users` };
  }
}




