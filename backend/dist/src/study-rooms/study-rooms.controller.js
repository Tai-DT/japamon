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
exports.StudyRoomsController = void 0;
const common_1 = require("@nestjs/common");
const study_rooms_service_1 = require("./study-rooms.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let StudyRoomsController = class StudyRoomsController {
    studyRoomsService;
    constructor(studyRoomsService) {
        this.studyRoomsService = studyRoomsService;
    }
    async createRoom(req, body) {
        return this.studyRoomsService.createRoom(req.user.id, body);
    }
    async joinRoom(req, roomId) {
        return this.studyRoomsService.joinRoom(req.user.id, roomId);
    }
    async getRoom(req, roomId) {
        return this.studyRoomsService.getRoom(roomId, req.user.id);
    }
    async getUserRooms(req) {
        return this.studyRoomsService.getUserRooms(req.user.id);
    }
    async submitStudySession(req, roomId, body) {
        return this.studyRoomsService.submitStudySession(req.user.id, roomId, body);
    }
    async getRoomLeaderboard(roomId) {
        return this.studyRoomsService.getRoomLeaderboard(roomId);
    }
    async getRoomProgress(roomId) {
        return this.studyRoomsService.getRoomProgress(roomId);
    }
};
exports.StudyRoomsController = StudyRoomsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "createRoom", null);
__decorate([
    (0, common_1.Post)(':id/join'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "joinRoom", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "getRoom", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "getUserRooms", null);
__decorate([
    (0, common_1.Post)(':id/study'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "submitStudySession", null);
__decorate([
    (0, common_1.Get)(':id/leaderboard'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "getRoomLeaderboard", null);
__decorate([
    (0, common_1.Get)(':id/progress'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], StudyRoomsController.prototype, "getRoomProgress", null);
exports.StudyRoomsController = StudyRoomsController = __decorate([
    (0, common_1.Controller)('study-rooms'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [study_rooms_service_1.StudyRoomsService])
], StudyRoomsController);
//# sourceMappingURL=study-rooms.controller.js.map