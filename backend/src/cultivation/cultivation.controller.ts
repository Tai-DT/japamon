import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CultivationService } from './cultivation.service';
import { TribulationService } from './tribulation.service';

@Controller('cultivation')
@UseGuards(JwtAuthGuard)
export class CultivationController {
  constructor(
    private cultivationService: CultivationService,
    private tribulationService: TribulationService,
  ) {}

  @Get('realms')
  async getAllRealms() {
    return this.cultivationService.getAllRealms();
  }

  @Get('status')
  async getCultivationStatus(@Request() req) {
    return this.cultivationService.getOrCreateCultivation(req.user.id);
  }

  @Get('bonuses')
  async getCultivationBonuses(@Request() req) {
    return this.cultivationService.getCultivationBonuses(req.user.id);
  }

  @Post('cultivate')
  async cultivate(@Request() req, @Body() body: { exp?: number }) {
    // Default exp gain from cultivation session
    const exp = body.exp || 100;
    return this.cultivationService.addCultivationExp(req.user.id, exp);
  }

  @Post('breakthrough')
  async attemptBreakthrough(@Request() req) {
    return this.cultivationService.attemptBreakthrough(req.user.id);
  }

  @Get('techniques')
  async getAllTechniques() {
    return this.cultivationService.getAllTechniques();
  }

  @Post('techniques/:id/learn')
  async learnTechnique(
    @Request() req,
    @Param('id', ParseIntPipe) techniqueId: number,
  ) {
    return this.cultivationService.learnTechnique(req.user.id, techniqueId);
  }

  @Post('techniques/:id/activate')
  async setActiveTechnique(
    @Request() req,
    @Param('id', ParseIntPipe) techniqueId: number,
  ) {
    return this.cultivationService.setActiveTechnique(req.user.id, techniqueId);
  }

  @Post('techniques/deactivate')
  async deactivateTechnique(@Request() req) {
    return this.cultivationService.setActiveTechnique(req.user.id, null);
  }

  // ==========================================
  // TRIBULATION (ĐỘ KIẾP) ENDPOINTS
  // ==========================================

  @Get('tribulation/status')
  async getTribulationStatus(@Request() req) {
    return this.tribulationService.getTribulationStatus(req.user.id);
  }

  @Get('tribulation/check')
  async checkTribulationRequired(@Request() req) {
    return this.tribulationService.checkTribulationRequired(req.user.id);
  }

  @Post('tribulation/trigger')
  async triggerTribulation(@Request() req) {
    return this.tribulationService.triggerTribulation(req.user.id);
  }

  @Post('tribulation/start')
  async startTribulationTest(@Request() req) {
    return this.tribulationService.startTribulationTest(req.user.id);
  }

  @Post('tribulation/answer/:testId')
  async submitTribulationAnswer(
    @Request() req,
    @Param('testId', ParseIntPipe) testId: number,
    @Body() body: { questionId: number; answer: string },
  ) {
    return this.tribulationService.submitAnswer(
      req.user.id,
      testId,
      body.questionId,
      body.answer,
    );
  }

  @Post('tribulation/complete/:testId')
  async completeTribulation(
    @Request() req,
    @Param('testId', ParseIntPipe) testId: number,
  ) {
    return this.tribulationService.completeTribulation(req.user.id, testId);
  }
}
