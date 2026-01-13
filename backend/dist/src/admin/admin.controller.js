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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    getStatistics() {
        return this.adminService.getStatistics();
    }
    createJapamon(createDto) {
        return this.adminService.createJapamon(createDto);
    }
    findAllJapamons() {
        return this.adminService.findAllJapamons();
    }
    findJapamonById(id) {
        return this.adminService.findJapamonById(id);
    }
    updateJapamon(id, updateDto) {
        return this.adminService.updateJapamon(id, updateDto);
    }
    deleteJapamon(id) {
        this.adminService.deleteJapamon(id);
        return { message: 'Japamon deleted successfully' };
    }
    createVocabCard(createDto) {
        return this.adminService.createVocabCard(createDto);
    }
    findAllVocabCards() {
        return this.adminService.findAllVocabCards();
    }
    findVocabCardById(id) {
        return this.adminService.findVocabCardById(id);
    }
    updateVocabCard(id, updateDto) {
        return this.adminService.updateVocabCard(id, updateDto);
    }
    deleteVocabCard(id) {
        this.adminService.deleteVocabCard(id);
        return { message: 'VocabCard deleted successfully' };
    }
    async getJLPTTests() {
        return this.adminService.getJLPTTests();
    }
    async getJLPTStatistics() {
        return this.adminService.getJLPTStatistics();
    }
    async getUsers() {
        return this.adminService.findAllUsers();
    }
    async getVipUsers() {
        return this.adminService.getVipUsers();
    }
    async getVipStatistics() {
        return this.adminService.getVipStatistics();
    }
    async getAllVipPayments() {
        return this.adminService.getAllVipPayments();
    }
    async activateVipForUser(body) {
        return this.adminService.activateVipForUser(body.userId, body.planId, body.days);
    }
    async deactivateVipForUser(body) {
        return this.adminService.deactivateVipForUser(body.userId);
    }
    async getLockedUsers() {
        return this.adminService.getLockedCultivationUsers();
    }
    async getPendingTribulations() {
        return this.adminService.getPendingTribulations();
    }
    async getCultivationStatistics() {
        return this.adminService.getCultivationStatistics();
    }
    async unlockUserAccount(userId, body) {
        return this.adminService.unlockCultivationAccount(userId, body.penalty);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Post)('japamons'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createJapamon", null);
__decorate([
    (0, common_1.Get)('japamons'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "findAllJapamons", null);
__decorate([
    (0, common_1.Get)('japamons/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "findJapamonById", null);
__decorate([
    (0, common_1.Put)('japamons/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateJapamon", null);
__decorate([
    (0, common_1.Delete)('japamons/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteJapamon", null);
__decorate([
    (0, common_1.Post)('vocab-cards'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createVocabCard", null);
__decorate([
    (0, common_1.Get)('vocab-cards'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "findAllVocabCards", null);
__decorate([
    (0, common_1.Get)('vocab-cards/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "findVocabCardById", null);
__decorate([
    (0, common_1.Put)('vocab-cards/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateVocabCard", null);
__decorate([
    (0, common_1.Delete)('vocab-cards/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteVocabCard", null);
__decorate([
    (0, common_1.Get)('jlpt-tests'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getJLPTTests", null);
__decorate([
    (0, common_1.Get)('jlpt-statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getJLPTStatistics", null);
__decorate([
    (0, common_1.Get)('users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Get)('vip-users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getVipUsers", null);
__decorate([
    (0, common_1.Get)('vip-statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getVipStatistics", null);
__decorate([
    (0, common_1.Get)('vip-payments'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllVipPayments", null);
__decorate([
    (0, common_1.Post)('vip/activate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "activateVipForUser", null);
__decorate([
    (0, common_1.Post)('vip/deactivate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deactivateVipForUser", null);
__decorate([
    (0, common_1.Get)('cultivation/locked-users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getLockedUsers", null);
__decorate([
    (0, common_1.Get)('cultivation/pending-tribulations'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPendingTribulations", null);
__decorate([
    (0, common_1.Get)('cultivation/statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCultivationStatistics", null);
__decorate([
    (0, common_1.Post)('cultivation/unlock/:userId'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "unlockUserAccount", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map