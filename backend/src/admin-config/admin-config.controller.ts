import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AdminConfigService } from './admin-config.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin/config')
@UseGuards(JwtAuthGuard)
export class AdminConfigController {
  constructor(private readonly adminConfigService: AdminConfigService) {}

  @Get()
  async getAllConfigs() {
    return this.adminConfigService.getAllConfigs();
  }

  @Get(':key')
  async getConfig(@Param('key') key: string) {
    return { value: await this.adminConfigService.getConfig(key) };
  }

  @Post()
  async setConfig(@Body() body: { key: string; value: string; description?: string }) {
    return this.adminConfigService.setConfig(body.key, body.value, body.description);
  }

  @Post('free-pk-attempts')
  async setFreePkAttempts(@Body() body: { limit: number }) {
    return this.adminConfigService.setFreePkAttemptsLimit(body.limit);
  }

  @Post('reset-free-attempts')
  async resetFreeAttempts() {
    return this.adminConfigService.resetFreeUserAttempts();
  }
}




