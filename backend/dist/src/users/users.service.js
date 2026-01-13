"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcrypt = __importStar(require("bcryptjs"));
const energy_service_1 = require("../energy/energy.service");
let UsersService = class UsersService {
    prisma;
    energyService;
    constructor(prisma, energyService) {
        this.prisma = prisma;
        this.energyService = energyService;
    }
    async create(email, password) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const defaultAttempts = 3;
        const user = await this.prisma.user.create({
            data: {
                email,
                passwordHash,
                level: 1,
                exp: 0,
                gold: 0,
                energy: 100,
                maxEnergy: 100,
                freePkAttempts: defaultAttempts,
            },
            select: {
                id: true,
                email: true,
                level: true,
                exp: true,
                gold: true,
                energy: true,
                maxEnergy: true,
                isPremium: true,
                vipLevel: true,
                pkAccessUnlocked: true,
                freePkAttempts: true,
                levelTestsPassed: true,
                createdAt: true,
            },
        });
        return user;
    }
    async findByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }
    async findById(id) {
        try {
            await this.energyService.regenerateEnergy(id);
        }
        catch (error) {
            console.error('Failed to regenerate energy:', error);
        }
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                level: true,
                exp: true,
                gold: true,
                energy: true,
                maxEnergy: true,
                isPremium: true,
                premiumUntil: true,
                vipLevel: true,
                pkAccessUnlocked: true,
                freePkAttempts: true,
                levelTestsPassed: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async validatePassword(user, password) {
        return bcrypt.compare(password, user.passwordHash);
    }
    async updateGameStats(userId, data) {
        const user = await this.findById(userId);
        let newLevel = user.level;
        let newExp = (user.exp || 0) + (data.exp || 0);
        const expRequired = newLevel * 100;
        if (newExp >= expRequired) {
            newLevel += 1;
            newExp -= expRequired;
        }
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                exp: newExp,
                gold: (user.gold || 0) + (data.gold || 0),
                energy: Math.min(user.maxEnergy, (user.energy || 0) + (data.energy || 0)),
                level: newLevel,
            },
            select: {
                id: true,
                email: true,
                level: true,
                exp: true,
                gold: true,
                energy: true,
                maxEnergy: true,
            },
        });
    }
    async regenerateEnergy(userId) {
        const user = await this.findById(userId);
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                energy: Math.min(user.maxEnergy, user.energy + 1),
            },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => energy_service_1.EnergyService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        energy_service_1.EnergyService])
], UsersService);
//# sourceMappingURL=users.service.js.map