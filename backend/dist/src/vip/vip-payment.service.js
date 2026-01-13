"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var VipPaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VipPaymentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const vip_service_1 = require("./vip.service");
const payos_service_1 = require("../payments/payos.service");
let VipPaymentService = VipPaymentService_1 = class VipPaymentService {
    prisma;
    vipService;
    payOSService;
    logger = new common_1.Logger(VipPaymentService_1.name);
    constructor(prisma, vipService, payOSService) {
        this.prisma = prisma;
        this.vipService = vipService;
        this.payOSService = payOSService;
    }
    async createVipPaymentLink(userId, planId) {
        const plan = vip_service_1.VIP_PLANS[planId];
        if (!plan) {
            throw new common_1.BadRequestException(`Invalid VIP plan: ${planId}`);
        }
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const timestampPart = Date.now() % 1000000000;
        const orderCode = Number(`${timestampPart}${userId.toString().slice(-4)}`);
        const amount = plan.price;
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:19006';
        const returnUrl = `${frontendUrl}/vip/payment/success`;
        const cancelUrl = `${frontendUrl}/vip/payment/cancel`;
        try {
            const paymentLink = await this.payOSService.createPaymentLink({
                orderCode,
                amount: plan.price,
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
            await this.prisma.vipPayment.create({
                data: {
                    userId,
                    plan: planId,
                    amount: plan.price,
                    currency: 'VND',
                    paymentMethod: 'payos',
                    paymentId: orderCode.toString(),
                    status: 'pending',
                },
            });
            return {
                checkoutUrl: paymentLink.checkoutUrl,
                orderCode,
            };
        }
        catch (error) {
            this.logger.error('Failed to create PayOS link', error);
            throw new common_1.BadRequestException('Could not create payment link');
        }
    }
    async handleMockPayment(userId, planId) {
        this.logger.log(`Processing mock VIP payment for user ${userId}, plan: ${planId}`);
        await new Promise((resolve) => setTimeout(resolve, 500));
        const vipStatus = await this.vipService.activateVip(userId, planId, `mock_${Date.now()}`, 'mock');
        return {
            success: true,
            vipStatus,
        };
    }
    async handlePayOSWebhook(webhookData) {
        const verifiedData = this.payOSService.verifyPaymentWebhookData(webhookData);
        const orderCode = verifiedData.orderCode;
        this.logger.log(`Received PayOS webhook for order ${orderCode}`);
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
        await this.vipService.activateVip(payment.userId, payment.plan, orderCode.toString(), 'payos');
        await this.prisma.vipPayment.update({
            where: { id: payment.id },
            data: { status: 'completed' },
        });
        return { success: true };
    }
};
exports.VipPaymentService = VipPaymentService;
exports.VipPaymentService = VipPaymentService = VipPaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        vip_service_1.VipService,
        payos_service_1.PayOSService])
], VipPaymentService);
//# sourceMappingURL=vip-payment.service.js.map