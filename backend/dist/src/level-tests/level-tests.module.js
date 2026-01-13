"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LevelTestsModule = void 0;
const common_1 = require("@nestjs/common");
const level_tests_controller_1 = require("./level-tests.controller");
const level_tests_service_1 = require("./level-tests.service");
const prisma_module_1 = require("../prisma/prisma.module");
const users_module_1 = require("../users/users.module");
let LevelTestsModule = class LevelTestsModule {
};
exports.LevelTestsModule = LevelTestsModule;
exports.LevelTestsModule = LevelTestsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, users_module_1.UsersModule],
        controllers: [level_tests_controller_1.LevelTestsController],
        providers: [level_tests_service_1.LevelTestsService],
        exports: [level_tests_service_1.LevelTestsService],
    })
], LevelTestsModule);
//# sourceMappingURL=level-tests.module.js.map