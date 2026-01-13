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
exports.AdminConfigService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminConfigService = class AdminConfigService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getConfig(key) {
        const config = await this.prisma.adminConfig.findUnique({
            where: { key },
        });
        return config?.value || null;
    }
    async setConfig(key, value, description) {
        return this.prisma.adminConfig.upsert({
            where: { key },
            update: { value, description },
            create: { key, value, description },
        });
    }
    async getAllConfigs() {
        return this.prisma.adminConfig.findMany({
            orderBy: { key: 'asc' },
        });
    }
    async getFreePkAttemptsLimit() {
        const value = await this.getConfig('free_pk_attempts_limit');
        return value ? parseInt(value, 10) : 3;
    }
    async setFreePkAttemptsLimit(limit) {
        return this.setConfig('free_pk_attempts_limit', limit.toString(), 'Maximum number of free PK attempts for free users');
    }
    async resetFreeUserAttempts() {
        const limit = await this.getFreePkAttemptsLimit();
        await this.prisma.user.updateMany({
            where: {
                isPremium: false,
                vipLevel: 0,
            },
            data: {
                freePkAttempts: limit,
            },
        });
        return { message: `Reset ${limit} attempts for all free users` };
    }
};
exports.AdminConfigService = AdminConfigService;
exports.AdminConfigService = AdminConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminConfigService);
//# sourceMappingURL=admin-config.service.js.map