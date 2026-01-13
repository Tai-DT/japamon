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
exports.EnergyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let EnergyService = class EnergyService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async calculateRegeneratedEnergy(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                energy: true,
                maxEnergy: true,
                updatedAt: true,
            },
        });
        if (!user) {
            return 0;
        }
        if (user.energy >= user.maxEnergy) {
            return user.energy;
        }
        const now = new Date();
        const lastUpdate = user.updatedAt;
        const minutesElapsed = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60));
        const energyToAdd = Math.floor(minutesElapsed / 5);
        const newEnergy = Math.min(user.maxEnergy, user.energy + energyToAdd);
        return newEnergy;
    }
    async regenerateEnergy(userId) {
        const newEnergy = await this.calculateRegeneratedEnergy(userId);
        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: {
                energy: newEnergy,
            },
            select: {
                energy: true,
                maxEnergy: true,
            },
        });
        return updated;
    }
    async getEnergyInfo(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                energy: true,
                maxEnergy: true,
                updatedAt: true,
            },
        });
        if (!user) {
            throw new Error('User not found');
        }
        const regeneratedEnergy = await this.calculateRegeneratedEnergy(userId);
        const now = new Date();
        const lastUpdate = user.updatedAt;
        const minutesElapsed = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60));
        const minutesUntilNext = 5 - (minutesElapsed % 5);
        return {
            currentEnergy: regeneratedEnergy,
            maxEnergy: user.maxEnergy,
            minutesUntilNextRegeneration: minutesUntilNext,
            secondsUntilNextRegeneration: minutesUntilNext * 60 - (Math.floor((now.getTime() - lastUpdate.getTime()) / 1000) % 300),
        };
    }
    async refillEnergy(userId, amount = 50) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                energy: true,
                maxEnergy: true,
                gold: true,
            },
        });
        if (!user) {
            throw new Error('User not found');
        }
        const cost = Math.ceil((amount / 50) * 100);
        if (user.gold < cost) {
            throw new Error('Insufficient gold');
        }
        const regeneratedEnergy = await this.calculateRegeneratedEnergy(userId);
        const newEnergy = Math.min(user.maxEnergy, regeneratedEnergy + amount);
        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: {
                energy: newEnergy,
                gold: user.gold - cost,
            },
            select: {
                energy: true,
                gold: true,
            },
        });
        return {
            energy: updated.energy,
            gold: updated.gold,
            energyAdded: newEnergy - regeneratedEnergy,
            goldSpent: cost,
        };
    }
};
exports.EnergyService = EnergyService;
exports.EnergyService = EnergyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EnergyService);
//# sourceMappingURL=energy.service.js.map