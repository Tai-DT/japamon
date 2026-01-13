import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnergyService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calculate energy regeneration based on time elapsed
   * Regeneration rate: 1 energy per 5 minutes (12 energy per hour)
   */
  async calculateRegeneratedEnergy(userId: number): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        energy: true,
        maxEnergy: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return 0;
    }

    // If energy is already at max, no need to regenerate
    if (user.energy >= user.maxEnergy) {
      return user.energy;
    }

    // Calculate time elapsed since last update (in minutes)
    const now = new Date();
    const lastUpdate = user.updatedAt;
    const minutesElapsed = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60));

    // Regeneration rate: 1 energy per 5 minutes
    const energyToAdd = Math.floor(minutesElapsed / 5);

    // Calculate new energy (don't exceed maxEnergy)
    const newEnergy = Math.min(user.maxEnergy, user.energy + energyToAdd);

    return newEnergy;
  }

  /**
   * Regenerate energy for user (called on login or when checking energy)
   * VIP users have unlimited energy
   */
  async regenerateEnergy(userId: number) {
    const newEnergy = await this.calculateRegeneratedEnergy(userId);

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        energy: newEnergy,
      },
      select: {
        energy: true,
        maxEnergy: true,
      },
    });

    return updated;
  }

  /**
   * Get energy info with regeneration time
   */
  async getEnergyInfo(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        energy: true,
        maxEnergy: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate regenerated energy
    const regeneratedEnergy = await this.calculateRegeneratedEnergy(userId);

    // Calculate time until next energy regeneration
    const now = new Date();
    const lastUpdate = user.updatedAt;
    const minutesElapsed = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60));
    const minutesUntilNext = 5 - (minutesElapsed % 5);

    return {
      currentEnergy: regeneratedEnergy,
      maxEnergy: user.maxEnergy,
      minutesUntilNextRegeneration: minutesUntilNext,
      secondsUntilNextRegeneration: minutesUntilNext * 60 - (Math.floor((now.getTime() - lastUpdate.getTime()) / 1000) % 300),
    };
  }

  /**
   * Refill energy using gold
   */
  async refillEnergy(userId: number, amount: number = 50) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        energy: true,
        maxEnergy: true,
        gold: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Cost: 100 gold for 50 energy
    const cost = Math.ceil((amount / 50) * 100);

    if (user.gold < cost) {
      throw new Error('Insufficient gold');
    }

    // Regenerate first to get current energy
    const regeneratedEnergy = await this.calculateRegeneratedEnergy(userId);
    const newEnergy = Math.min(user.maxEnergy, regeneratedEnergy + amount);

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        energy: newEnergy,
        gold: user.gold - cost,
      },
      select: {
        energy: true,
        gold: true,
      },
    });

    return {
      energy: updated.energy,
      gold: updated.gold,
      energyAdded: newEnergy - regeneratedEnergy,
      goldSpent: cost,
    };
  }
}
