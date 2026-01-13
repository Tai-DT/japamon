import { Controller, Get, Post, Query, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { PokeapiService, Pokemon, TypeEffectiveness } from './pokeapi.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('pokeapi')
export class PokeapiController {
  constructor(
    private readonly pokeapiService: PokeapiService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Get Pokemon by ID or name
   */
  @Get('pokemon/:idOrName')
  async getPokemon(@Param('idOrName') idOrName: string): Promise<Pokemon> {
    const pokemon = await this.pokeapiService.getPokemon(idOrName);
    return pokemon;
  }

  /**
   * Get multiple Pokemons
   */
  @Get('pokemons')
  async getPokemons(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<Pokemon[]> {
    const limitNum = limit ? parseInt(limit) : 20;
    const offsetNum = offset ? parseInt(offset) : 0;
    return this.pokeapiService.getPokemons(limitNum, offsetNum);
  }

  /**
   * Get type effectiveness
   */
  @Get('type/:typeName')
  async getTypeEffectiveness(@Param('typeName') typeName: string): Promise<TypeEffectiveness> {
    return this.pokeapiService.getTypeEffectiveness(typeName);
  }

  /**
   * Convert Pokemon to Japamon format
   */
  @Get('pokemon/:idOrName/convert')
  async convertPokemon(@Param('idOrName') idOrName: string) {
    const pokemon = await this.pokeapiService.getPokemon(idOrName);
    return this.pokeapiService.convertPokemonToJapamon(pokemon);
  }

  /**
   * Seed Japamons from PokeAPI
   */
  @Post('seed-japamons')
  @UseGuards(JwtAuthGuard)
  async seedJapamons(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 20;
    const offsetNum = offset ? parseInt(offset) : 0;

    const japamonsData = await this.pokeapiService.seedJapamonsFromPokeAPI(
      limitNum,
      offsetNum,
    );

    // Save to database
    const createdJapamons: any[] = [];
    for (const japamonData of japamonsData) {
      const { pokeapiId, ...data } = japamonData;
      // Check if japamon with this name exists
      const existing = await this.prisma.japamon.findFirst({
        where: { name: data.name },
      });
      
      let japamon;
      if (existing) {
        japamon = await this.prisma.japamon.update({
          where: { id: existing.id },
          data: data,
        });
      } else {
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

  /**
   * Get element advantages from PokeAPI
   */
  @Get('element-advantages')
  async getElementAdvantages() {
    return this.pokeapiService.getElementAdvantagesFromPokeAPI();
  }

  /**
   * Validate our element advantages against PokeAPI
   */
  @Get('validate-advantages')
  async validateAdvantages() {
    return this.pokeapiService.validateElementAdvantages();
  }
}
