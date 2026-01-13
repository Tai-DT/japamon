import { Injectable, Inject, forwardRef, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { EnergyService } from '../energy/energy.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => EnergyService))
    private energyService: EnergyService,
  ) {}

  async create(email: string, password: string) {
    // Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Get default free PK attempts from config
    const defaultAttempts = 3; // Will be loaded from AdminConfig later

    // Create user with default game stats
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        level: 1,
        exp: 0,
        gold: 0,
        energy: 100,
        maxEnergy: 100,
        freePkAttempts: defaultAttempts,
      },
      select: {
        id: true,
        email: true,
        level: true,
        exp: true,
        gold: true,
        energy: true,
        maxEnergy: true,
        isPremium: true,
        vipLevel: true,
        pkAccessUnlocked: true,
        freePkAttempts: true,
        levelTestsPassed: true,
        createdAt: true,
      },
    });

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: number) {
    // Regenerate energy first
    try {
      await this.energyService.regenerateEnergy(id);
    } catch (error) {
      console.error('Failed to regenerate energy:', error);
      // Continue even if regeneration fails
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        level: true,
        exp: true,
        gold: true,
        energy: true,
        maxEnergy: true,
        isPremium: true,
        premiumUntil: true,
        vipLevel: true,
        pkAccessUnlocked: true,
        freePkAttempts: true,
        levelTestsPassed: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async validatePassword(user: any, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  async updateGameStats(
    userId: number,
    data: {
      exp?: number;
      gold?: number;
      energy?: number;
      level?: number;
    },
  ) {
    const user = await this.findById(userId);

    // Calculate level up
    let newLevel = user.level;
    let newExp = (user.exp || 0) + (data.exp || 0);
    const expRequired = newLevel * 100;

    if (newExp >= expRequired) {
      newLevel += 1;
      newExp -= expRequired;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        exp: newExp,
        gold: (user.gold || 0) + (data.gold || 0),
        energy: Math.min(user.maxEnergy, (user.energy || 0) + (data.energy || 0)),
        level: newLevel,
      },
      select: {
        id: true,
        email: true,
        level: true,
        exp: true,
        gold: true,
        energy: true,
        maxEnergy: true,
      },
    });
  }

  async regenerateEnergy(userId: number) {
    const user = await this.findById(userId);
    
    // Regenerate 1 energy every 5 minutes
    // This is a simple implementation - in production, use a cron job
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        energy: Math.min(user.maxEnergy, user.energy + 1),
      },
    });
  }
}

