"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.KanjiModule = void 0;
const common_1 = require("@nestjs/common");
const kanji_controller_1 = require("./kanji.controller");
const kanji_service_1 = require("./kanji.service");
const kanji_quiz_service_1 = require("./kanji-quiz.service");
const prisma_module_1 = require("../prisma/prisma.module");
let KanjiModule = class KanjiModule {
};
exports.KanjiModule = KanjiModule;
exports.KanjiModule = KanjiModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [kanji_controller_1.KanjiController],
        providers: [kanji_service_1.KanjiService, kanji_quiz_service_1.KanjiQuizService],
        exports: [kanji_service_1.KanjiService, kanji_quiz_service_1.KanjiQuizService],
    })
], KanjiModule);
//# sourceMappingURL=kanji.module.js.map