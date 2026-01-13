import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  // Statistics
  @Get('statistics')
  getStatistics() {
    return this.adminService.getStatistics();
  }

  // Japamon CRUD
  @Post('japamons')
  createJapamon(@Body() createDto: any) {
    return this.adminService.createJapamon(createDto);
  }

  @Get('japamons')
  findAllJapamons() {
    return this.adminService.findAllJapamons();
  }

  @Get('japamons/:id')
  findJapamonById(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.findJapamonById(id);
  }

  @Put('japamons/:id')
  updateJapamon(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: any,
  ) {
    return this.adminService.updateJapamon(id, updateDto);
  }

  @Delete('japamons/:id')
  deleteJapamon(@Param('id', ParseIntPipe) id: number) {
    this.adminService.deleteJapamon(id);
    return { message: 'Japamon deleted successfully' };
  }

  // VocabCard CRUD
  @Post('vocab-cards')
  createVocabCard(@Body() createDto: any) {
    return this.adminService.createVocabCard(createDto);
  }

  @Get('vocab-cards')
  findAllVocabCards() {
    return this.adminService.findAllVocabCards();
  }

  @Get('vocab-cards/:id')
  findVocabCardById(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.findVocabCardById(id);
  }

  @Put('vocab-cards/:id')
  updateVocabCard(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: any,
  ) {
    return this.adminService.updateVocabCard(id, updateDto);
  }

  @Delete('vocab-cards/:id')
  deleteVocabCard(@Param('id', ParseIntPipe) id: number) {
    this.adminService.deleteVocabCard(id);
    return { message: 'VocabCard deleted successfully' };
  }

  // JLPT Test endpoints
  @Get('jlpt-tests')
  async getJLPTTests() {
    return this.adminService.getJLPTTests();
  }

  @Get('jlpt-statistics')
  async getJLPTStatistics() {
    return this.adminService.getJLPTStatistics();
  }

  // User Management
  @Get('users')
  async getUsers() {
    return this.adminService.findAllUsers();
  }

  // VIP Management endpoints
  @Get('vip-users')
  async getVipUsers() {
    return this.adminService.getVipUsers();
  }

  @Get('vip-statistics')
  async getVipStatistics() {
    return this.adminService.getVipStatistics();
  }

  @Get('vip-payments')
  async getAllVipPayments() {
    return this.adminService.getAllVipPayments();
  }

  @Post('vip/activate')
  async activateVipForUser(
    @Body() body: { userId: number; planId: string; days: number },
  ) {
    return this.adminService.activateVipForUser(body.userId, body.planId, body.days);
  }

  @Post('vip/deactivate')
  async deactivateVipForUser(@Body() body: { userId: number }) {
    return this.adminService.deactivateVipForUser(body.userId);
  }

  // Cultivation Management endpoints
  @Get('cultivation/locked-users')
  async getLockedUsers() {
    return this.adminService.getLockedCultivationUsers();
  }

  @Get('cultivation/pending-tribulations')
  async getPendingTribulations() {
    return this.adminService.getPendingTribulations();
  }

  @Get('cultivation/statistics')
  async getCultivationStatistics() {
    return this.adminService.getCultivationStatistics();
  }

  @Post('cultivation/unlock/:userId')
  async unlockUserAccount(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() body: { penalty: 'reset_realm' | 'reset_exp' | 'none' },
  ) {
    return this.adminService.unlockCultivationAccount(userId, body.penalty);
  }
}

