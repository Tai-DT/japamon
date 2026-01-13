"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BattleRoomsModule = void 0;
const common_1 = require("@nestjs/common");
const battle_rooms_controller_1 = require("./battle-rooms.controller");
const battle_rooms_service_1 = require("./battle-rooms.service");
const prisma_module_1 = require("../prisma/prisma.module");
const users_module_1 = require("../users/users.module");
const user_japamons_module_1 = require("../user-japamons/user-japamons.module");
let BattleRoomsModule = class BattleRoomsModule {
};
exports.BattleRoomsModule = BattleRoomsModule;
exports.BattleRoomsModule = BattleRoomsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, users_module_1.UsersModule, user_japamons_module_1.UserJapamonsModule],
        controllers: [battle_rooms_controller_1.BattleRoomsController],
        providers: [battle_rooms_service_1.BattleRoomsService],
        exports: [battle_rooms_service_1.BattleRoomsService],
    })
], BattleRoomsModule);
//# sourceMappingURL=battle-rooms.module.js.map