"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotHuntModule = void 0;
const common_1 = require("@nestjs/common");
const bot_hunt_service_1 = require("./bot-hunt.service");
const bot_hunt_controller_1 = require("./bot-hunt.controller");
const prisma_module_1 = require("../prisma/prisma.module");
let BotHuntModule = class BotHuntModule {
};
exports.BotHuntModule = BotHuntModule;
exports.BotHuntModule = BotHuntModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [bot_hunt_controller_1.BotHuntController],
        providers: [bot_hunt_service_1.BotHuntService],
        exports: [bot_hunt_service_1.BotHuntService],
    })
], BotHuntModule);
//# sourceMappingURL=bot-hunt.module.js.map