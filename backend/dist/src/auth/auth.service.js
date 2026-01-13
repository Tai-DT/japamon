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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("../users/users.service");
const energy_service_1 = require("../energy/energy.service");
const tribulation_service_1 = require("../cultivation/tribulation.service");
const ADMIN_USERS = [
    {
        id: 1,
        email: 'admin@japamon.com',
        passwordHash: '$2b$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZq',
        role: 'admin',
    },
];
let AuthService = class AuthService {
    jwtService;
    usersService;
    energyService;
    tribulationService;
    constructor(jwtService, usersService, energyService, tribulationService) {
        this.jwtService = jwtService;
        this.usersService = usersService;
        this.energyService = energyService;
        this.tribulationService = tribulationService;
    }
    async validateUser(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await this.usersService.validatePassword(user, password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const { passwordHash, ...result } = user;
        return result;
    }
    async validateAdmin(email, password) {
        const admin = ADMIN_USERS.find((u) => u.email === email);
        if (!admin) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = password === 'admin123';
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        return {
            id: admin.id,
            email: admin.email,
            role: admin.role,
        };
    }
    async login(user) {
        try {
            await this.energyService.regenerateEnergy(user.id);
        }
        catch (error) {
            console.error('Failed to regenerate energy on login:', error);
        }
        try {
            await this.tribulationService.checkUserLifespan(user.id);
        }
        catch (error) {
            console.error('Failed to check tribulation lifespan on login:', error);
        }
        const payload = { email: user.email, sub: user.id, role: user.role || 'user' };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                role: user.role || 'user',
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)((0, common_1.forwardRef)(() => energy_service_1.EnergyService))),
    __param(3, (0, common_1.Inject)((0, common_1.forwardRef)(() => tribulation_service_1.TribulationService))),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        users_service_1.UsersService,
        energy_service_1.EnergyService,
        tribulation_service_1.TribulationService])
], AuthService);
//# sourceMappingURL=auth.service.js.map