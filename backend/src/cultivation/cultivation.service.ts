import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Sub-level names
const SUB_LEVELS = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Đỉnh Phong'];

// Default cultivation realms data with tribulation settings
const DEFAULT_REALMS = [
  {
    name: 'Mortal',
    nameVi: 'Phàm Nhân',
    nameEn: 'Mortal',
    level: 1,
    requiredExp: 0,
    requiredLevel: 1,
    requiredCards: 0,
    expMultiplier: 1.0,
    goldMultiplier: 1.0,
    energyBonus: 0,
    attackBonus: 0,
    defenseBonus: 0,
    color: '#808080',
    // No tribulation for mortals
    tribulationJlptLevel: null,
    tribulationQuestions: 0,
    tribulationPassScore: 0,
    tribulationTimeLimit: 0,
    tribulationExpPenalty: 0,
    lifespanDays: 0,
  },
  {
    name: 'Qi Refining',
    nameVi: 'Luyện Khí',
    nameEn: 'Qi Refining',
    level: 2,
    requiredExp: 1000,
    requiredLevel: 5,
    requiredCards: 10,
    expMultiplier: 1.1,
    goldMultiplier: 1.1,
    energyBonus: 10,
    attackBonus: 5,
    defenseBonus: 5,
    color: '#87CEEB',
    // Tribulation: N5 Easy
    tribulationJlptLevel: 'N5',
    tribulationQuestions: 10,
    tribulationPassScore: 60,
    tribulationTimeLimit: 20,
    tribulationExpPenalty: 0.1,
    lifespanDays: 30,
  },
  {
    name: 'Foundation',
    nameVi: 'Trúc Cơ',
    nameEn: 'Foundation Establishment',
    level: 3,
    requiredExp: 5000,
    requiredLevel: 10,
    requiredCards: 50,
    expMultiplier: 1.2,
    goldMultiplier: 1.2,
    energyBonus: 20,
    attackBonus: 10,
    defenseBonus: 10,
    color: '#32CD32',
    // Tribulation: N5 Medium
    tribulationJlptLevel: 'N5',
    tribulationQuestions: 15,
    tribulationPassScore: 65,
    tribulationTimeLimit: 25,
    tribulationExpPenalty: 0.15,
    lifespanDays: 25,
  },
  {
    name: 'Core Formation',
    nameVi: 'Kim Đan',
    nameEn: 'Core Formation',
    level: 4,
    requiredExp: 20000,
    requiredLevel: 20,
    requiredCards: 200,
    expMultiplier: 1.5,
    goldMultiplier: 1.5,
    energyBonus: 50,
    attackBonus: 20,
    defenseBonus: 20,
    color: '#FFD700',
    // Tribulation: N4
    tribulationJlptLevel: 'N4',
    tribulationQuestions: 20,
    tribulationPassScore: 65,
    tribulationTimeLimit: 30,
    tribulationExpPenalty: 0.2,
    lifespanDays: 20,
  },
  {
    name: 'Nascent Soul',
    nameVi: 'Nguyên Anh',
    nameEn: 'Nascent Soul',
    level: 5,
    requiredExp: 100000,
    requiredLevel: 30,
    requiredCards: 500,
    expMultiplier: 2.0,
    goldMultiplier: 2.0,
    energyBonus: 100,
    attackBonus: 35,
    defenseBonus: 35,
    color: '#9370DB',
    // Tribulation: N4 Hard
    tribulationJlptLevel: 'N4',
    tribulationQuestions: 25,
    tribulationPassScore: 70,
    tribulationTimeLimit: 30,
    tribulationExpPenalty: 0.25,
    lifespanDays: 15,
  },
  {
    name: 'Soul Transformation',
    nameVi: 'Hóa Thần',
    nameEn: 'Soul Transformation',
    level: 6,
    requiredExp: 500000,
    requiredLevel: 40,
    requiredCards: 1000,
    expMultiplier: 3.0,
    goldMultiplier: 3.0,
    energyBonus: 200,
    attackBonus: 50,
    defenseBonus: 50,
    color: '#FF6347',
    // Tribulation: N3
    tribulationJlptLevel: 'N3',
    tribulationQuestions: 30,
    tribulationPassScore: 70,
    tribulationTimeLimit: 35,
    tribulationExpPenalty: 0.3,
    lifespanDays: 12,
  },
  {
    name: 'Void Refinement',
    nameVi: 'Luyện Hư',
    nameEn: 'Void Refinement',
    level: 7,
    requiredExp: 2000000,
    requiredLevel: 50,
    requiredCards: 2000,
    expMultiplier: 5.0,
    goldMultiplier: 5.0,
    energyBonus: 500,
    attackBonus: 75,
    defenseBonus: 75,
    color: '#4B0082',
    // Tribulation: N3 Hard
    tribulationJlptLevel: 'N3',
    tribulationQuestions: 35,
    tribulationPassScore: 75,
    tribulationTimeLimit: 40,
    tribulationExpPenalty: 0.35,
    lifespanDays: 10,
  },
  {
    name: 'Body Integration',
    nameVi: 'Hợp Thể',
    nameEn: 'Body Integration',
    level: 8,
    requiredExp: 10000000,
    requiredLevel: 60,
    requiredCards: 5000,
    expMultiplier: 10.0,
    goldMultiplier: 10.0,
    energyBonus: 1000,
    attackBonus: 100,
    defenseBonus: 100,
    color: '#DC143C',
    // Tribulation: N2
    tribulationJlptLevel: 'N2',
    tribulationQuestions: 40,
    tribulationPassScore: 75,
    tribulationTimeLimit: 45,
    tribulationExpPenalty: 0.4,
    lifespanDays: 7,
  },
  {
    name: 'Mahayana',
    nameVi: 'Đại Thừa',
    nameEn: 'Mahayana',
    level: 9,
    requiredExp: 50000000,
    requiredLevel: 70,
    requiredCards: 10000,
    expMultiplier: 20.0,
    goldMultiplier: 20.0,
    energyBonus: 2000,
    attackBonus: 150,
    defenseBonus: 150,
    color: '#FFD700',
    // Tribulation: N2 Hard
    tribulationJlptLevel: 'N2',
    tribulationQuestions: 45,
    tribulationPassScore: 80,
    tribulationTimeLimit: 50,
    tribulationExpPenalty: 0.45,
    lifespanDays: 5,
  },
  {
    name: 'Tribulation Transcendence',
    nameVi: 'Độ Kiếp',
    nameEn: 'Tribulation Transcendence',
    level: 10,
    requiredExp: 200000000,
    requiredLevel: 80,
    requiredCards: 20000,
    expMultiplier: 50.0,
    goldMultiplier: 50.0,
    energyBonus: 5000,
    attackBonus: 200,
    defenseBonus: 200,
    color: '#FFFFFF',
    // Final Tribulation: N1
    tribulationJlptLevel: 'N1',
    tribulationQuestions: 50,
    tribulationPassScore: 85,
    tribulationTimeLimit: 60,
    tribulationExpPenalty: 0.5,
    lifespanDays: 3,
  },
];

