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
exports.EnergyController = void 0;
const common_1 = require("@nestjs/common");
const energy_service_1 = require("./energy.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let EnergyController = class EnergyController {
    energyService;
    constructor(energyService) {
        this.energyService = energyService;
    }
    async getEnergyInfo(req) {
        return this.energyService.getEnergyInfo(req.user.id);
    }
    async regenerateEnergy(req) {
        return this.energyService.regenerateEnergy(req.user.id);
    }
    async refillEnergy(req, body) {
        const amount = body?.amount || 50;
        return this.energyService.refillEnergy(req.user.id, amount);
    }
};
exports.EnergyController = EnergyController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EnergyController.prototype, "getEnergyInfo", null);
__decorate([
    (0, common_1.Post)('regenerate'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EnergyController.prototype, "regenerateEnergy", null);
__decorate([
    (0, common_1.Post)('refill'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], EnergyController.prototype, "refillEnergy", null);
exports.EnergyController = EnergyController = __decorate([
    (0, common_1.Controller)('energy'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [energy_service_1.EnergyService])
], EnergyController);
//# sourceMappingURL=energy.controller.js.map