"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattlesModule = void 0;
const common_1 = require("@nestjs/common");
const battles_controller_1 = require("./battles.controller");
const battles_service_1 = require("./battles.service");
const prisma_module_1 = require("../prisma/prisma.module");
const user_japamons_module_1 = require("../user-japamons/user-japamons.module");
const users_module_1 = require("../users/users.module");
const battle_environments_module_1 = require("../battle-environments/battle-environments.module");
const kanji_module_1 = require("../kanji/kanji.module");
const grammar_module_1 = require("../grammar/grammar.module");
const cultivation_module_1 = require("../cultivation/cultivation.module");
let BattlesModule = class BattlesModule {
};
exports.BattlesModule = BattlesModule;
exports.BattlesModule = BattlesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            user_japamons_module_1.UserJapamonsModule,
            users_module_1.UsersModule,
            (0, common_1.forwardRef)(() => battle_environments_module_1.BattleEnvironmentsModule),
            kanji_module_1.KanjiModule,
            grammar_module_1.GrammarModule,
            (0, common_1.forwardRef)(() => cultivation_module_1.CultivationModule),
        ],
        controllers: [battles_controller_1.BattlesController],
        providers: [battles_service_1.BattlesService],
        exports: [battles_service_1.BattlesService],
    })
], BattlesModule);
//# sourceMappingURL=battles.module.js.map