import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { JapamonsService } from './japamons.service';

@Controller('japamons')
export class JapamonsController {
  constructor(private readonly japamonsService: JapamonsService) {}

  @Get()
  findAll(@Query('element') element?: string) {
    if (element) {
      return this.japamonsService.findByElement(element);
    }
    return this.japamonsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.japamonsService.findOne(id);
  }
}




