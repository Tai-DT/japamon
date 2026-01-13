import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) { }

  // Japamon CRUD
  async createJapamon(data: {
    name: string;
    element: string;
    image_url: string;
    base_hp: number;
    base_attack: number;
    evolution_level: number;
  }) {
    return this.prisma.japamon.create({
      data: {
        name: data.name,
        element: data.element,
        imageUrl: data.image_url,
        baseHp: data.base_hp,
        baseAttack: data.base_attack,
        evolutionLevel: data.evolution_level,
      },
    });
  }

  async findAllJapamons() {
    return this.prisma.japamon.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findJapamonById(id: number) {
    const japamon = await this.prisma.japamon.findUnique({
      where: { id },
    });
    if (!japamon) {
      throw new NotFoundException(`Japamon with ID ${id} not found`);
    }
    return japamon;
  }

  async updateJapamon(id: number, data: Partial<{
    name: string;
    element: string;
    image_url: string;
    base_hp: number;
    base_attack: number;
    evolution_level: number;
  }>) {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.element) updateData.element = data.element;
    if (data.image_url) updateData.imageUrl = data.image_url;
    if (data.base_hp !== undefined) updateData.baseHp = data.base_hp;
    if (data.base_attack !== undefined) updateData.baseAttack = data.base_attack;
    if (data.evolution_level !== undefined) updateData.evolutionLevel = data.evolution_level;

    return this.prisma.japamon.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteJapamon(id: number) {
    await this.prisma.japamon.delete({
      where: { id },
    });
  }

  // VocabCard CRUD
  async createVocabCard(data: {
    kanji?: string;
    kana: string;
    romaji: string;
    meaning: string;
    audio_url?: string;
    image_url?: string;
    jlpt_level: string;
    topic: string;
  }) {
    return this.prisma.vocabCard.create({
      data: {
        kanji: data.kanji,
        kana: data.kana,
        romaji: data.romaji,
        meaning: data.meaning,
        audioUrl: data.audio_url,
        imageUrl: data.image_url,
        jlptLevel: data.jlpt_level,
        topic: data.topic,
      },
    });
  }

  async findAllVocabCards() {
    return this.prisma.vocabCard.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findVocabCardById(id: number) {
    const card = await this.prisma.vocabCard.findUnique({
      where: { id },
    });
    if (!card) {
      throw new NotFoundException(`VocabCard with ID ${id} not found`);
    }
    return card;
  }

  async updateVocabCard(id: number, data: Partial<{
    kanji?: string;
    kana: string;
    romaji: string;
    meaning: string;
    audio_url?: string;
    jlpt_level: string;
    topic: string;
  }>) {
    const updateData: any = {};
    if (data.kanji !== undefined) updateData.kanji = data.kanji;
    if (data.kana) updateData.kana = data.kana;
    if (data.romaji) updateData.romaji = data.romaji;
    if (data.meaning) updateData.meaning = data.meaning;
    if (data.audio_url !== undefined) updateData.audioUrl = data.audio_url;
    if (data.jlpt_level) updateData.jlptLevel = data.jlpt_level;
    if (data.topic) updateData.topic = data.topic;

    return this.prisma.vocabCard.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteVocabCard(id: number) {
    await this.prisma.vocabCard.delete({
      where: { id },
    });
  }

  // Statistics
  async getStatistics() {
    const [totalJapamons, totalVocabCards, japamons] = await Promise.all([
      this.prisma.japamon.count(),
      this.prisma.vocabCard.count(),
      this.prisma.japamon.findMany(),
    ]);

    const japamonsByElement = {
      Fire: japamons.filter((j) => j.element === 'Fire').length,
      Water: japamons.filter((j) => j.element === 'Water').length,
      Grass: japamons.filter((j) => j.element === 'Grass').length,
      Electric: japamons.filter((j) => j.element === 'Electric').length,
    };

    const vocabCards = await this.prisma.vocabCard.findMany();
    const vocabCardsByJLPT = {
      N5: vocabCards.filter((c) => c.jlptLevel === 'N5').length,
      N4: vocabCards.filter((c) => c.jlptLevel === 'N4').length,
      N3: vocabCards.filter((c) => c.jlptLevel === 'N3').length,
      N2: vocabCards.filter((c) => c.jlptLevel === 'N2').length,
      N1: vocabCards.filter((c) => c.jlptLevel === 'N1').length,
    };

    return {
      totalJapamons,
      totalVocabCards,
      totalKanji: await this.prisma.kanji.count(),
      totalGrammar: await this.prisma.grammar.count(),
      japamonsByElement,
      vocabCardsByJLPT,
    };
  }

  // JLPT Test methods
  async getJLPTTests() {
    return this.prisma.jLPTTest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });
  }

  async getJLPTStatistics() {
    const tests = await this.prisma.jLPTTest.findMany({
      where: {
        status: 'completed',
      },
    });

    const stats = {
      totalTests: tests.length,
      passedTests: tests.filter((t) => t.passed).length,
      failedTests: tests.filter((t) => t.passed === false).length,
      averageScore: 0,
      byLevel: {} as Record<string, any>,
    };

    if (tests.length > 0) {
      const totalScore = tests.reduce((sum, t) => sum + (t.score || 0), 0);
      stats.averageScore = Math.round(totalScore / tests.length);
    }

    // Group by level
    for (const test of tests) {
      if (!stats.byLevel[test.jlptLevel]) {
        stats.byLevel[test.jlptLevel] = {
          total: 0,
          passed: 0,
          failed: 0,
          averageScore: 0,
        };
      }

      const levelStats = stats.byLevel[test.jlptLevel];
      levelStats.total++;
      if (test.passed) {
        levelStats.passed++;
      } else {
        levelStats.failed++;
      }
    }

    // Calculate average score per level
    for (const level in stats.byLevel) {
      const levelTests = tests.filter((t) => t.jlptLevel === level);
      if (levelTests.length > 0) {
        const totalScore = levelTests.reduce((sum, t) => sum + (t.score || 0), 0);
        stats.byLevel[level].averageScore = Math.round(totalScore / levelTests.length);
      }
    }

    return stats;
  }



  // User Management
  async findAllUsers() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        createdAt: true,
        isVip: true,
        vipPlan: true,
        vipExpiresAt: true,
        level: true,
      },
    });
  }

  // VIP Management
  async getVipUsers() {
    return this.prisma.user.findMany({
      where: {
        vipExpiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        email: true,
        isVip: true,
        vipExpiresAt: true,
        vipPlan: true,
        createdAt: true,
      },
      orderBy: { vipExpiresAt: 'desc' },
    });
  }

  async getVipStatistics() {
    const vipUsers = await this.prisma.user.findMany({
      where: {
        vipExpiresAt: {
          not: null,
        },
      },
      select: {
        vipPlan: true,
        vipExpiresAt: true,
      },
    });

    const now = new Date();
    const activeVips = vipUsers.filter(
      (u) => u.vipExpiresAt && u.vipExpiresAt > now,
    ).length;
    const expiredVips = vipUsers.length - activeVips;

    const byPlan: Record<string, number> = {};
    for (const user of vipUsers) {
      const plan = user.vipPlan || 'unknown';
      byPlan[plan] = (byPlan[plan] || 0) + 1;
    }

    const payments = await this.prisma.vipPayment.findMany({
      where: { status: 'completed' },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = payments.length;

    return {
      totalVipUsers: vipUsers.length,
      activeVips,
      expiredVips,
      byPlan,
      totalRevenue,
      totalPayments,
      averageRevenue: totalPayments > 0 ? Math.round(totalRevenue / totalPayments) : 0,
    };
  }

  async getAllVipPayments() {
    return this.prisma.vipPayment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });
  }

  async activateVipForUser(userId: number, planId: string, days: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    // Create admin payment record
    await this.prisma.vipPayment.create({
      data: {
        userId,
        plan: planId,
        amount: 0, // Free admin activation
        currency: 'usd',
        paymentMethod: 'admin',
        paymentId: `admin_${Date.now()}`,
        status: 'completed',
        vipExpiresAt: expiresAt,
      },
    });

    // Update user VIP status
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isVip: true,
        vipLevel: 1,
        vipExpiresAt: expiresAt,
        vipPlan: planId,
      },
    });
  }

  async deactivateVipForUser(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isVip: false,
        vipLevel: 0,
        vipExpiresAt: null,
        vipPlan: null,
      },
    });
  }

  // ==========================================
  // CULTIVATION MANAGEMENT
  // ==========================================

  async getLockedCultivationUsers() {
    return this.prisma.userCultivation.findMany({
      where: { isAccountLocked: true },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        realm: true,
      },
      orderBy: { lockedAt: 'desc' },
    });
  }

  async getPendingTribulations() {
    return this.prisma.userCultivation.findMany({
      where: {
        tribulationStatus: { in: ['pending', 'in_progress'] },
        isAccountLocked: false,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        realm: true,
      },
      orderBy: { lifespanDeadline: 'asc' },
    });
  }

  async getCultivationStatistics() {
    const totalCultivators = await this.prisma.userCultivation.count();
    const lockedAccounts = await this.prisma.userCultivation.count({
      where: { isAccountLocked: true },
    });
    const pendingTribulations = await this.prisma.userCultivation.count({
      where: { tribulationStatus: 'pending' },
    });
    const inProgressTribulations = await this.prisma.userCultivation.count({
      where: { tribulationStatus: 'in_progress' },
    });

    // Count by realm
    const realmCounts = await this.prisma.userCultivation.groupBy({
      by: ['realmId'],
      _count: true,
    });

    // Get realm names
    const realms = await this.prisma.cultivationRealm.findMany();
    const byRealm: Record<string, number> = {};
    for (const count of realmCounts) {
      const realm = realms.find((r) => r.id === count.realmId);
      if (realm) {
        byRealm[realm.nameVi] = count._count;
      }
    }

    // Tribulation stats
    const totalTests = await this.prisma.tribulationTest.count();
    const passedTests = await this.prisma.tribulationTest.count({
      where: { status: 'passed' },
    });
    const failedTests = await this.prisma.tribulationTest.count({
      where: { status: 'failed' },
    });

    const totalExpLost = await this.prisma.tribulationTest.aggregate({
      _sum: { expPenalty: true },
    });

    return {
      totalCultivators,
      lockedAccounts,
      pendingTribulations,
      inProgressTribulations,
      byRealm,
      tribulationStats: {
        totalTests,
        passedTests,
        failedTests,
        passRate: totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0,
        totalExpLost: totalExpLost._sum.expPenalty || 0,
      },
    };
  }

  async unlockCultivationAccount(
    userId: number,
    penalty: 'reset_realm' | 'reset_exp' | 'none',
  ) {
    const cultivation = await this.prisma.userCultivation.findUnique({
      where: { userId },
      include: { realm: true },
    });

    if (!cultivation) {
      throw new NotFoundException(`Cultivation for user ${userId} not found`);
    }

    if (!cultivation.isAccountLocked) {
      throw new NotFoundException('Account is not locked');
    }

    const updateData: any = {
      isAccountLocked: false,
      lockedAt: null,
      lockedReason: null,
      tribulationStatus: 'none',
      lifespanDeadline: null,
    };

    let message = '';

    switch (penalty) {
      case 'reset_realm':
        // Reset to level 1 realm
        const firstRealm = await this.prisma.cultivationRealm.findFirst({
          where: { level: 1 },
        });
        if (firstRealm) {
          updateData.realmId = firstRealm.id;
        }
        updateData.subLevel = 1;
        updateData.cultivationExp = 0;
        updateData.totalCultivationExp = 0;
        message = 'Tài khoản đã được mở khoá. Tu vi đã bị reset về Phàm Nhân.';
        break;

      case 'reset_exp':
        // Reset exp to 0 but keep realm
        updateData.subLevel = 1;
        updateData.cultivationExp = 0;
        message = 'Tài khoản đã được mở khoá. Kinh nghiệm tu luyện đã bị reset.';
        break;

      case 'none':
        message = 'Tài khoản đã được mở khoá (Admin).';
        break;
    }

    await this.prisma.userCultivation.update({
      where: { userId },
      data: updateData,
    });

    return { success: true, message, penalty };
  }
}
