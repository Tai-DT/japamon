import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { EnergyService } from './energy.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('energy')
@UseGuards(JwtAuthGuard)
export class EnergyController {
  constructor(private readonly energyService: EnergyService) {}

  /**
   * Get energy info with regeneration time
   */
  @Get()
  async getEnergyInfo(@Request() req) {
    return this.energyService.getEnergyInfo(req.user.id);
  }

  /**
   * Regenerate energy (called on login or when needed)
   */
  @Post('regenerate')
  async regenerateEnergy(@Request() req) {
    return this.energyService.regenerateEnergy(req.user.id);
  }

  /**
   * Refill energy using gold
   */
  @Post('refill')
  async refillEnergy(@Request() req, @Body() body?: { amount?: number }) {
    const amount = body?.amount || 50;
    return this.energyService.refillEnergy(req.user.id, amount);
  }
}
