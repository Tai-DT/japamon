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
exports.BattleEnvironmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let BattleEnvironmentsService = class BattleEnvironmentsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAllEnvironments() {
        return this.prisma.battleEnvironment.findMany({
            orderBy: { name: 'asc' },
        });
    }
    async getEnvironmentById(id) {
        return this.prisma.battleEnvironment.findUnique({
            where: { id },
        });
    }
    async getRandomEnvironment() {
        const environments = await this.getAllEnvironments();
        if (environments.length === 0) {
            return null;
        }
        const randomIndex = Math.floor(Math.random() * environments.length);
        return environments[randomIndex];
    }
    getElementAdvantage(attackerElement, defenderElement) {
        const advantages = {
            Fire: {
                Grass: 2.0,
                Water: 0.5,
                Electric: 1.0,
                Fire: 0.5,
            },
            Water: {
                Fire: 2.0,
                Grass: 0.5,
                Electric: 0.5,
                Water: 0.5,
            },
            Grass: {
                Water: 2.0,
                Fire: 0.5,
                Electric: 1.0,
                Grass: 0.5,
            },
            Electric: {
                Water: 2.0,
                Fire: 1.0,
                Grass: 1.0,
                Electric: 0.5,
            },
        };
        return advantages[attackerElement]?.[defenderElement] || 1.0;
    }
    getEnvironmentMultiplier(environment, element) {
        const multipliers = {
            Fire: 'fireMultiplier',
            Water: 'waterMultiplier',
            Grass: 'grassMultiplier',
            Electric: 'electricMultiplier',
        };
        const multiplierKey = multipliers[element];
        return environment?.[multiplierKey] || 1.0;
    }
    calculateDamageMultiplier(attackerElement, defenderElement, environment) {
        const elementAdvantage = this.getElementAdvantage(attackerElement, defenderElement);
        const environmentMultiplier = this.getEnvironmentMultiplier(environment, attackerElement);
        return elementAdvantage * environmentMultiplier;
    }
    async seedEnvironments() {
        const environments = [
            {
                name: 'Forest',
                displayName: 'Rừng Rậm',
                description: 'Môi trường rừng rậm, tăng sức mạnh cho Grass type',
                fireMultiplier: 0.8,
                waterMultiplier: 1.0,
                grassMultiplier: 1.5,
                electricMultiplier: 1.0,
            },
            {
                name: 'Ocean',
                displayName: 'Đại Dương',
                description: 'Môi trường đại dương, tăng sức mạnh cho Water type',
                fireMultiplier: 0.5,
                waterMultiplier: 1.5,
                grassMultiplier: 1.0,
                electricMultiplier: 0.8,
            },
            {
                name: 'Volcano',
                displayName: 'Núi Lửa',
                description: 'Môi trường núi lửa, tăng sức mạnh cho Fire type',
                fireMultiplier: 1.5,
                waterMultiplier: 0.8,
                grassMultiplier: 0.5,
                electricMultiplier: 1.0,
            },
            {
                name: 'Mountain',
                displayName: 'Núi Cao',
                description: 'Môi trường núi cao, tăng sức mạnh cho Electric type',
                fireMultiplier: 1.0,
                waterMultiplier: 0.8,
                grassMultiplier: 1.0,
                electricMultiplier: 1.5,
            },
            {
                name: 'Neutral',
                displayName: 'Trung Lập',
                description: 'Môi trường trung lập, không có hiệu ứng đặc biệt',
                fireMultiplier: 1.0,
                waterMultiplier: 1.0,
                grassMultiplier: 1.0,
                electricMultiplier: 1.0,
            },
        ];
        for (const env of environments) {
            await this.prisma.battleEnvironment.upsert({
                where: { name: env.name },
                update: env,
                create: env,
            });
        }
        return environments;
    }
};
exports.BattleEnvironmentsService = BattleEnvironmentsService;
exports.BattleEnvironmentsService = BattleEnvironmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BattleEnvironmentsService);
//# sourceMappingURL=battle-environments.service.js.map