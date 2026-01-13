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
exports.VocabCardsController = void 0;
const common_1 = require("@nestjs/common");
const vocab_cards_service_1 = require("./vocab-cards.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let VocabCardsController = class VocabCardsController {
    vocabCardsService;
    constructor(vocabCardsService) {
        this.vocabCardsService = vocabCardsService;
    }
    findAll(jlptLevel, topic) {
        return this.vocabCardsService.findAll({ jlptLevel, topic });
    }
    getStudyQueue(req) {
        return this.vocabCardsService.getStudyQueue(req.user.id);
    }
    async seedLevel(req, level) {
        return this.vocabCardsService.seedData(level);
    }
    findOne(id) {
        return this.vocabCardsService.findOne(id);
    }
};
exports.VocabCardsController = VocabCardsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('jlptLevel')),
    __param(1, (0, common_1.Query)('topic')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], VocabCardsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('study-queue'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], VocabCardsController.prototype, "getStudyQueue", null);
__decorate([
    (0, common_1.Post)('seed/:level'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('level')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], VocabCardsController.prototype, "seedLevel", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], VocabCardsController.prototype, "findOne", null);
exports.VocabCardsController = VocabCardsController = __decorate([
    (0, common_1.Controller)('vocab-cards'),
    __metadata("design:paramtypes", [vocab_cards_service_1.VocabCardsService])
], VocabCardsController);
//# sourceMappingURL=vocab-cards.controller.js.map