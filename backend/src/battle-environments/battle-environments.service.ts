import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BattleEnvironmentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all battle environments
   */
  async getAllEnvironments() {
    return this.prisma.battleEnvironment.findMany({
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Get environment by ID
   */
  async getEnvironmentById(id: number) {
    return this.prisma.battleEnvironment.findUnique({
      where: { id },
    });
  }

  /**
   * Get random environment
   */
  async getRandomEnvironment() {
    const environments = await this.getAllEnvironments();
    if (environments.length === 0) {
      return null;
    }
    const randomIndex = Math.floor(Math.random() * environments.length);
    return environments[randomIndex];
  }

  /**
   * Calculate element advantage multiplier (Pokemon-like)
   * Returns damage multiplier based on attacker and defender elements
   */
  getElementAdvantage(attackerElement: string, defenderElement: string): number {
    const advantages: Record<string, Record<string, number>> = {
      Fire: {
        Grass: 2.0,    // Fire > Grass (super effective)
        Water: 0.5,    // Fire < Water (not very effective)
        Electric: 1.0, // Neutral
        Fire: 0.5,     // Same type (not very effective)
      },
      Water: {
        Fire: 2.0,     // Water > Fire (super effective)
        Grass: 0.5,    // Water < Grass (not very effective)
        Electric: 0.5, // Water < Electric (not very effective)
        Water: 0.5,    // Same type
      },
      Grass: {
        Water: 2.0,    // Grass > Water (super effective)
        Fire: 0.5,     // Grass < Fire (not very effective)
        Electric: 1.0, // Neutral
        Grass: 0.5,    // Same type
      },
      Electric: {
        Water: 2.0,    // Electric > Water (super effective)
        Fire: 1.0,     // Neutral
        Grass: 1.0,    // Neutral
        Electric: 0.5, // Same type
      },
    };

    return advantages[attackerElement]?.[defenderElement] || 1.0;
  }

  /**
   * Calculate environment multiplier for an element
   */
  getEnvironmentMultiplier(environment: any, element: string): number {
    const multipliers: Record<string, string> = {
      Fire: 'fireMultiplier',
      Water: 'waterMultiplier',
      Grass: 'grassMultiplier',
      Electric: 'electricMultiplier',
    };

    const multiplierKey = multipliers[element];
    return environment?.[multiplierKey] || 1.0;
  }

  /**
   * Calculate total damage multiplier
   * Combines element advantage + environment effects
   */
  calculateDamageMultiplier(
    attackerElement: string,
    defenderElement: string,
    environment: any,
  ): number {
    // Element advantage (Pokemon-like)
    const elementAdvantage = this.getElementAdvantage(attackerElement, defenderElement);

    // Environment multiplier for attacker
    const environmentMultiplier = this.getEnvironmentMultiplier(environment, attackerElement);

    // Total multiplier
    return elementAdvantage * environmentMultiplier;
  }

  /**
   * Seed default environments
   */
  async seedEnvironments() {
    const environments = [
      {
        name: 'Forest',
        displayName: 'Rừng Rậm',
        description: 'Môi trường rừng rậm, tăng sức mạnh cho Grass type',
        fireMultiplier: 0.8,    // Fire bị yếu đi trong rừng
        waterMultiplier: 1.0,
        grassMultiplier: 1.5,   // Grass được buff trong rừng
        electricMultiplier: 1.0,
      },
      {
        name: 'Ocean',
        displayName: 'Đại Dương',
        description: 'Môi trường đại dương, tăng sức mạnh cho Water type',
        fireMultiplier: 0.5,    // Fire rất yếu dưới nước
        waterMultiplier: 1.5,   // Water được buff
        grassMultiplier: 1.0,
        electricMultiplier: 0.8, // Electric yếu đi một chút
      },
      {
        name: 'Volcano',
        displayName: 'Núi Lửa',
        description: 'Môi trường núi lửa, tăng sức mạnh cho Fire type',
        fireMultiplier: 1.5,   // Fire được buff
        waterMultiplier: 0.8,   // Water bị yếu đi
        grassMultiplier: 0.5,   // Grass rất yếu trong lửa
        electricMultiplier: 1.0,
      },
      {
        name: 'Mountain',
        displayName: 'Núi Cao',
        description: 'Môi trường núi cao, tăng sức mạnh cho Electric type',
        fireMultiplier: 1.0,
        waterMultiplier: 0.8,   // Water yếu đi trên núi
        grassMultiplier: 1.0,
        electricMultiplier: 1.5, // Electric được buff
      },
      {
        name: 'Neutral',
        displayName: 'Trung Lập',
        description: 'Môi trường trung lập, không có hiệu ứng đặc biệt',
        fireMultiplier: 1.0,
        waterMultiplier: 1.0,
        grassMultiplier: 1.0,
        electricMultiplier: 1.0,
      },
    ];

    for (const env of environments) {
      await this.prisma.battleEnvironment.upsert({
        where: { name: env.name },
        update: env,
        create: env,
      });
    }

    return environments;
  }
}
