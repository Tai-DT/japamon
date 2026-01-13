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
exports.AccountLimitsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const account_limits_service_1 = require("./account-limits.service");
let AccountLimitsController = class AccountLimitsController {
    accountLimitsService;
    constructor(accountLimitsService) {
        this.accountLimitsService = accountLimitsService;
    }
    async getLimitsStatus(req) {
        return this.accountLimitsService.getLimitsStatus(req.user.id);
    }
    async checkStudyLimit(req) {
        return this.accountLimitsService.canPerformAction(req.user.id, 'study');
    }
    async checkBattleLimit(req) {
        return this.accountLimitsService.canPerformAction(req.user.id, 'battle');
    }
    async checkGachaLimit(req) {
        return this.accountLimitsService.canPerformAction(req.user.id, 'gacha');
    }
    async checkDungeonLimit(req) {
        return this.accountLimitsService.canPerformAction(req.user.id, 'dungeon');
    }
};
exports.AccountLimitsController = AccountLimitsController;
__decorate([
    (0, common_1.Get)('limits'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountLimitsController.prototype, "getLimitsStatus", null);
__decorate([
    (0, common_1.Get)('check/study'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountLimitsController.prototype, "checkStudyLimit", null);
__decorate([
    (0, common_1.Get)('check/battle'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountLimitsController.prototype, "checkBattleLimit", null);
__decorate([
    (0, common_1.Get)('check/gacha'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountLimitsController.prototype, "checkGachaLimit", null);
__decorate([
    (0, common_1.Get)('check/dungeon'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AccountLimitsController.prototype, "checkDungeonLimit", null);
exports.AccountLimitsController = AccountLimitsController = __decorate([
    (0, common_1.Controller)('account-limits'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [account_limits_service_1.AccountLimitsService])
], AccountLimitsController);
//# sourceMappingURL=account-limits.controller.js.map