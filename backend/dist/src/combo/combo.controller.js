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
exports.ComboController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const combo_service_1 = require("./combo.service");
let ComboController = class ComboController {
    comboService;
    constructor(comboService) {
        this.comboService = comboService;
    }
    async getComboStatus(req) {
        return this.comboService.getComboStatus(req.user.id);
    }
    async recordCorrect(req) {
        return this.comboService.recordCorrect(req.user.id);
    }
    async recordWrong(req) {
        return this.comboService.recordWrong(req.user.id);
    }
    async getLeaderboard() {
        return this.comboService.getLeaderboard();
    }
};
exports.ComboController = ComboController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComboController.prototype, "getComboStatus", null);
__decorate([
    (0, common_1.Post)('record/correct'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComboController.prototype, "recordCorrect", null);
__decorate([
    (0, common_1.Post)('record/wrong'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComboController.prototype, "recordWrong", null);
__decorate([
    (0, common_1.Get)('leaderboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ComboController.prototype, "getLeaderboard", null);
exports.ComboController = ComboController = __decorate([
    (0, common_1.Controller)('combo'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [combo_service_1.ComboService])
], ComboController);
//# sourceMappingURL=combo.controller.js.map