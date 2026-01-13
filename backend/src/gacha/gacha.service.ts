import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLimitsService } from '../account-limits/account-limits.service';

// Rarity colors and multipliers
const RARITY_CONFIG = {
  common: { color: '#808080', expMultiplier: 1 },
  rare: { color: '#4169E1', expMultiplier: 2 },
  epic: { color: '#9932CC', expMultiplier: 5 },
  legendary: { color: '#FFD700', expMultiplier: 10 },
  mythic: { color: '#FF4500', expMultiplier: 25 },
};

// Default banner
const DEFAULT_BANNER = {
  name: 'Standard Banner',
  nameVi: 'Banner Tiêu Chuẩn',
  description: 'The standard gacha banner with various rewards',
  type: 'standard',
  rates: JSON.stringify({
    common: 0.7,
    rare: 0.2,
    epic: 0.08,
    legendary: 0.02,
  }),
  itemPool: JSON.stringify([
    // Common rewards
    { id: 'gold_100', type: 'currency', rarity: 'common', name: '100 Gold', value: 100 },
    { id: 'gold_200', type: 'currency', rarity: 'common', name: '200 Gold', value: 200 },
    { id: 'exp_50', type: 'exp', rarity: 'common', name: '50 EXP', value: 50 },
    { id: 'energy_20', type: 'energy', rarity: 'common', name: '20 Energy', value: 20 },
    // Rare rewards
    { id: 'gold_500', type: 'currency', rarity: 'rare', name: '500 Gold', value: 500 },
    { id: 'exp_200', type: 'exp', rarity: 'rare', name: '200 EXP', value: 200 },
    { id: 'cultivation_pill_small', type: 'item', rarity: 'rare', name: 'Small Cultivation Pill' },
    // Epic rewards
    { id: 'gold_2000', type: 'currency', rarity: 'epic', name: '2000 Gold', value: 2000 },
    { id: 'cultivation_pill_medium', type: 'item', rarity: 'epic', name: 'Medium Cultivation Pill' },
    { id: 'mystery_box_epic', type: 'box', rarity: 'epic', name: 'Epic Mystery Box' },
    // Legendary rewards
    { id: 'gold_10000', type: 'currency', rarity: 'legendary', name: '10000 Gold', value: 10000 },
    { id: 'japamon_random', type: 'japamon', rarity: 'legendary', name: 'Random Rare Japamon' },
    { id: 'cultivation_pill_large', type: 'item', rarity: 'legendary', name: 'Large Cultivation Pill' },
  ]),
  singlePullCost: 100,
  tenPullCost: 900,
  pullCurrency: 'gold',
  pityCounter: 90,
  softPityStart: 75,
  isActive: true,
};

@Injectable()
export class GachaService {
  constructor(
    private prisma: PrismaService,
    private accountLimitsService: AccountLimitsService,
  ) { }

  // Initialize default banner
  async initializeBanner() {
    const existingBanner = await this.prisma.gachaBanner.count();
    if (existingBanner === 0) {
      await this.prisma.gachaBanner.create({ data: DEFAULT_BANNER });
    }
    return this.prisma.gachaBanner.findMany({ where: { isActive: true } });
  }

  // Get active banners
  async getActiveBanners() {
    let banners = await this.prisma.gachaBanner.findMany({
      where: { isActive: true },
    });

    if (banners.length === 0) {
      banners = await this.initializeBanner();
    }

    return banners.map((banner) => ({
      ...banner,
      rates: JSON.parse(banner.rates),
      itemPool: JSON.parse(banner.itemPool),
    }));
  }

  // Get user pity count for banner
  async getUserPity(userId: number, bannerId: number) {
    const lastPull = await this.prisma.gachaPull.findFirst({
      where: { userId, bannerId },
      orderBy: { pulledAt: 'desc' },
    });

    return lastPull?.pityCount || 0;
  }

  // Perform gacha pull
  async pull(
    userId: number,
    bannerId: number,
    pullType: 'single' | 'ten',
  ) {
    // Check daily limit
    await this.accountLimitsService.useAction(userId, 'gacha');

    const banner = await this.prisma.gachaBanner.findUnique({
      where: { id: bannerId },
    });

    if (!banner || !banner.isActive) {
      throw new NotFoundException('Banner not found or inactive');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { gold: true },
    });

