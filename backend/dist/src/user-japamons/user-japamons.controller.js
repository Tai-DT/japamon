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
exports.UserJapamonsController = void 0;
const common_1 = require("@nestjs/common");
const user_japamons_service_1 = require("./user-japamons.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let UserJapamonsController = class UserJapamonsController {
    userJapamonsService;
    constructor(userJapamonsService) {
        this.userJapamonsService = userJapamonsService;
    }
    getInventory(req) {
        return this.userJapamonsService.getUserInventory(req.user.id);
    }
    getActive(req) {
        return this.userJapamonsService.getActiveJapamon(req.user.id);
    }
    addJapamon(req, body) {
        return this.userJapamonsService.addJapamonToUser(req.user.id, body.japamonId);
    }
    activate(req, id) {
        return this.userJapamonsService.setActiveJapamon(req.user.id, id);
    }
    checkEvolution(id) {
        return this.userJapamonsService.checkEvolution(id);
    }
};
exports.UserJapamonsController = UserJapamonsController;
__decorate([
    (0, common_1.Get)('inventory'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UserJapamonsController.prototype, "getInventory", null);
__decorate([
    (0, common_1.Get)('active'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UserJapamonsController.prototype, "getActive", null);
__decorate([
    (0, common_1.Post)('add'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], UserJapamonsController.prototype, "addJapamon", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], UserJapamonsController.prototype, "activate", null);
__decorate([
    (0, common_1.Get)(':id/evolution'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], UserJapamonsController.prototype, "checkEvolution", null);
exports.UserJapamonsController = UserJapamonsController = __decorate([
    (0, common_1.Controller)('user-japamons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [user_japamons_service_1.UserJapamonsService])
], UserJapamonsController);
//# sourceMappingURL=user-japamons.controller.js.map