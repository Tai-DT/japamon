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
exports.VocabChallengesController = void 0;
const common_1 = require("@nestjs/common");
const vocab_challenges_service_1 = require("./vocab-challenges.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let VocabChallengesController = class VocabChallengesController {
    vocabChallengesService;
    constructor(vocabChallengesService) {
        this.vocabChallengesService = vocabChallengesService;
    }
    async createChallenge(req, body) {
        return this.vocabChallengesService.createChallenge(req.user.id, body);
    }
    async getUserChallenges(req) {
        return this.vocabChallengesService.getUserChallenges(req.user.id);
    }
    async acceptChallenge(req, challengeId) {
        return this.vocabChallengesService.acceptChallenge(req.user.id, challengeId);
    }
    async submitAnswer(req, challengeId, body) {
        return this.vocabChallengesService.submitAnswer(req.user.id, challengeId, body);
    }
    async getChallengeResult(req, challengeId) {
        return this.vocabChallengesService.getChallengeResult(challengeId, req.user.id);
    }
};
exports.VocabChallengesController = VocabChallengesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VocabChallengesController.prototype, "createChallenge", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VocabChallengesController.prototype, "getUserChallenges", null);
__decorate([
    (0, common_1.Post)(':id/accept'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], VocabChallengesController.prototype, "acceptChallenge", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], VocabChallengesController.prototype, "submitAnswer", null);
__decorate([
    (0, common_1.Get)(':id/result'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], VocabChallengesController.prototype, "getChallengeResult", null);
exports.VocabChallengesController = VocabChallengesController = __decorate([
    (0, common_1.Controller)('vocab-challenges'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [vocab_challenges_service_1.VocabChallengesService])
], VocabChallengesController);
//# sourceMappingURL=vocab-challenges.controller.js.map