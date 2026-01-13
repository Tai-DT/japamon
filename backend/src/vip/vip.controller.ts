import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Headers,
  Req,
  BadRequestException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { VipService } from './vip.service';
import { VipPaymentService } from './vip-payment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vip')
export class VipController {
  constructor(
    private readonly vipService: VipService,
    private readonly vipPaymentService: VipPaymentService,
  ) { }

  /**
   * Get all available VIP plans
   */
  @Get('plans')
  getVipPlans() {
    return this.vipService.getVipPlans();
  }

  /**
   * Get VIP plan details
   */
  @Get('plans/:planId')
  getVipPlan(@Param('planId') planId: string) {
    return this.vipService.getVipPlan(planId);
  }

  /**
   * Check user's VIP status
   */
  @Get('status')
  @UseGuards(JwtAuthGuard)
  async getVipStatus(@Request() req: any) {
    return this.vipService.checkVipStatus(req.user.id);
  }

  /**
   * Get VIP benefits
   */
  @Get('benefits')
  @UseGuards(JwtAuthGuard)
  async getVipBenefits(@Request() req: any) {
    return this.vipService.getVipBenefits(req.user.id);
  }

  /**
   * Create payment link for VIP purchase
   */
  @Post('purchase')
  @UseGuards(JwtAuthGuard)
  async createPaymentLink(
    @Request() req: any,
    @Body() body: { planId: string },
  ) {
    if (!body.planId) {
      throw new Error('planId is required');
    }
    // Returns { checkoutUrl, orderCode }
    return this.vipPaymentService.createVipPaymentLink(req.user.id, body.planId);
  }

  /**
   * Handle mock payment (for development)
   */
  @Post('payment/mock')
  @UseGuards(JwtAuthGuard)
  async handleMockPayment(
    @Request() req: any,
    @Body() body: { planId: string },
  ) {
    if (!body.planId) {
      throw new Error('planId is required');
    }
    return this.vipPaymentService.handleMockPayment(req.user.id, body.planId);
  }

  /**
   * Get payment history
   */
  @Get('payments')
  @UseGuards(JwtAuthGuard)
  async getPaymentHistory(@Request() req: any) {
    return this.vipService.getPaymentHistory(req.user.id);
  }

  /**
   * Cancel VIP (user request)
   */
  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  async cancelVip(@Request() req: any) {
    await this.vipService.cancelVip(req.user.id);
    return { success: true, message: 'VIP cancelled successfully' };
  }

  /**
   * PayOS webhook for VIP payments
   */
  @Post('webhook')
  async handleWebhook(@Body() webhookData: any) {
    // PayOS sends the signature inside the webhookData object
    // Verify and handle
    return this.vipPaymentService.handlePayOSWebhook(webhookData);
  }
}
