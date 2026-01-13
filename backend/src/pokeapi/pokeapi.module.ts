import { Module } from '@nestjs/common';
import { PokeapiService } from './pokeapi.service';
import { PokeapiController } from './pokeapi.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PokeapiController],
  providers: [PokeapiService],
  exports: [PokeapiService],
})
export class PokeapiModule {}
