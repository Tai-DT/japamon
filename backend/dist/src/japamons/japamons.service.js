"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JapamonsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let JapamonsService = class JapamonsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.japamon.findMany({
            orderBy: { id: 'asc' },
        });
    }
    async findOne(id) {
        const japamon = await this.prisma.japamon.findUnique({
            where: { id },
        });
        if (!japamon) {
            throw new common_1.NotFoundException(`Japamon with ID ${id} not found`);
        }
        return japamon;
    }
    async findByElement(element) {
        return this.prisma.japamon.findMany({
            where: { element },
        });
    }
    async findByTopic(topic) {
        return this.prisma.japamon.findMany({
            where: { unlockTopic: topic },
        });
    }
    async checkUnlock(userId, japamonId) {
        const japamon = await this.findOne(japamonId);
        if (!japamon.unlockTopic) {
            return { canUnlock: true, learnedCount: 0, requiredCount: 0 };
        }
        const learnedVocabs = await this.prisma.studyProgress.count({
            where: {
                userId,
                vocabCard: {
                    topic: japamon.unlockTopic,
                },
                masteryScore: { gte: 70 },
            },
        });
        const canUnlock = learnedVocabs >= japamon.unlockVocabCount;
        return {
            canUnlock,
            learnedCount: learnedVocabs,
            requiredCount: japamon.unlockVocabCount,
        };
    }
};
exports.JapamonsService = JapamonsService;
exports.JapamonsService = JapamonsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JapamonsService);
//# sourceMappingURL=japamons.service.js.map