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
exports.PokeapiController = void 0;
const common_1 = require("@nestjs/common");
const pokeapi_service_1 = require("./pokeapi.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const prisma_service_1 = require("../prisma/prisma.service");
let PokeapiController = class PokeapiController {
    pokeapiService;
    prisma;
    constructor(pokeapiService, prisma) {
        this.pokeapiService = pokeapiService;
        this.prisma = prisma;
    }
    async getPokemon(idOrName) {
        const pokemon = await this.pokeapiService.getPokemon(idOrName);
        return pokemon;
    }
    async getPokemons(limit, offset) {
        const limitNum = limit ? parseInt(limit) : 20;
        const offsetNum = offset ? parseInt(offset) : 0;
        return this.pokeapiService.getPokemons(limitNum, offsetNum);
    }
    async getTypeEffectiveness(typeName) {
        return this.pokeapiService.getTypeEffectiveness(typeName);
    }
    async convertPokemon(idOrName) {
        const pokemon = await this.pokeapiService.getPokemon(idOrName);
        return this.pokeapiService.convertPokemonToJapamon(pokemon);
    }
    async seedJapamons(req, limit, offset) {
        const limitNum = limit ? parseInt(limit) : 20;
        const offsetNum = offset ? parseInt(offset) : 0;
        const japamonsData = await this.pokeapiService.seedJapamonsFromPokeAPI(limitNum, offsetNum);
        const createdJapamons = [];
        for (const japamonData of japamonsData) {
            const { pokeapiId, ...data } = japamonData;
            const existing = await this.prisma.japamon.findFirst({
                where: { name: data.name },
            });
            let japamon;
            if (existing) {
                japamon = await this.prisma.japamon.update({
                    where: { id: existing.id },
                    data: data,
                });
            }
            else {
                japamon = await this.prisma.japamon.create({
                    data: data,
                });
            }
            createdJapamons.push(japamon);
        }
        return {
            message: `Seeded ${createdJapamons.length} Japamons from PokeAPI`,
            japamons: createdJapamons,
        };
    }
    async getElementAdvantages() {
        return this.pokeapiService.getElementAdvantagesFromPokeAPI();
    }
    async validateAdvantages() {
        return this.pokeapiService.validateElementAdvantages();
    }
};
exports.PokeapiController = PokeapiController;
__decorate([
    (0, common_1.Get)('pokemon/:idOrName'),
    __param(0, (0, common_1.Param)('idOrName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "getPokemon", null);
__decorate([
    (0, common_1.Get)('pokemons'),
    __param(0, (0, common_1.Query)('limit')),
    __param(1, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "getPokemons", null);
__decorate([
    (0, common_1.Get)('type/:typeName'),
    __param(0, (0, common_1.Param)('typeName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "getTypeEffectiveness", null);
__decorate([
    (0, common_1.Get)('pokemon/:idOrName/convert'),
    __param(0, (0, common_1.Param)('idOrName')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "convertPokemon", null);
__decorate([
    (0, common_1.Post)('seed-japamons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('offset')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "seedJapamons", null);
__decorate([
    (0, common_1.Get)('element-advantages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "getElementAdvantages", null);
__decorate([
    (0, common_1.Get)('validate-advantages'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PokeapiController.prototype, "validateAdvantages", null);
exports.PokeapiController = PokeapiController = __decorate([
    (0, common_1.Controller)('pokeapi'),
    __metadata("design:paramtypes", [pokeapi_service_1.PokeapiService,
        prisma_service_1.PrismaService])
], PokeapiController);
//# sourceMappingURL=pokeapi.controller.js.map