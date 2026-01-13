import { Controller, Get, Param, Post, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { BattleEnvironmentsService } from './battle-environments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('battle-environments')
export class BattleEnvironmentsController {
  constructor(private readonly environmentsService: BattleEnvironmentsService) {}

  /**
   * Get all environments
   */
  @Get()
  async getAllEnvironments() {
    return this.environmentsService.getAllEnvironments();
  }

  /**
   * Get environment by ID
   */
  @Get(':id')
  async getEnvironmentById(@Param('id', ParseIntPipe) id: number) {
    return this.environmentsService.getEnvironmentById(id);
  }

  /**
   * Get random environment
   */
  @Get('random')
  async getRandomEnvironment() {
    return this.environmentsService.getRandomEnvironment();
  }

  /**
   * Seed environments (admin only - for initial setup)
   */
  @Post('seed')
  @UseGuards(JwtAuthGuard)
  async seedEnvironments(@Request() req) {
    // In production, add admin check here
    return this.environmentsService.seedEnvironments();
  }
}
