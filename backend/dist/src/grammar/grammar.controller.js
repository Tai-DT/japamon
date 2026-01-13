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
exports.GrammarController = void 0;
const common_1 = require("@nestjs/common");
const grammar_service_1 = require("./grammar.service");
const grammar_quiz_service_1 = require("./grammar-quiz.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let GrammarController = class GrammarController {
    grammarService;
    grammarQuizService;
    constructor(grammarService, grammarQuizService) {
        this.grammarService = grammarService;
        this.grammarQuizService = grammarQuizService;
    }
    async findAll(jlptLevel, category) {
        return this.grammarService.findAll(jlptLevel, category);
    }
    async findOne(id) {
        return this.grammarService.findOne(parseInt(id));
    }
    async findByStructure(structure) {
        return this.grammarService.findByStructure(structure);
    }
    async create(req, data) {
        return this.grammarService.create(data);
    }
    async update(req, id, data) {
        return this.grammarService.update(parseInt(id), data);
    }
    async delete(req, id) {
        return this.grammarService.delete(parseInt(id));
    }
    async seedN5(req) {
        return this.grammarService.seedN5Grammar();
    }
    async seedLevel(req, level) {
        return this.grammarService.seedData(level);
    }
    async getStudyProgress(userId, grammarId) {
        return this.grammarService.getStudyProgress(parseInt(userId), grammarId ? parseInt(grammarId) : undefined);
    }
    async updateStudyProgress(req, body) {
        const userId = req.user?.id;
        if (!userId) {
            throw new Error('User not authenticated');
        }
        return this.grammarService.updateStudyProgress(userId, body.grammarId, body.isCorrect);
    }
    async generateQuiz(req, jlptLevel, count, types) {
        const userId = req.user.id;
        const questionTypes = types
            ? types.split(',')
            : undefined;
        const questions = await this.grammarQuizService.generateQuiz(userId, jlptLevel || 'N5', count ? parseInt(count) : 10, questionTypes);
        return {
            questions,
            totalQuestions: questions.length,
        };
    }
    async getPracticeSession(req, jlptLevel, count) {
        const userId = req.user.id;
        return this.grammarQuizService.getPracticeSession(userId, jlptLevel || 'N5', count ? parseInt(count) : 20);
    }
    async submitQuizAnswer(req, body) {
        const userId = req.user.id;
        return this.grammarQuizService.submitAnswer(userId, body.grammarId, body.answer, body.responseTime);
    }
};
exports.GrammarController = GrammarController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('jlptLevel')),
    __param(1, (0, common_1.Query)('category')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('structure/:structure'),
    __param(0, (0, common_1.Param)('structure')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "findByStructure", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)('seed/n5'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "seedN5", null);
__decorate([
    (0, common_1.Post)('seed/:level'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('level')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "seedLevel", null);
__decorate([
    (0, common_1.Get)('progress/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('grammarId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "getStudyProgress", null);
__decorate([
    (0, common_1.Post)('progress'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "updateStudyProgress", null);
__decorate([
    (0, common_1.Get)('quiz/generate'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('jlptLevel')),
    __param(2, (0, common_1.Query)('count')),
    __param(3, (0, common_1.Query)('types')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "generateQuiz", null);
__decorate([
    (0, common_1.Post)('quiz/practice'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('jlptLevel')),
    __param(2, (0, common_1.Query)('count')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "getPracticeSession", null);
__decorate([
    (0, common_1.Post)('quiz/submit'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], GrammarController.prototype, "submitQuizAnswer", null);
exports.GrammarController = GrammarController = __decorate([
    (0, common_1.Controller)('grammar'),
    __metadata("design:paramtypes", [grammar_service_1.GrammarService,
        grammar_quiz_service_1.GrammarQuizService])
], GrammarController);
//# sourceMappingURL=grammar.controller.js.map