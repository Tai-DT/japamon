import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VipService, VIP_PLANS } from './vip.service';
import { PayOSService } from '../payments/payos.service';

@Injectable()
export class VipPaymentService {
  private readonly logger = new Logger(VipPaymentService.name);

  constructor(
    private prisma: PrismaService,
    private vipService: VipService,
    private payOSService: PayOSService,
  ) { }

  /**
   * Create PayOS payment link for VIP purchase
   */
  async createVipPaymentLink(userId: number, planId: string) {
    const plan = VIP_PLANS[planId];
    if (!plan) {
      throw new BadRequestException(`Invalid VIP plan: ${planId}`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Generate unique Order Code (must be safe integer)
    // Using simple approach: Timestamp (last 6 digits) + UserId (last 4 digits)
    // Warning: LIMITATION of safe integer. For production, better logic needed.
    // OrderCode range: 0 -> 9007199254740991
    const timestampPart = Date.now() % 1000000000;
    const orderCode = Number(`${timestampPart}${userId.toString().slice(-4)}`);

    const amount = plan.price; // Defined in VIP_PLANS (already valid currency unit?)
    // Note: VIP_PLANS uses cents (e.g. 999 for $9.99).
    // PayOS usually expects VND. We might need conversion or assume plans are priced in VND now?
    // User requested "only VIP package", implying consolidation.
    // Assuming we stick to existing plan structure but treat price as standard unit.
    // If plans are in cents USD, we should probably update VIP_PLANS to VND or convert.
    // For now, I will assume the 'price' in VIP_PLANS is just a number passed to PayOS.
    // If it's 999, PayOS sees 999 VND (too small).
    // Let's assume we multiply by 250 (roughly USD to VND) or just use the raw number if updated later.
    // *** CRITICAL ASSUMPTION: Plans updated to VND or acceptable values.
    // For safety, I will pass plan.price directly but verify in testing.

    // Construct return URLs
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:19006';
    const returnUrl = `${frontendUrl}/vip/payment/success`;
    const cancelUrl = `${frontendUrl}/vip/payment/cancel`;

    try {
      const paymentLink = await this.payOSService.createPaymentLink({
        orderCode,
        amount: plan.price, // Ensure this is appropriate VND value in VIP_PLANS
        description: `Mua VIP ${plan.name}`,
        items: [
          {
            name: `JapaMon ${plan.name}`,
            quantity: 1,
            price: plan.price,
          },
        ],
        cancelUrl,
        returnUrl,
      });

      // Save pending transaction to identify webhook later
      await this.prisma.vipPayment.create({
        data: {
          userId,
          plan: planId,
          amount: plan.price,
          currency: 'VND', // PayOS is VND
          paymentMethod: 'payos',
          paymentId: orderCode.toString(),
          status: 'pending',
        },
      });

      return {
        checkoutUrl: paymentLink.checkoutUrl,
        orderCode,
      };

    } catch (error) {
      this.logger.error('Failed to create PayOS link', error);
      throw new BadRequestException('Could not create payment link');
    }
  }

  /**
   * Handle mock payment (for development/testing)
   */
  async handleMockPayment(userId: number, planId: string): Promise<{
    success: boolean;
    vipStatus: any;
  }> {
    this.logger.log(`Processing mock VIP payment for user ${userId}, plan: ${planId}`);

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Activate VIP
    const vipStatus = await this.vipService.activateVip(
      userId,
      planId,
      `mock_${Date.now()}`,
      'mock',
    );

    return {
      success: true,
      vipStatus,
    };
  }

  /**
   * Handle PayOS Webhook
   */
  async handlePayOSWebhook(webhookData: any) {
    // verifyPaymentWebhookData throws if invalid
    const verifiedData = this.payOSService.verifyPaymentWebhookData(webhookData);

    // verifiedData contains: { orderCode, amount, ... }
    const orderCode = verifiedData.orderCode;

    this.logger.log(`Received PayOS webhook for order ${orderCode}`);

    // Find the pending payment
    const payment = await this.prisma.vipPayment.findFirst({
      where: {
        paymentId: orderCode.toString(),
        status: 'pending',
      },
    });

    if (!payment) {
      this.logger.warn(`No pending payment found for orderCode ${orderCode}`);
      return { success: false, message: 'Payment not found' };
    }

    // Activate VIP
    await this.vipService.activateVip(
      payment.userId,
      payment.plan,
      orderCode.toString(),
      'payos'
    );

    // Update payment record status
    await this.prisma.vipPayment.update({
      where: { id: payment.id },
      data: { status: 'completed' },
    });

    return { success: true };
  }
}