    const cost = pullType === 'single' ? banner.singlePullCost : banner.tenPullCost;
    const pullCount = pullType === 'single' ? 1 : 10;

    if (!user || user.gold < cost) {
      throw new BadRequestException('Not enough gold');
    }

    // Get current pity
    const currentPity = await this.getUserPity(userId, bannerId);

    // Deduct gold atomically
    const updateResult = await this.prisma.user.updateMany({
      where: {
        id: userId,
        gold: { gte: cost } // Ensure sufficient funds
      },
      data: { gold: { decrement: cost } },
    });

    if (updateResult.count === 0) {
      throw new BadRequestException('Not enough gold (transaction failed)');
    }

    // Perform pulls
    const rates = JSON.parse(banner.rates);
    const itemPool = JSON.parse(banner.itemPool);
    const results: any[] = [];

    let newPity = currentPity;

    for (let i = 0; i < pullCount; i++) {
      newPity++;

      // Determine rarity
      let rarity = this.determineRarity(rates, newPity, banner.softPityStart, banner.pityCounter);

      // Check pity
      const wasPity = newPity >= banner.pityCounter;
      if (wasPity) {
        rarity = 'legendary';
        newPity = 0;
      }

      // Select item from pool
      const rarityItems = itemPool.filter((item) => item.rarity === rarity);
      const selectedItem =
        rarityItems[Math.floor(Math.random() * rarityItems.length)];

      results.push({
        ...selectedItem,
        wasPity,
        rarityConfig: RARITY_CONFIG[rarity],
      });

      // Apply rewards
      await this.applyReward(userId, selectedItem);
    }

    // Record pull
    const pull = await this.prisma.gachaPull.create({
      data: {
        bannerId,
        userId,
        pullType,
        cost,
        currency: banner.pullCurrency,
        results: JSON.stringify(results),
        pityCount: newPity,
        wasPity: results.some((r) => r.wasPity),
      },
    });

    return {
      pull,
      results,
      newPityCount: newPity,
      nextPity: banner.pityCounter - newPity,
    };
  }

  // Determine rarity based on rates and pity
  private determineRarity(
    rates: Record<string, number>,
    pityCount: number,
    softPityStart: number,
    pityCounter: number,
  ): string {
    let adjustedRates = { ...rates };

    // Soft pity - increase legendary rate
    if (pityCount >= softPityStart) {
      const pityBonus = (pityCount - softPityStart) * 0.05;
      adjustedRates.legendary = Math.min(1, rates.legendary + pityBonus);

      // Reduce common rate
      adjustedRates.common = Math.max(0, rates.common - pityBonus);
    }

    const random = Math.random();
    let cumulative = 0;

    // Sort by rarity (highest to lowest)
    const rarities = ['legendary', 'epic', 'rare', 'common'];

    for (const rarity of rarities) {
      cumulative += adjustedRates[rarity] || 0;
      if (random <= cumulative) {
        return rarity;
      }
    }

    return 'common';
  }

  // Apply reward to user
  private async applyReward(userId: number, item: any) {
    switch (item.type) {
      case 'currency':
        await this.prisma.user.update({
          where: { id: userId },
          data: { gold: { increment: item.value } },
        });
        break;

      case 'exp':
        await this.prisma.user.update({
          where: { id: userId },
          data: { exp: { increment: item.value } },
        });
        break;

      case 'energy':
        await this.prisma.user.update({
          where: { id: userId },
          data: { energy: { increment: item.value } },
        });
        break;

      case 'item':
        // Add to user inventory (would need Item system)
        break;

      case 'japamon':
        // Add random Japamon to user (would need to implement)
        break;
    }
  }

  // Get pull history
  async getPullHistory(userId: number, limit = 50) {
    const pulls = await this.prisma.gachaPull.findMany({
      where: { userId },
      include: { banner: true },
      orderBy: { pulledAt: 'desc' },
      take: limit,
    });

    return pulls.map((pull) => ({
      ...pull,
      results: JSON.parse(pull.results),
    }));
  }
}
