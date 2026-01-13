"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var PokeapiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokeapiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let PokeapiService = PokeapiService_1 = class PokeapiService {
    logger = new common_1.Logger(PokeapiService_1.name);
    baseUrl = 'https://pokeapi.co/api/v2';
    mapPokemonTypeToElement(pokemonType) {
        const typeMapping = {
            fire: 'Fire',
            water: 'Water',
            grass: 'Grass',
            electric: 'Electric',
            ground: 'Electric',
            rock: 'Fire',
            ice: 'Water',
            bug: 'Grass',
        };
        return typeMapping[pokemonType.toLowerCase()] || null;
    }
    async getPokemon(idOrName) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/pokemon/${idOrName}`);
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to fetch Pokemon ${idOrName}:`, error);
            throw new Error(`Failed to fetch Pokemon: ${idOrName}`);
        }
    }
    async getTypeEffectiveness(typeName) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/type/${typeName}`);
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to fetch type ${typeName}:`, error);
            throw new Error(`Failed to fetch type: ${typeName}`);
        }
    }
    async getPokemons(limit = 20, offset = 0) {
        try {
            const response = await axios_1.default.get(`${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`);
            const pokemons = await Promise.all(response.data.results.map(async (result) => {
                const pokemonId = result.url.split('/').slice(-2, -1)[0];
                return this.getPokemon(parseInt(pokemonId));
            }));
            return pokemons;
        }
        catch (error) {
            this.logger.error('Failed to fetch Pokemons:', error);
            throw new Error('Failed to fetch Pokemons');
        }
    }
    async convertPokemonToJapamon(pokemon) {
        const primaryType = pokemon.types[0]?.type.name || 'normal';
        const element = this.mapPokemonTypeToElement(primaryType);
        if (!element) {
            return null;
        }
        const hpStat = pokemon.stats.find((s) => s.stat.name === 'hp')?.base_stat || 50;
        const attackStat = pokemon.stats.find((s) => s.stat.name === 'attack')?.base_stat || 50;
        const imageUrl = pokemon.sprites.other?.['official-artwork']?.front_default ||
            pokemon.sprites.front_default ||
            `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;
        const topicMapping = {
            Fire: 'fire',
            Water: 'water',
            Grass: 'nature',
            Electric: 'technology',
        };
        return {
            name: pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1),
            element,
            imageUrl,
            baseHp: Math.max(50, Math.min(150, hpStat)),
            baseAttack: Math.max(30, Math.min(100, attackStat)),
            evolutionLevel: 5,
            unlockTopic: topicMapping[element] || 'general',
            unlockVocabCount: 10,
            level: 1,
            pokeapiId: pokemon.id,
        };
    }
    async seedJapamonsFromPokeAPI(limit = 20, offset = 0) {
        this.logger.log(`Fetching ${limit} Pokemons from PokeAPI...`);
        const pokemons = await this.getPokemons(limit, offset);
        const japamons = [];
        for (const pokemon of pokemons) {
            const japamonData = await this.convertPokemonToJapamon(pokemon);
            if (japamonData) {
                japamons.push(japamonData);
                this.logger.log(`Converted ${pokemon.name} → ${japamonData.name} (${japamonData.element})`);
            }
        }
        return japamons;
    }
    async getElementAdvantagesFromPokeAPI() {
        const types = ['fire', 'water', 'grass', 'electric'];
        const advantages = {};
        for (const type of types) {
            try {
                const typeData = await this.getTypeEffectiveness(type);
                const element = this.mapPokemonTypeToElement(type);
                if (!element)
                    continue;
                advantages[element] = {};
                for (const doubleDamageType of typeData.damage_relations.double_damage_to) {
                    const targetElement = this.mapPokemonTypeToElement(doubleDamageType.name);
                    if (targetElement) {
                        advantages[element][targetElement] = 2.0;
                    }
                }
                for (const halfDamageType of typeData.damage_relations.half_damage_to) {
                    const targetElement = this.mapPokemonTypeToElement(halfDamageType.name);
                    if (targetElement && !advantages[element][targetElement]) {
                        advantages[element][targetElement] = 0.5;
                    }
                }
            }
            catch (error) {
                this.logger.warn(`Failed to get type effectiveness for ${type}:`, error);
            }
        }
        return advantages;
    }
    async validateElementAdvantages() {
        const pokeapiAdvantages = await this.getElementAdvantagesFromPokeAPI();
        const ourAdvantages = {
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
        const differences = [];
        for (const [attacker, defenders] of Object.entries(ourAdvantages)) {
            for (const [defender, ourMultiplier] of Object.entries(defenders)) {
                const pokeapiMultiplier = pokeapiAdvantages[attacker]?.[defender] || 1.0;
                if (Math.abs(ourMultiplier - pokeapiMultiplier) > 0.1) {
                    differences.push({
                        attacker,
                        defender,
                        our: ourMultiplier,
                        pokeapi: pokeapiMultiplier,
                    });
                }
            }
        }
        return {
            ourAdvantages,
            pokeapiAdvantages,
            differences,
            isValid: differences.length === 0,
        };
    }
};
exports.PokeapiService = PokeapiService;
exports.PokeapiService = PokeapiService = PokeapiService_1 = __decorate([
    (0, common_1.Injectable)()
], PokeapiService);
//# sourceMappingURL=pokeapi.service.js.map