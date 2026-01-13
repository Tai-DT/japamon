"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DailyLoginModule = void 0;
const common_1 = require("@nestjs/common");
const daily_login_service_1 = require("./daily-login.service");
const daily_login_controller_1 = require("./daily-login.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const account_limits_module_1 = require("../account-limits/account-limits.module");
let DailyLoginModule = class DailyLoginModule {
};
exports.DailyLoginModule = DailyLoginModule;
exports.DailyLoginModule = DailyLoginModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, account_limits_module_1.AccountLimitsModule],
        controllers: [daily_login_controller_1.DailyLoginController],
        providers: [daily_login_service_1.DailyLoginService],
        exports: [daily_login_service_1.DailyLoginService],
    })
], DailyLoginModule);
//# sourceMappingURL=daily-login.module.js.map