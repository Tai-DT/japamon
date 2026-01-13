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
exports.DailyLoginController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const daily_login_service_1 = require("./daily-login.service");
let DailyLoginController = class DailyLoginController {
    dailyLoginService;
    constructor(dailyLoginService) {
        this.dailyLoginService = dailyLoginService;
    }
    async getLoginStatus(req) {
        return this.dailyLoginService.getLoginStatus(req.user.id);
    }
    async checkLogin(req) {
        return this.dailyLoginService.checkLogin(req.user.id);
    }
    async claimReward(req) {
        return this.dailyLoginService.claimReward(req.user.id);
    }
    async getAllRewards() {
        return this.dailyLoginService.getAllRewards();
    }
};
exports.DailyLoginController = DailyLoginController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyLoginController.prototype, "getLoginStatus", null);
__decorate([
    (0, common_1.Post)('check'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyLoginController.prototype, "checkLogin", null);
__decorate([
    (0, common_1.Post)('claim'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyLoginController.prototype, "claimReward", null);
__decorate([
    (0, common_1.Get)('rewards'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DailyLoginController.prototype, "getAllRewards", null);
exports.DailyLoginController = DailyLoginController = __decorate([
    (0, common_1.Controller)('daily-login'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [daily_login_service_1.DailyLoginService])
], DailyLoginController);
//# sourceMappingURL=daily-login.controller.js.map