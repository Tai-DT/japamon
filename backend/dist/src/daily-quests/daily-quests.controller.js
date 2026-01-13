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
exports.DailyQuestsController = void 0;
const common_1 = require("@nestjs/common");
const daily_quests_service_1 = require("./daily-quests.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let DailyQuestsController = class DailyQuestsController {
    dailyQuestsService;
    constructor(dailyQuestsService) {
        this.dailyQuestsService = dailyQuestsService;
    }
    async getUserDailyQuests(req) {
        return this.dailyQuestsService.getUserDailyQuests(req.user.id);
    }
    async generateDailyQuests(req) {
        return this.dailyQuestsService.generateDailyQuests(req.user.id);
    }
    async claimQuestReward(req, questId) {
        return this.dailyQuestsService.claimQuestReward(req.user.id, questId);
    }
};
exports.DailyQuestsController = DailyQuestsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyQuestsController.prototype, "getUserDailyQuests", null);
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DailyQuestsController.prototype, "generateDailyQuests", null);
__decorate([
    (0, common_1.Post)(':id/claim'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], DailyQuestsController.prototype, "claimQuestReward", null);
exports.DailyQuestsController = DailyQuestsController = __decorate([
    (0, common_1.Controller)('daily-quests'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [daily_quests_service_1.DailyQuestsService])
], DailyQuestsController);
//# sourceMappingURL=daily-quests.controller.js.map