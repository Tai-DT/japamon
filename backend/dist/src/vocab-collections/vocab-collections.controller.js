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
exports.VocabCollectionsController = void 0;
const common_1 = require("@nestjs/common");
const vocab_collections_service_1 = require("./vocab-collections.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let VocabCollectionsController = class VocabCollectionsController {
    vocabCollectionsService;
    constructor(vocabCollectionsService) {
        this.vocabCollectionsService = vocabCollectionsService;
    }
    async createCollection(req, body) {
        return this.vocabCollectionsService.createCollection(req.user.id, body);
    }
    async getUserCollections(req) {
        return this.vocabCollectionsService.getUserCollections(req.user.id);
    }
    async getPublicCollections(limit) {
        const limitNum = limit ? parseInt(limit) : 20;
        return this.vocabCollectionsService.getPublicCollections(limitNum);
    }
    async getCollection(req, collectionId) {
        return this.vocabCollectionsService.getCollection(collectionId, req.user.id);
    }
    async addVocabCard(req, collectionId, body) {
        return this.vocabCollectionsService.addVocabCard(collectionId, body.vocabCardId, req.user.id);
    }
    async removeVocabCard(req, collectionId, vocabCardId) {
        return this.vocabCollectionsService.removeVocabCard(collectionId, vocabCardId, req.user.id);
    }
    async deleteCollection(req, collectionId) {
        return this.vocabCollectionsService.deleteCollection(collectionId, req.user.id);
    }
};
exports.VocabCollectionsController = VocabCollectionsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "createCollection", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "getUserCollections", null);
__decorate([
    (0, common_1.Get)('public'),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "getPublicCollections", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "getCollection", null);
__decorate([
    (0, common_1.Post)(':id/vocab-cards'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "addVocabCard", null);
__decorate([
    (0, common_1.Delete)(':id/vocab-cards/:vocabCardId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Param)('vocabCardId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "removeVocabCard", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], VocabCollectionsController.prototype, "deleteCollection", null);
exports.VocabCollectionsController = VocabCollectionsController = __decorate([
    (0, common_1.Controller)('vocab-collections'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [vocab_collections_service_1.VocabCollectionsService])
], VocabCollectionsController);
//# sourceMappingURL=vocab-collections.controller.js.map