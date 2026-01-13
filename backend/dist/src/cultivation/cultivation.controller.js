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
exports.CultivationController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const cultivation_service_1 = require("./cultivation.service");
const tribulation_service_1 = require("./tribulation.service");
let CultivationController = class CultivationController {
    cultivationService;
    tribulationService;
    constructor(cultivationService, tribulationService) {
        this.cultivationService = cultivationService;
        this.tribulationService = tribulationService;
    }
    async getAllRealms() {
        return this.cultivationService.getAllRealms();
    }
    async getCultivationStatus(req) {
        return this.cultivationService.getOrCreateCultivation(req.user.id);
    }
    async getCultivationBonuses(req) {
        return this.cultivationService.getCultivationBonuses(req.user.id);
    }
    async cultivate(req, body) {
        const exp = body.exp || 100;
        return this.cultivationService.addCultivationExp(req.user.id, exp);
    }
    async attemptBreakthrough(req) {
        return this.cultivationService.attemptBreakthrough(req.user.id);
    }
    async getAllTechniques() {
        return this.cultivationService.getAllTechniques();
    }
    async learnTechnique(req, techniqueId) {
        return this.cultivationService.learnTechnique(req.user.id, techniqueId);
    }
    async setActiveTechnique(req, techniqueId) {
        return this.cultivationService.setActiveTechnique(req.user.id, techniqueId);
    }
    async deactivateTechnique(req) {
        return this.cultivationService.setActiveTechnique(req.user.id, null);
    }
    async getTribulationStatus(req) {
        return this.tribulationService.getTribulationStatus(req.user.id);
    }
    async checkTribulationRequired(req) {
        return this.tribulationService.checkTribulationRequired(req.user.id);
    }
    async triggerTribulation(req) {
        return this.tribulationService.triggerTribulation(req.user.id);
    }
    async startTribulationTest(req) {
        return this.tribulationService.startTribulationTest(req.user.id);
    }
    async submitTribulationAnswer(req, testId, body) {
        return this.tribulationService.submitAnswer(req.user.id, testId, body.questionId, body.answer);
    }
    async completeTribulation(req, testId) {
        return this.tribulationService.completeTribulation(req.user.id, testId);
    }
};
exports.CultivationController = CultivationController;
__decorate([
    (0, common_1.Get)('realms'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "getAllRealms", null);
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "getCultivationStatus", null);
__decorate([
    (0, common_1.Get)('bonuses'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "getCultivationBonuses", null);
__decorate([
    (0, common_1.Post)('cultivate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "cultivate", null);
__decorate([
    (0, common_1.Post)('breakthrough'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "attemptBreakthrough", null);
__decorate([
    (0, common_1.Get)('techniques'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "getAllTechniques", null);
__decorate([
    (0, common_1.Post)('techniques/:id/learn'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "learnTechnique", null);
__decorate([
    (0, common_1.Post)('techniques/:id/activate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "setActiveTechnique", null);
__decorate([
    (0, common_1.Post)('techniques/deactivate'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "deactivateTechnique", null);
__decorate([
    (0, common_1.Get)('tribulation/status'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "getTribulationStatus", null);
__decorate([
    (0, common_1.Get)('tribulation/check'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "checkTribulationRequired", null);
__decorate([
    (0, common_1.Post)('tribulation/trigger'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "triggerTribulation", null);
__decorate([
    (0, common_1.Post)('tribulation/start'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "startTribulationTest", null);
__decorate([
    (0, common_1.Post)('tribulation/answer/:testId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('testId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "submitTribulationAnswer", null);
__decorate([
    (0, common_1.Post)('tribulation/complete/:testId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('testId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], CultivationController.prototype, "completeTribulation", null);
exports.CultivationController = CultivationController = __decorate([
    (0, common_1.Controller)('cultivation'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [cultivation_service_1.CultivationService,
        tribulation_service_1.TribulationService])
], CultivationController);
//# sourceMappingURL=cultivation.controller.js.map