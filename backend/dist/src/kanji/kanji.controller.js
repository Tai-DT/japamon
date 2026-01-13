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
exports.KanjiController = void 0;
const common_1 = require("@nestjs/common");
const kanji_service_1 = require("./kanji.service");
const kanji_quiz_service_1 = require("./kanji-quiz.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let KanjiController = class KanjiController {
    kanjiService;
    kanjiQuizService;
    constructor(kanjiService, kanjiQuizService) {
        this.kanjiService = kanjiService;
        this.kanjiQuizService = kanjiQuizService;
    }
    async findAll(jlptLevel, grade) {
        return this.kanjiService.findAll(jlptLevel, grade ? parseInt(grade) : undefined);
    }
    async findOne(id) {
        return this.kanjiService.findOne(parseInt(id));
    }
    async findByCharacter(character) {
        return this.kanjiService.findByCharacter(character);
    }
    async create(req, data) {
        return this.kanjiService.create(data);
    }
    async update(req, id, data) {
        return this.kanjiService.update(parseInt(id), data);
    }
    async delete(req, id) {
        return this.kanjiService.delete(parseInt(id));
    }
    async seedN5(req) {
        return this.kanjiService.seedN5Kanji();
    }
    async seedLevel(req, level) {
        return this.kanjiService.seedData(level);
    }
    async getStudyProgress(userId, kanjiId) {
        return this.kanjiService.getStudyProgress(parseInt(userId), kanjiId ? parseInt(kanjiId) : undefined);
    }
    async updateStudyProgress(req, body) {
        const userId = req.user?.id;
        if (!userId) {
            throw new Error('User not authenticated');
        }
        return this.kanjiService.updateStudyProgress(userId, body.kanjiId, body.isCorrect);
    }
    async generateQuiz(req, jlptLevel, count, types) {
        const userId = req.user.id;
        const questionTypes = types
            ? types.split(',')
            : undefined;
        const questions = await this.kanjiQuizService.generateQuiz(userId, jlptLevel || 'N5', count ? parseInt(count) : 10, questionTypes);
        return {
            questions,
            totalQuestions: questions.length,
        };
    }
    async getPracticeSession(req, jlptLevel, count) {
        const userId = req.user.id;
        return this.kanjiQuizService.getPracticeSession(userId, jlptLevel || 'N5', count ? parseInt(count) : 20);
    }
    async submitQuizAnswer(req, body) {
        const userId = req.user.id;
        return this.kanjiQuizService.submitAnswer(userId, body.kanjiId, body.answer, body.responseTime);
    }
};
exports.KanjiController = KanjiController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('jlptLevel')),
    __param(1, (0, common_1.Query)('grade')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('character/:character'),
    __param(0, (0, common_1.Param)('character')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "findByCharacter", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)('seed/n5'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "seedN5", null);
__decorate([
    (0, common_1.Post)('seed/:level'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('level')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "seedLevel", null);
__decorate([
    (0, common_1.Get)('progress/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Query)('kanjiId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "getStudyProgress", null);
__decorate([
    (0, common_1.Post)('progress'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "updateStudyProgress", null);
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
], KanjiController.prototype, "generateQuiz", null);
__decorate([
    (0, common_1.Post)('quiz/practice'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('jlptLevel')),
    __param(2, (0, common_1.Query)('count')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "getPracticeSession", null);
__decorate([
    (0, common_1.Post)('quiz/submit'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], KanjiController.prototype, "submitQuizAnswer", null);
exports.KanjiController = KanjiController = __decorate([
    (0, common_1.Controller)('kanji'),
    __metadata("design:paramtypes", [kanji_service_1.KanjiService,
        kanji_quiz_service_1.KanjiQuizService])
], KanjiController);
//# sourceMappingURL=kanji.controller.js.map