import { Controller, Get, Post, Param, ParseIntPipe, UseGuards, Request, Body } from '@nestjs/common';
import { UserJapamonsService } from './user-japamons.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('user-japamons')
@UseGuards(JwtAuthGuard)
export class UserJapamonsController {
  constructor(private readonly userJapamonsService: UserJapamonsService) {}

  @Get('inventory')
  getInventory(@Request() req) {
    return this.userJapamonsService.getUserInventory(req.user.id);
  }

  @Get('active')
  getActive(@Request() req) {
    return this.userJapamonsService.getActiveJapamon(req.user.id);
  }

  @Post('add')
  addJapamon(@Request() req, @Body() body: { japamonId: number }) {
    return this.userJapamonsService.addJapamonToUser(req.user.id, body.japamonId);
  }

  @Post(':id/activate')
  activate(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.userJapamonsService.setActiveJapamon(req.user.id, id);
  }

  @Get(':id/evolution')
  checkEvolution(@Param('id', ParseIntPipe) id: number) {
    return this.userJapamonsService.checkEvolution(id);
  }
}




