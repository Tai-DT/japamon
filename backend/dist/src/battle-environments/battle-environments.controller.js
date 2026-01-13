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
exports.BattleEnvironmentsController = void 0;
const common_1 = require("@nestjs/common");
const battle_environments_service_1 = require("./battle-environments.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let BattleEnvironmentsController = class BattleEnvironmentsController {
    environmentsService;
    constructor(environmentsService) {
        this.environmentsService = environmentsService;
    }
    async getAllEnvironments() {
        return this.environmentsService.getAllEnvironments();
    }
    async getEnvironmentById(id) {
        return this.environmentsService.getEnvironmentById(id);
    }
    async getRandomEnvironment() {
        return this.environmentsService.getRandomEnvironment();
    }
    async seedEnvironments(req) {
        return this.environmentsService.seedEnvironments();
    }
};
exports.BattleEnvironmentsController = BattleEnvironmentsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BattleEnvironmentsController.prototype, "getAllEnvironments", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], BattleEnvironmentsController.prototype, "getEnvironmentById", null);
__decorate([
    (0, common_1.Get)('random'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BattleEnvironmentsController.prototype, "getRandomEnvironment", null);
__decorate([
    (0, common_1.Post)('seed'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BattleEnvironmentsController.prototype, "seedEnvironments", null);
exports.BattleEnvironmentsController = BattleEnvironmentsController = __decorate([
    (0, common_1.Controller)('battle-environments'),
    __metadata("design:paramtypes", [battle_environments_service_1.BattleEnvironmentsService])
], BattleEnvironmentsController);
//# sourceMappingURL=battle-environments.controller.js.map