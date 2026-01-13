"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VocabCardsModule = void 0;
const common_1 = require("@nestjs/common");
const japanese_api_module_1 = require("../japanese-api/japanese-api.module");
const vocab_cards_controller_1 = require("./vocab-cards.controller");
const vocab_cards_service_1 = require("./vocab-cards.service");
const prisma_module_1 = require("../prisma/prisma.module");
let VocabCardsModule = class VocabCardsModule {
};
exports.VocabCardsModule = VocabCardsModule;
exports.VocabCardsModule = VocabCardsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, japanese_api_module_1.JapaneseApiModule],
        controllers: [vocab_cards_controller_1.VocabCardsController],
        providers: [vocab_cards_service_1.VocabCardsService],
        exports: [vocab_cards_service_1.VocabCardsService],
    })
], VocabCardsModule);
//# sourceMappingURL=vocab-cards.module.js.map