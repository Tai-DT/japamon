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
exports.JLPTController = void 0;
const common_1 = require("@nestjs/common");
const jlpt_service_1 = require("./jlpt.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let JLPTController = class JLPTController {
    jlptService;
    constructor(jlptService) {
        this.jlptService = jlptService;
    }
    getConfig(level) {
        return this.jlptService.getConfig(level);
    }
    async startTest(req, body) {
        if (!body.jlptLevel) {
            throw new common_1.BadRequestException('jlptLevel is required');
        }
        const userId = req.user.id;
        return this.jlptService.startTest(userId, body.jlptLevel);
    }
    async getTest(req, testId) {
        const userId = req.user.id;
        return this.jlptService.getTest(testId, userId);
    }
    async submitAnswer(req, testId, body) {
        if (!body.questionId || !body.answer) {
            throw new common_1.BadRequestException('questionId and answer are required');
        }
        return this.jlptService.submitAnswer(testId, body.questionId, body.answer);
    }
    async completeTest(req, testId) {
        return this.jlptService.completeTest(testId);
    }
    async getUserTests(req, jlptLevel) {
        const userId = req.user.id;
        return this.jlptService.getUserTests(userId, jlptLevel);
    }
    async getStatistics(req) {
        const userId = req.user.id;
        return this.jlptService.getTestStatistics(userId);
    }
};
exports.JLPTController = JLPTController;
__decorate([
    (0, common_1.Get)('config/:level'),
    __param(0, (0, common_1.Param)('level')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], JLPTController.prototype, "getConfig", null);
__decorate([
    (0, common_1.Post)('start'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "startTest", null);
__decorate([
    (0, common_1.Get)('test/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "getTest", null);
__decorate([
    (0, common_1.Post)('test/:id/answer'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "submitAnswer", null);
__decorate([
    (0, common_1.Post)('test/:id/complete'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "completeTest", null);
__decorate([
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('jlptLevel')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "getUserTests", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], JLPTController.prototype, "getStatistics", null);
exports.JLPTController = JLPTController = __decorate([
    (0, common_1.Controller)('jlpt'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [jlpt_service_1.JLPTService])
], JLPTController);
//# sourceMappingURL=jlpt.controller.js.map