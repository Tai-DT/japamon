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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VipController = void 0;
const common_1 = require("@nestjs/common");
const vip_service_1 = require("./vip.service");
const vip_payment_service_1 = require("./vip-payment.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let VipController = class VipController {
    vipService;
    vipPaymentService;
    constructor(vipService, vipPaymentService) {
        this.vipService = vipService;
        this.vipPaymentService = vipPaymentService;
    }
    getVipPlans() {
        return this.vipService.getVipPlans();
    }
    getVipPlan(planId) {
        return this.vipService.getVipPlan(planId);
    }
    async getVipStatus(req) {
        return this.vipService.checkVipStatus(req.user.id);
    }
    async getVipBenefits(req) {
        return this.vipService.getVipBenefits(req.user.id);
    }
    async createPaymentLink(req, body) {
        if (!body.planId) {
            throw new Error('planId is required');
        }
        return this.vipPaymentService.createVipPaymentLink(req.user.id, body.planId);
    }
    async handleMockPayment(req, body) {
        if (!body.planId) {
            throw new Error('planId is required');
        }
        return this.vipPaymentService.handleMockPayment(req.user.id, body.planId);
    }
    async getPaymentHistory(req) {
        return this.vipService.getPaymentHistory(req.user.id);
    }
    async cancelVip(req) {
        await this.vipService.cancelVip(req.user.id);
        return { success: true, message: 'VIP cancelled successfully' };
    }
    async handleWebhook(webhookData) {
        return this.vipPaymentService.handlePayOSWebhook(webhookData);
    }
};
exports.VipController = VipController;
__decorate([
    (0, common_1.Get)('plans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], VipController.prototype, "getVipPlans", null);
__decorate([
    (0, common_1.Get)('plans/:planId'),
    __param(0, (0, common_1.Param)('planId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], VipController.prototype, "getVipPlan", null);
__decorate([
    (0, common_1.Get)('status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "getVipStatus", null);
__decorate([
    (0, common_1.Get)('benefits'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "getVipBenefits", null);
__decorate([
    (0, common_1.Post)('purchase'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "createPaymentLink", null);
__decorate([
    (0, common_1.Post)('payment/mock'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "handleMockPayment", null);
__decorate([
    (0, common_1.Get)('payments'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "getPaymentHistory", null);
__decorate([
    (0, common_1.Post)('cancel'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "cancelVip", null);
__decorate([
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VipController.prototype, "handleWebhook", null);
exports.VipController = VipController = __decorate([
    (0, common_1.Controller)('vip'),
    __metadata("design:paramtypes", [vip_service_1.VipService,
        vip_payment_service_1.VipPaymentService])
], VipController);
//# sourceMappingURL=vip.controller.js.map