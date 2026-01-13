"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountLimitsModule = void 0;
const common_1 = require("@nestjs/common");
const account_limits_service_1 = require("./account-limits.service");
const account_limits_controller_1 = require("./account-limits.controller");
const prisma_module_1 = require("../prisma/prisma.module");
let AccountLimitsModule = class AccountLimitsModule {
};
exports.AccountLimitsModule = AccountLimitsModule;
exports.AccountLimitsModule = AccountLimitsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [account_limits_controller_1.AccountLimitsController],
        providers: [account_limits_service_1.AccountLimitsService],
        exports: [account_limits_service_1.AccountLimitsService],
    })
], AccountLimitsModule);
//# sourceMappingURL=account-limits.module.js.map