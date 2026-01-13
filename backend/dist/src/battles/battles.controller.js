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
exports.BattlesController = void 0;
const common_1 = require("@nestjs/common");
const battles_service_1 = require("./battles.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let BattlesController = class BattlesController {
    battlesService;
    constructor(battlesService) {
        this.battlesService = battlesService;
    }
    async createBattle(req, body) {
        if (!body.opponentId || !body.opponentJapamonId) {
            throw new common_1.BadRequestException('Opponent and opponent Japamon are required');
        }
        const battle = await this.battlesService.createVocabBattle(req.user.id, body.japamonId, body.battleType || 'vocab', body.opponentId, body.opponentJapamonId);
        return battle;
    }
    async submitVocabAnswer(req, battleId, body) {
        return this.battlesService.submitVocabAnswer(battleId, req.user.id, body.vocabCardId, body.answer, body.responseTime);
    }
    async makeMove(req, battleId, body) {
        return this.battlesService.makeMove(battleId, req.user.id, body.moveType);
    }
    async getBattle(battleId) {
        return this.battlesService.getBattle(battleId);
    }
    async getMyBattles(req) {
        return this.battlesService.getUserBattles(req.user.id);
    }
    async findOpponent(req) {
        return this.battlesService.findOpponent(req.user.id);
    }
};
exports.BattlesController = BattlesController;
__decorate([
    (0, common_1.Post)('create'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "createBattle", null);
__decorate([
    (0, common_1.Post)(':id/vocab-answer'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "submitVocabAnswer", null);
__decorate([
    (0, common_1.Post)(':id/move'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "makeMove", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "getBattle", null);
__decorate([
    (0, common_1.Get)('my-battles'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "getMyBattles", null);
__decorate([
    (0, common_1.Get)('find-opponent'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BattlesController.prototype, "findOpponent", null);
exports.BattlesController = BattlesController = __decorate([
    (0, common_1.Controller)('battles'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [battles_service_1.BattlesService])
], BattlesController);
//# sourceMappingURL=battles.controller.js.map