@Injectable()
export class CultivationService {
  constructor(private prisma: PrismaService) { }

  // Initialize default realms
  async initializeRealms() {
    const existingRealms = await this.prisma.cultivationRealm.count();
    if (existingRealms === 0) {
      for (const realm of DEFAULT_REALMS) {
        await this.prisma.cultivationRealm.create({ data: realm });
      }
    }
    return this.prisma.cultivationRealm.findMany({ orderBy: { level: 'asc' } });
  }

  // Get all realms
  async getAllRealms() {
    const realms = await this.prisma.cultivationRealm.findMany({
      orderBy: { level: 'asc' },
    });
    if (realms.length === 0) {
      return this.initializeRealms();
    }
    return realms;
  }

  // Get or create user cultivation
  async getOrCreateCultivation(userId: number) {
    let cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: {
        realm: true,
        activeTechnique: true,
        learnedTechniques: {
          include: { technique: true },
        },
      },
    });

    if (!cultivation) {
      // Get first realm (Mortal)
      const firstRealm = await this.prisma.cultivationRealm.findFirst({
        where: { level: 1 },
      });

      if (!firstRealm) {
        await this.initializeRealms();
        const realm = await this.prisma.cultivationRealm.findFirst({
          where: { level: 1 },
        });
        if (!realm) {
          throw new NotFoundException('Failed to initialize cultivation realms');
        }
        cultivation = await this.prisma.userCultivation.create({
          data: {
            userId,
            realmId: realm.id,
            subLevel: 1,
            powerLevel: 100,
          },
          include: {
            realm: true,
            activeTechnique: true,
            learnedTechniques: {
              include: { technique: true },
            },
          },
        });
      } else {
        cultivation = await this.prisma.userCultivation.create({
          data: {
            userId,
            realmId: firstRealm.id,
            subLevel: 1,
            powerLevel: 100,
          },
          include: {
            realm: true,
            activeTechnique: true,
            learnedTechniques: {
              include: { technique: true },
            },
          },
        });
      }
    }

    return {
      ...cultivation,
      subLevelName: SUB_LEVELS[cultivation.subLevel - 1] || 'Unknown',
      fullRealmName: `${cultivation.realm.nameVi} ${SUB_LEVELS[cultivation.subLevel - 1]}`,
    };
  }

  // Add cultivation EXP
  // Add cultivation EXP
  async addCultivationExp(userId: number, exp: number) {
    // Ensure existence first (outside tx to avoid complex nested creates if not needed often)
    await this.getOrCreateCultivation(userId);

    return this.prisma.$transaction(async (tx) => {
      const cultivation = await tx.userCultivation.findUnique({
        where: { userId },
        include: { realm: true }
      });

      if (!cultivation) throw new NotFoundException('Cultivation not found'); // Should not happen

      // Apply realm multiplier to cultivation EXP gain
      // Higher realm = faster cultivation progression
      const realmMultiplier = cultivation.realm.expMultiplier || 1.0;
      const adjustedExp = Math.floor(exp * realmMultiplier);

      const newExp = cultivation.cultivationExp + adjustedExp;
      const newTotalExp = cultivation.totalCultivationExp + adjustedExp;

      // Check for sub-level breakthrough
      const expPerSubLevel = cultivation.realm.requiredExp / 4;
      const currentSubLevelExp = newExp % expPerSubLevel;
      const newSubLevel = Math.min(4, Math.floor(newExp / expPerSubLevel) + 1);

      // Check if can advance to next realm
      let canBreakthrough = false;
      if (newSubLevel > 4) {
        // We need to fetch next realm. Since this is non-transactional (static config mainly), likely fine.
        // But strictly speaking, should be tx.cultivationRealm.
        // OR just query standard way since Realms don't change often.
        const nextRealm = await tx.cultivationRealm.findFirst({
          where: { level: cultivation.realm.level + 1 },
        });
        canBreakthrough = !!nextRealm;
      }

      await tx.userCultivation.update({
        where: { userId },
        data: {
          cultivationExp: newExp,
          totalCultivationExp: newTotalExp,
          subLevel: Math.min(4, newSubLevel),
        },
      });

      // Recalculate power level (can be done outside if needed, but inside ensures consistency)
      // However, recalculatePowerLevel uses this.prisma, so simpler to do it outside or duplicate logic?
      // Let's defer it to outside or use tx version. 
      // For simplicity, we just trigger it async or let it be.
      // Actually, let's keep it safe. We will call it after transaction.

      return {
        expGained: adjustedExp,
        baseExp: exp,
        multiplier: realmMultiplier,
        newExp,
        newSubLevel: Math.min(4, newSubLevel),
        subLevelName: SUB_LEVELS[Math.min(3, newSubLevel - 1)],
        canBreakthrough,
      };
    }).then(async (result) => {
      await this.recalculatePowerLevel(userId);
      return result;
    });
  }

  // Attempt realm breakthrough
  async attemptBreakthrough(userId: number) {
    const cultivation = await this.getOrCreateCultivation(userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { level: true, exp: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if at peak sub-level
    if (cultivation.subLevel < 4) {
      throw new BadRequestException(
        'Must reach Đỉnh Phong (Peak) to attempt breakthrough',
      );
    }

    // Get next realm
    const nextRealm = await this.prisma.cultivationRealm.findFirst({
      where: { level: cultivation.realm.level + 1 },
    });

    if (!nextRealm) {
      throw new BadRequestException('Already at highest realm');
    }

    // Check requirements
    if (user.level < nextRealm.requiredLevel) {
      throw new BadRequestException(
        `Need level ${nextRealm.requiredLevel} to breakthrough`,
      );
    }

    if (cultivation.totalCultivationExp < nextRealm.requiredExp) {
      throw new BadRequestException(
        `Need ${nextRealm.requiredExp} cultivation EXP to breakthrough`,
      );
    }

    // Check mastered cards requirement
    const masteredCards = await this.prisma.studyProgress.count({
      where: {
        userId,
        masteryScore: { gte: 70 },
      },
    });

    if (masteredCards < nextRealm.requiredCards) {
      throw new BadRequestException(
        `Need ${nextRealm.requiredCards} mastered vocabulary cards to breakthrough`,
      );
    }

    // Breakthrough success (can add random failure rate later)
    const success = Math.random() > 0.2; // 80% success rate

    // Calculate penalty on failure
    let newCultivationExp = cultivation.cultivationExp;
    let penaltyInfo = '';

    if (!success) {
      const penaltyRate = nextRealm.tribulationExpPenalty || 0.1; // Default 10%
      const penalty = Math.floor(cultivation.totalCultivationExp * penaltyRate);
      newCultivationExp = Math.max(0, cultivation.cultivationExp - penalty);
      penaltyInfo = ` (Lost ${penalty} EXP)`;
    }

    await this.prisma.userCultivation.update({
      where: { userId },
      data: {
        breakthroughAttempts: { increment: 1 },
        lastBreakthrough: success ? new Date() : undefined,
        realmId: success ? nextRealm.id : cultivation.realmId,
        subLevel: success ? 1 : cultivation.subLevel,
        cultivationExp: success ? 0 : newCultivationExp,
      },
    });

    if (success) {
      await this.recalculatePowerLevel(userId);
    }

    return {
      success,
      newRealm: success ? nextRealm : cultivation.realm,
      message: success
        ? `Đột phá thành công! Đã tiến vào ${nextRealm.nameVi}`
        : 'Đột phá thất bại! Cần tu luyện thêm.',
    };
  }

  // Recalculate power level
  async recalculatePowerLevel(userId: number) {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true, activeTechnique: true },
    });

    if (!cultivation) return 100;

    const basePower = 100;
    const realmMultiplier = cultivation.realm.level * 50;
    const subLevelBonus = cultivation.subLevel * 10;
    const expBonus = Math.floor(cultivation.totalCultivationExp / 1000);

    // Technique bonus
    let techniqueBonus = 0;
    if (cultivation.activeTechnique) {
      // Assume technique adds power based on Rarity or simple constant
      // Rarity 1-5 => 10-50 power (mapping string rarity to number if needed)
      const rarityMap = { common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };
      const rarityVal = rarityMap[cultivation.activeTechnique.rarity] || 1;
      techniqueBonus = rarityVal * 10;
    }

    const powerLevel = basePower + realmMultiplier + subLevelBonus + expBonus + techniqueBonus;

    await this.prisma.userCultivation.update({
      where: { userId },
      data: { powerLevel },
    });

    return powerLevel;
  }

  // Get cultivation bonuses for user
  async getCultivationBonuses(userId: number) {
    const cultivation = await this.getOrCreateCultivation(userId);

    return {
      expMultiplier: cultivation.realm.expMultiplier,
      goldMultiplier: cultivation.realm.goldMultiplier,
      energyBonus: cultivation.realm.energyBonus,
      attackBonus: cultivation.realm.attackBonus,
      defenseBonus: cultivation.realm.defenseBonus,
    };
  }

  // Get all techniques
  async getAllTechniques() {
    return this.prisma.cultivationTechnique.findMany({
      include: { minRealm: true },
      orderBy: [{ minRealmId: 'asc' }, { rarity: 'asc' }],
    });
  }

  // Learn technique
  async learnTechnique(userId: number, techniqueId: number) {
    const cultivation = await this.getOrCreateCultivation(userId);
    const technique = await this.prisma.cultivationTechnique.findUnique({
      where: { id: techniqueId },
      include: { minRealm: true },
    });

    if (!technique) {
      throw new NotFoundException('Technique not found');
    }

    if (cultivation.realm.level < technique.minRealm.level) {
      throw new BadRequestException(
        `Need to reach ${technique.minRealm.nameVi} to learn this technique`,
      );
    }

    // Check if already learned
    const existing = await this.prisma.userTechnique.findUnique({
      where: {
        userCultivationId_techniqueId: {
          userCultivationId: cultivation.id,
          techniqueId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Already learned this technique');
    }

    return this.prisma.userTechnique.create({
      data: {
        userCultivationId: cultivation.id,
        techniqueId,
      },
      include: { technique: true },
    });
  }

  // Set active technique
  async setActiveTechnique(userId: number, techniqueId: number | null) {
    const cultivation = await this.getOrCreateCultivation(userId);

    if (techniqueId) {
      // Verify user has learned this technique
      const userTechnique = await this.prisma.userTechnique.findUnique({
        where: {
          userCultivationId_techniqueId: {
            userCultivationId: cultivation.id,
            techniqueId,
          },
        },
      });

      if (!userTechnique) {
        throw new BadRequestException('You have not learned this technique');
      }
    }

    return this.prisma.userCultivation.update({
      where: { userId },
      data: { activeTechniqueId: techniqueId },
      include: {
        realm: true,
        activeTechnique: true,
      },
    });
  }
}
