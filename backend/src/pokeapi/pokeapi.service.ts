import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

export interface Pokemon {
  id: number;
  name: string;
  types: Array<{ type: { name: string } }>;
  sprites: {
    front_default: string;
    other?: {
      'official-artwork'?: {
        front_default: string;
      };
    };
  };
  stats: Array<{
    base_stat: number;
    stat: { name: string };
  }>;
}

export interface TypeEffectiveness {
  damage_relations: {
    double_damage_to: Array<{ name: string }>;
    double_damage_from: Array<{ name: string }>;
    half_damage_to: Array<{ name: string }>;
    half_damage_from: Array<{ name: string }>;
    no_damage_to: Array<{ name: string }>;
    no_damage_from: Array<{ name: string }>;
  };
}

@Injectable()
export class PokeapiService {
  private readonly logger = new Logger(PokeapiService.name);
  private readonly baseUrl = 'https://pokeapi.co/api/v2';

  /**
   * Map Pokemon types to Japamon elements
   */
  private mapPokemonTypeToElement(pokemonType: string): string | null {
    const typeMapping: Record<string, string> = {
      fire: 'Fire',
      water: 'Water',
      grass: 'Grass',
      electric: 'Electric',
      // Có thể thêm mapping cho các types khác
      ground: 'Electric', // Ground có thể map sang Electric
      rock: 'Fire', // Rock có thể map sang Fire
      ice: 'Water', // Ice có thể map sang Water
      bug: 'Grass', // Bug có thể map sang Grass
    };

    return typeMapping[pokemonType.toLowerCase()] || null;
  }

  /**
   * Get Pokemon by ID or name
   */
  async getPokemon(idOrName: number | string): Promise<Pokemon> {
    try {
      const response = await axios.get<Pokemon>(
        `${this.baseUrl}/pokemon/${idOrName}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch Pokemon ${idOrName}:`, error);
      throw new Error(`Failed to fetch Pokemon: ${idOrName}`);
    }
  }

  /**
   * Get Pokemon type effectiveness
   */
  async getTypeEffectiveness(typeName: string): Promise<TypeEffectiveness> {
    try {
      const response = await axios.get<TypeEffectiveness>(
        `${this.baseUrl}/type/${typeName}`,
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch type ${typeName}:`, error);
      throw new Error(`Failed to fetch type: ${typeName}`);
    }
  }

  /**
   * Get multiple Pokemon
   */
  async getPokemons(limit: number = 20, offset: number = 0) {
    try {
      const response = await axios.get<{
        results: Array<{ name: string; url: string }>;
      }>(`${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`);

      const pokemons = await Promise.all(
        response.data.results.map(async (result) => {
          const pokemonId = result.url.split('/').slice(-2, -1)[0];
          return this.getPokemon(parseInt(pokemonId));
        }),
      );

      return pokemons;
    } catch (error) {
      this.logger.error('Failed to fetch Pokemons:', error);
      throw new Error('Failed to fetch Pokemons');
    }
  }

  /**
   * Convert Pokemon to Japamon data structure
   */
  async convertPokemonToJapamon(pokemon: Pokemon) {
    // Get primary type
    const primaryType = pokemon.types[0]?.type.name || 'normal';
    const element = this.mapPokemonTypeToElement(primaryType);

    if (!element) {
      return null; // Skip if type không map được
    }

    // Get stats
    const hpStat = pokemon.stats.find((s) => s.stat.name === 'hp')?.base_stat || 50;
    const attackStat = pokemon.stats.find((s) => s.stat.name === 'attack')?.base_stat || 50;

    // Get image URL (prefer official artwork)
    const imageUrl =
      pokemon.sprites.other?.['official-artwork']?.front_default ||
      pokemon.sprites.front_default ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

    // Determine unlock topic based on element
    const topicMapping: Record<string, string> = {
      Fire: 'fire',
      Water: 'water',
      Grass: 'nature',
      Electric: 'technology',
    };

    return {
      name: pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1),
      element,
      imageUrl,
      baseHp: Math.max(50, Math.min(150, hpStat)), // Clamp between 50-150
      baseAttack: Math.max(30, Math.min(100, attackStat)), // Clamp between 30-100
      evolutionLevel: 5, // Default evolution level
      unlockTopic: topicMapping[element] || 'general',
      unlockVocabCount: 10,
      level: 1,
      pokeapiId: pokemon.id, // Store original Pokemon ID for reference
    };
  }

  /**
   * Seed Japamons from PokeAPI
   */
  async seedJapamonsFromPokeAPI(
    limit: number = 20,
    offset: number = 0,
  ): Promise<Array<any>> {
    this.logger.log(`Fetching ${limit} Pokemons from PokeAPI...`);

    const pokemons = await this.getPokemons(limit, offset);
    const japamons: any[] = [];

    for (const pokemon of pokemons) {
      const japamonData = await this.convertPokemonToJapamon(pokemon);
      if (japamonData) {
        japamons.push(japamonData);
        this.logger.log(`Converted ${pokemon.name} → ${japamonData.name} (${japamonData.element})`);
      }
    }

    return japamons;
  }

  /**
   * Get element advantages from PokeAPI type effectiveness
   */
  async getElementAdvantagesFromPokeAPI() {
    const types = ['fire', 'water', 'grass', 'electric'];
    const advantages: Record<string, Record<string, number>> = {};

    for (const type of types) {
      try {
        const typeData = await this.getTypeEffectiveness(type);
        const element = this.mapPokemonTypeToElement(type);

        if (!element) continue;

        advantages[element] = {};

        // Map double damage to = 2.0x
        for (const doubleDamageType of typeData.damage_relations.double_damage_to) {
          const targetElement = this.mapPokemonTypeToElement(doubleDamageType.name);
          if (targetElement) {
            advantages[element][targetElement] = 2.0;
          }
        }

        // Map half damage to = 0.5x
        for (const halfDamageType of typeData.damage_relations.half_damage_to) {
          const targetElement = this.mapPokemonTypeToElement(halfDamageType.name);
          if (targetElement && !advantages[element][targetElement]) {
            advantages[element][targetElement] = 0.5;
          }
        }

        // Map no damage to = 0x (skip for now, use 0.5x instead)
        // Default to 1.0x for unmapped types
      } catch (error) {
        this.logger.warn(`Failed to get type effectiveness for ${type}:`, error);
      }
    }

    return advantages;
  }

  /**
   * Validate our element advantages against PokeAPI
   */
  async validateElementAdvantages() {
    const pokeapiAdvantages = await this.getElementAdvantagesFromPokeAPI();
    
    // Our current advantages
    const ourAdvantages: Record<string, Record<string, number>> = {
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

    const differences: Array<{
      attacker: string;
      defender: string;
      our: number;
      pokeapi: number;
    }> = [];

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
}
