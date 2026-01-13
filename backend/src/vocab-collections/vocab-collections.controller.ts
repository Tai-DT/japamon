import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { VocabCollectionsService } from './vocab-collections.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vocab-collections')
@UseGuards(JwtAuthGuard)
export class VocabCollectionsController {
  constructor(private readonly vocabCollectionsService: VocabCollectionsService) {}

  /**
   * Tạo collection
   */
  @Post()
  async createCollection(@Request() req, @Body() body: { name: string; description?: string; isPublic?: boolean }) {
    return this.vocabCollectionsService.createCollection(req.user.id, body);
  }

  /**
   * Lấy collections của user
   */
  @Get()
  async getUserCollections(@Request() req) {
    return this.vocabCollectionsService.getUserCollections(req.user.id);
  }

  /**
   * Lấy public collections
   */
  @Get('public')
  async getPublicCollections(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 20;
    return this.vocabCollectionsService.getPublicCollections(limitNum);
  }

  /**
   * Get collection by ID
   */
  @Get(':id')
  async getCollection(@Request() req, @Param('id', ParseIntPipe) collectionId: number) {
    return this.vocabCollectionsService.getCollection(collectionId, req.user.id);
  }

  /**
   * Add vocab card to collection
   */
  @Post(':id/vocab-cards')
  async addVocabCard(
    @Request() req,
    @Param('id', ParseIntPipe) collectionId: number,
    @Body() body: { vocabCardId: number },
  ) {
    return this.vocabCollectionsService.addVocabCard(collectionId, body.vocabCardId, req.user.id);
  }

  /**
   * Remove vocab card from collection
   */
  @Delete(':id/vocab-cards/:vocabCardId')
  async removeVocabCard(
    @Request() req,
    @Param('id', ParseIntPipe) collectionId: number,
    @Param('vocabCardId', ParseIntPipe) vocabCardId: number,
  ) {
    return this.vocabCollectionsService.removeVocabCard(collectionId, vocabCardId, req.user.id);
  }

  /**
   * Delete collection
   */
  @Delete(':id')
  async deleteCollection(@Request() req, @Param('id', ParseIntPipe) collectionId: number) {
    return this.vocabCollectionsService.deleteCollection(collectionId, req.user.id);
  }
}
