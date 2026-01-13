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
exports.LevelTestsController = void 0;
const common_1 = require("@nestjs/common");
const level_tests_service_1 = require("./level-tests.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let LevelTestsController = class LevelTestsController {
    levelTestsService;
    constructor(levelTestsService) {
        this.levelTestsService = levelTestsService;
    }
    async createTest(req, body) {
        return this.levelTestsService.createTest(req.user.id, body.level);
    }
    async submitTest(req, testId, body) {
        return this.levelTestsService.submitTest(testId, req.user.id, body.answers);
    }
    async getMyTests(req) {
        return this.levelTestsService.getUserTests(req.user.id);
    }
};
exports.LevelTestsController = LevelTestsController;
__decorate([
    (0, common_1.Post)('create'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LevelTestsController.prototype, "createTest", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], LevelTestsController.prototype, "submitTest", null);
__decorate([
    (0, common_1.Get)('my-tests'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LevelTestsController.prototype, "getMyTests", null);
exports.LevelTestsController = LevelTestsController = __decorate([
    (0, common_1.Controller)('level-tests'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [level_tests_service_1.LevelTestsService])
], LevelTestsController);
//# sourceMappingURL=level-tests.controller.js.map