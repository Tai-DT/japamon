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
exports.BattleRoomsController = void 0;
const common_1 = require("@nestjs/common");
const battle_rooms_service_1 = require("./battle-rooms.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let BattleRoomsController = class BattleRoomsController {
    battleRoomsService;
    constructor(battleRoomsService) {
        this.battleRoomsService = battleRoomsService;
    }
    async createRoom(req, body) {
        return this.battleRoomsService.createRoom(req.user.id, body.japamonId, body.battleType, body.level);
    }
    async joinRoom(req, body) {
        return this.battleRoomsService.joinRoom(req.user.id, body.roomCode, body.userJapamonId, body.teamNumber);
    }
    async startBattle(req, roomId) {
        return this.battleRoomsService.startBattle(roomId, req.user.id);
    }
    async submitAnswer(req, roomId, body) {
        return this.battleRoomsService.submitVocabAnswer(roomId, req.user.id, body.vocabCardId, body.answer, body.responseTime);
    }
    async completeBattle(roomId) {
        return this.battleRoomsService.completeBattle(roomId);
    }
    async getRoom(roomId) {
        return this.battleRoomsService.getRoom(roomId);
    }
    async getRoomByCode(code) {
        return this.battleRoomsService.getRoomByCode(code);
    }
};
exports.BattleRoomsController = BattleRoomsController;
__decorate([
    (0, common_1.Post)('create'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "createRoom", null);
__decorate([
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "joinRoom", null);
__decorate([
    (0, common_1.Post)(':id/start'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "startBattle", null);
__decorate([
    (0, common_1.Post)(':id/answer'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "submitAnswer", null);
__decorate([
    (0, common_1.Post)(':id/complete'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "completeBattle", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "getRoom", null);
__decorate([
    (0, common_1.Get)('code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BattleRoomsController.prototype, "getRoomByCode", null);
exports.BattleRoomsController = BattleRoomsController = __decorate([
    (0, common_1.Controller)('battle-rooms'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [battle_rooms_service_1.BattleRoomsService])
], BattleRoomsController);
//# sourceMappingURL=battle-rooms.controller.js.map