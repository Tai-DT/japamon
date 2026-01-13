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
exports.DungeonsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const dungeons_service_1 = require("./dungeons.service");
let DungeonsController = class DungeonsController {
    dungeonsService;
    constructor(dungeonsService) {
        this.dungeonsService = dungeonsService;
    }
    async getAvailableDungeons(req) {
        return this.dungeonsService.getAvailableDungeons(req.user.id);
    }
    async getCurrentRun(req) {
        return this.dungeonsService.getCurrentRun(req.user.id);
    }
    async enterDungeon(req, dungeonId) {
        return this.dungeonsService.enterDungeon(req.user.id, dungeonId);
    }
    async progressFloor(req, runId, body) {
        return this.dungeonsService.progressFloor(req.user.id, runId, body.answer, body.vocabCardId);
    }
    async abandonRun(req, runId) {
        return this.dungeonsService.abandonRun(req.user.id, runId);
    }
    async getDungeonHistory(req) {
        return this.dungeonsService.getDungeonHistory(req.user.id);
    }
};
exports.DungeonsController = DungeonsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "getAvailableDungeons", null);
__decorate([
    (0, common_1.Get)('current'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "getCurrentRun", null);
__decorate([
    (0, common_1.Post)('enter/:dungeonId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('dungeonId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "enterDungeon", null);
__decorate([
    (0, common_1.Post)('progress/:runId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('runId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "progressFloor", null);
__decorate([
    (0, common_1.Post)('abandon/:runId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('runId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "abandonRun", null);
__decorate([
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DungeonsController.prototype, "getDungeonHistory", null);
exports.DungeonsController = DungeonsController = __decorate([
    (0, common_1.Controller)('dungeons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [dungeons_service_1.DungeonsService])
], DungeonsController);
//# sourceMappingURL=dungeons.controller.js.map