"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudyStreakModule = void 0;
const common_1 = require("@nestjs/common");
const study_streak_service_1 = require("./study-streak.service");
const study_streak_controller_1 = require("./study-streak.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const account_limits_module_1 = require("../account-limits/account-limits.module");
let StudyStreakModule = class StudyStreakModule {
};
exports.StudyStreakModule = StudyStreakModule;
exports.StudyStreakModule = StudyStreakModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, (0, common_1.forwardRef)(() => account_limits_module_1.AccountLimitsModule)],
        controllers: [study_streak_controller_1.StudyStreakController],
        providers: [study_streak_service_1.StudyStreakService],
        exports: [study_streak_service_1.StudyStreakService],
    })
], StudyStreakModule);
//# sourceMappingURL=study-streak.module.js.map