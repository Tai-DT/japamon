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
exports.ReviewQueueController = void 0;
const common_1 = require("@nestjs/common");
const review_queue_service_1 = require("./review-queue.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let ReviewQueueController = class ReviewQueueController {
    reviewQueueService;
    constructor(reviewQueueService) {
        this.reviewQueueService = reviewQueueService;
    }
    async getReviewQueue(req, limit) {
        const limitNum = limit ? parseInt(limit) : 50;
        return this.reviewQueueService.getReviewQueue(req.user.id, limitNum);
    }
    async startReviewSession(req) {
        return this.reviewQueueService.startReviewSession(req.user.id);
    }
    async updateReviewSession(sessionId, body) {
        return this.reviewQueueService.updateReviewSession(sessionId, body.isCorrect);
    }
    async completeReviewSession(sessionId) {
        return this.reviewQueueService.completeReviewSession(sessionId);
    }
    async getReviewSessionHistory(req, limit) {
        const limitNum = limit ? parseInt(limit) : 20;
        return this.reviewQueueService.getReviewSessionHistory(req.user.id, limitNum);
    }
};
exports.ReviewQueueController = ReviewQueueController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ReviewQueueController.prototype, "getReviewQueue", null);
__decorate([
    (0, common_1.Post)('session/start'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewQueueController.prototype, "startReviewSession", null);
__decorate([
    (0, common_1.Post)('session/:id/update'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], ReviewQueueController.prototype, "updateReviewSession", null);
__decorate([
    (0, common_1.Post)('session/:id/complete'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ReviewQueueController.prototype, "completeReviewSession", null);
__decorate([
    (0, common_1.Get)('sessions'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ReviewQueueController.prototype, "getReviewSessionHistory", null);
exports.ReviewQueueController = ReviewQueueController = __decorate([
    (0, common_1.Controller)('review-queue'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [review_queue_service_1.ReviewQueueService])
], ReviewQueueController);
//# sourceMappingURL=review-queue.controller.js.map