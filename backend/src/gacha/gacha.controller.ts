import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GachaService } from './gacha.service';

@Controller('gacha')
@UseGuards(JwtAuthGuard)
export class GachaController {
  constructor(private gachaService: GachaService) { }

  @Get('banners')
  async getActiveBanners() {
    return this.gachaService.getActiveBanners();
  }

  @Get('pity/:bannerId')
  async getPityStatus(
    @Request() req,
    @Param('bannerId', ParseIntPipe) bannerId: number,
  ) {
    const pity = await this.gachaService.getUserPity(
      req.user.id,
      bannerId,
    );
    return { pityCount: pity };
  }

  @Post('pull/:bannerId/single')
  async pullSingle(
    @Request() req,
    @Param('bannerId', ParseIntPipe) bannerId: number,
  ) {
    return this.gachaService.pull(req.user.id, bannerId, 'single');
  }

  @Post('pull/:bannerId/ten')
  async pullTen(
    @Request() req,
    @Param('bannerId', ParseIntPipe) bannerId: number,
  ) {
    return this.gachaService.pull(req.user.id, bannerId, 'ten');
  }

  @Get('history')
  async getPuHistory(@Request() req) {
    return this.gachaService.getPullHistory(
      req.user.id,
      20,
    );
  }
}
