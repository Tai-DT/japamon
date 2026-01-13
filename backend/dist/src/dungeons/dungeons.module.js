"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DungeonsModule = void 0;
const common_1 = require("@nestjs/common");
const dungeons_service_1 = require("./dungeons.service");
const dungeons_controller_1 = require("./dungeons.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const account_limits_module_1 = require("../account-limits/account-limits.module");
let DungeonsModule = class DungeonsModule {
};
exports.DungeonsModule = DungeonsModule;
exports.DungeonsModule = DungeonsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, account_limits_module_1.AccountLimitsModule],
        controllers: [dungeons_controller_1.DungeonsController],
        providers: [dungeons_service_1.DungeonsService],
        exports: [dungeons_service_1.DungeonsService],
    })
], DungeonsModule);
//# sourceMappingURL=dungeons.module.js.map