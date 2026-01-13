"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudyProgressModule = void 0;
const common_1 = require("@nestjs/common");
const study_progress_controller_1 = require("./study-progress.controller");
const study_progress_service_1 = require("./study-progress.service");
const prisma_module_1 = require("../prisma/prisma.module");
const users_module_1 = require("../users/users.module");
const user_japamons_module_1 = require("../user-japamons/user-japamons.module");
const study_streak_module_1 = require("../study-streak/study-streak.module");
const study_goals_module_1 = require("../study-goals/study-goals.module");
const daily_quests_module_1 = require("../daily-quests/daily-quests.module");
const cultivation_module_1 = require("../cultivation/cultivation.module");
const combo_module_1 = require("../combo/combo.module");
let StudyProgressModule = class StudyProgressModule {
};
exports.StudyProgressModule = StudyProgressModule;
exports.StudyProgressModule = StudyProgressModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            users_module_1.UsersModule,
            user_japamons_module_1.UserJapamonsModule,
            (0, common_1.forwardRef)(() => study_streak_module_1.StudyStreakModule),
            (0, common_1.forwardRef)(() => study_goals_module_1.StudyGoalsModule),
            (0, common_1.forwardRef)(() => daily_quests_module_1.DailyQuestsModule),
            (0, common_1.forwardRef)(() => cultivation_module_1.CultivationModule),
            combo_module_1.ComboModule,
        ],
        controllers: [study_progress_controller_1.StudyProgressController],
        providers: [study_progress_service_1.StudyProgressService],
        exports: [study_progress_service_1.StudyProgressService],
    })
], StudyProgressModule);
//# sourceMappingURL=study-progress.module.js.map