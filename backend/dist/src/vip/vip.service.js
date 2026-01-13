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
var VipService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VipService = exports.VIP_PLANS = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const schedule_1 = require("@nestjs/schedule");
exports.VIP_PLANS = {
    monthly: {
        id: 'monthly',
        name: 'VIP Monthly',
        duration: 30,
        price: 250000,
        priceDisplay: '250.000đ',
        features: [
            'Unlimited energy',
            'Unlock all Japamons',
            'Priority support',
            'Advanced statistics',
            'Ad-free experience',
            'Exclusive VIP badge',
        ],
    },
    yearly: {
        id: 'yearly',
        name: 'VIP Yearly',
        duration: 365,
        price: 2500000,
        priceDisplay: '2.500.000đ',
        features: [
            'All monthly features',
            'Save 17% vs monthly',
            'Early access to new features',
            'Exclusive yearly badge',
        ],
    },
    lifetime: {
        id: 'lifetime',
        name: 'VIP Lifetime',
        duration: 99999,
        price: 12500000,
        priceDisplay: '12.500.000đ',
        features: [
            'All yearly features',
            'Lifetime access',
            'No recurring payments',
            'Exclusive lifetime badge',
            'VIP support forever',
        ],
    },
};
let VipService = VipService_1 = class VipService {
    prisma;
    logger = new common_1.Logger(VipService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    getVipPlans() {
        return Object.values(exports.VIP_PLANS);
    }
    getVipPlan(planId) {
        const plan = exports.VIP_PLANS[planId];
        if (!plan) {
            throw new common_1.BadRequestException(`Invalid VIP plan: ${planId}`);
        }
        return plan;
    }
    async checkVipStatus(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                isVip: true,
                vipExpiresAt: true,
                vipPlan: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.isVip && user.vipExpiresAt) {
            const now = new Date();
            if (user.vipExpiresAt < now) {
                await this.prisma.user.update({
                    where: { id: userId },
                    data: {
                        isVip: false,
                        vipLevel: 0,
                        vipExpiresAt: null,
                        vipPlan: null,
                    },
                });
                return {
                    isVip: false,
                    vipExpiresAt: null,
                    vipPlan: null,
                    daysRemaining: null,
                };
            }
            const daysRemaining = Math.ceil((user.vipExpiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            return {
                isVip: true,
                vipExpiresAt: user.vipExpiresAt,
                vipPlan: user.vipPlan,
                daysRemaining,
            };
        }
        return {
            isVip: user.isVip || false,
            vipExpiresAt: user.vipExpiresAt,
            vipPlan: user.vipPlan,
            daysRemaining: null,
        };
    }
    async activateVip(userId, planId, paymentId, paymentMethod = 'mock') {
        const plan = this.getVipPlan(planId);
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const now = new Date();
        let expiresAt;
        if (planId === 'lifetime') {
            expiresAt = new Date(now.getTime() + 99999 * 24 * 60 * 60 * 1000);
        }
        else {
            if (user.isVip && user.vipExpiresAt && user.vipExpiresAt > now) {
                expiresAt = new Date(user.vipExpiresAt.getTime() + plan.duration * 24 * 60 * 60 * 1000);
            }
            else {
                expiresAt = new Date(now.getTime() + plan.duration * 24 * 60 * 60 * 1000);
            }
        }
        const payment = await this.prisma.vipPayment.create({
            data: {
                userId,
                plan: planId,
                amount: plan.price,
                currency: 'usd',
                paymentMethod,
                paymentId: paymentId || `mock_${Date.now()}`,
                status: 'completed',
                vipExpiresAt: expiresAt,
            },
        });
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                isVip: true,
                vipLevel: 1,
                vipExpiresAt: expiresAt,
                vipPlan: planId,
                isPremium: true,
                premiumUntil: expiresAt,
            },
        });
        this.logger.log(`VIP activated for user ${userId}, plan: ${planId}, expires: ${expiresAt}`);
        return {
            isVip: updatedUser.isVip,
            vipExpiresAt: updatedUser.vipExpiresAt,
            vipPlan: updatedUser.vipPlan,
        };
    }
    async getPaymentHistory(userId) {
        return this.prisma.vipPayment.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getVipBenefits(userId) {
        const status = await this.checkVipStatus(userId);
        if (!status.isVip) {
            return {
                hasVip: false,
                benefits: [],
                currentPlan: null,
            };
        }
        const plan = status.vipPlan ? exports.VIP_PLANS[status.vipPlan] : null;
        const benefits = plan ? plan.features : [];
        return {
            hasVip: true,
            benefits,
            currentPlan: status.vipPlan,
        };
    }
    async cancelVip(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                isVip: false,
                vipLevel: 0,
                vipExpiresAt: null,
                vipPlan: null,
                isPremium: false,
                premiumUntil: null,
            },
        });
        this.logger.log(`VIP cancelled for user ${userId}`);
    }
    async checkExpiredVips() {
        const now = new Date();
        const expiredUsers = await this.prisma.user.findMany({
            where: {
                isVip: true,
                vipExpiresAt: {
                    lt: now,
                },
            },
        });
        if (expiredUsers.length > 0) {
            await this.prisma.user.updateMany({
                where: {
                    id: { in: expiredUsers.map((u) => u.id) },
                },
                data: {
                    isVip: false,
                    vipLevel: 0,
                    vipExpiresAt: null,
                    vipPlan: null,
                    isPremium: false,
                    premiumUntil: null,
                },
            });
            this.logger.log(`Expired VIP for ${expiredUsers.length} users`);
        }
        return expiredUsers.length;
    }
};
exports.VipService = VipService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], VipService.prototype, "checkExpiredVips", null);
exports.VipService = VipService = VipService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VipService);
//# sourceMappingURL=vip.service.js.map