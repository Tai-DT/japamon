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
exports.BotHuntController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const bot_hunt_service_1 = require("./bot-hunt.service");
let BotHuntController = class BotHuntController {
    botHuntService;
    constructor(botHuntService) {
        this.botHuntService = botHuntService;
    }
    async getAvailableBots(req) {
        return this.botHuntService.getAvailableBots(req.user.id);
    }
    async startHunt(req, botId) {
        return this.botHuntService.startHunt(req.user.id, botId);
    }
    async attack(req, sessionId, body) {
        return this.botHuntService.attack(req.user.id, sessionId, body.answer, body.vocabCardId);
    }
    async flee(req, sessionId) {
        return this.botHuntService.flee(req.user.id, sessionId);
    }
    async getHuntHistory(req) {
        return this.botHuntService.getHuntHistory(req.user.id);
    }
};
exports.BotHuntController = BotHuntController;
__decorate([
    (0, common_1.Get)('bots'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotHuntController.prototype, "getAvailableBots", null);
__decorate([
    (0, common_1.Post)('start/:botId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('botId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], BotHuntController.prototype, "startHunt", null);
__decorate([
    (0, common_1.Post)('attack/:sessionId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('sessionId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], BotHuntController.prototype, "attack", null);
__decorate([
    (0, common_1.Post)('flee/:sessionId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('sessionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], BotHuntController.prototype, "flee", null);
__decorate([
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BotHuntController.prototype, "getHuntHistory", null);
exports.BotHuntController = BotHuntController = __decorate([
    (0, common_1.Controller)('bot-hunt'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [bot_hunt_service_1.BotHuntService])
], BotHuntController);
//# sourceMappingURL=bot-hunt.controller.js.map