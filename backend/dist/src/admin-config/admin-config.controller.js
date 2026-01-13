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
exports.AdminConfigController = void 0;
const common_1 = require("@nestjs/common");
const admin_config_service_1 = require("./admin-config.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let AdminConfigController = class AdminConfigController {
    adminConfigService;
    constructor(adminConfigService) {
        this.adminConfigService = adminConfigService;
    }
    async getAllConfigs() {
        return this.adminConfigService.getAllConfigs();
    }
    async getConfig(key) {
        return { value: await this.adminConfigService.getConfig(key) };
    }
    async setConfig(body) {
        return this.adminConfigService.setConfig(body.key, body.value, body.description);
    }
    async setFreePkAttempts(body) {
        return this.adminConfigService.setFreePkAttemptsLimit(body.limit);
    }
    async resetFreeAttempts() {
        return this.adminConfigService.resetFreeUserAttempts();
    }
};
exports.AdminConfigController = AdminConfigController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminConfigController.prototype, "getAllConfigs", null);
__decorate([
    (0, common_1.Get)(':key'),
    __param(0, (0, common_1.Param)('key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminConfigController.prototype, "getConfig", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminConfigController.prototype, "setConfig", null);
__decorate([
    (0, common_1.Post)('free-pk-attempts'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminConfigController.prototype, "setFreePkAttempts", null);
__decorate([
    (0, common_1.Post)('reset-free-attempts'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminConfigController.prototype, "resetFreeAttempts", null);
exports.AdminConfigController = AdminConfigController = __decorate([
    (0, common_1.Controller)('admin/config'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [admin_config_service_1.AdminConfigService])
], AdminConfigController);
//# sourceMappingURL=admin-config.controller.js.map