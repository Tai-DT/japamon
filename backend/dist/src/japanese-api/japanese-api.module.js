"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JapaneseApiModule = void 0;
const common_1 = require("@nestjs/common");
const japanese_api_service_1 = require("./japanese-api.service");
const japanese_api_controller_1 = require("./japanese-api.controller");
const prisma_module_1 = require("../prisma/prisma.module");
let JapaneseApiModule = class JapaneseApiModule {
};
exports.JapaneseApiModule = JapaneseApiModule;
exports.JapaneseApiModule = JapaneseApiModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [japanese_api_controller_1.JapaneseApiController],
        providers: [japanese_api_service_1.JapaneseApiService],
        exports: [japanese_api_service_1.JapaneseApiService],
    })
], JapaneseApiModule);
//# sourceMappingURL=japanese-api.module.js.map