import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { StudyRoomsService } from './study-rooms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('study-rooms')
@UseGuards(JwtAuthGuard)
export class StudyRoomsController {
  constructor(private readonly studyRoomsService: StudyRoomsService) {}

  /**
   * Tạo study room
   */
  @Post()
  async createRoom(@Request() req, @Body() body: { name: string; topic?: string; jlptLevel?: string }) {
    return this.studyRoomsService.createRoom(req.user.id, body);
  }

  /**
   * Join study room
   */
  @Post(':id/join')
  async joinRoom(@Request() req, @Param('id', ParseIntPipe) roomId: number) {
    return this.studyRoomsService.joinRoom(req.user.id, roomId);
  }

  /**
   * Lấy thông tin room
   */
  @Get(':id')
  async getRoom(@Request() req, @Param('id', ParseIntPipe) roomId: number) {
    return this.studyRoomsService.getRoom(roomId, req.user.id);
  }

  /**
   * Lấy danh sách rooms của user
   */
  @Get()
  async getUserRooms(@Request() req) {
    return this.studyRoomsService.getUserRooms(req.user.id);
  }

  /**
   * Submit study session
   */
  @Post(':id/study')
  async submitStudySession(
    @Request() req,
    @Param('id', ParseIntPipe) roomId: number,
    @Body() body: { vocabCardId: number; isCorrect: boolean; responseTime: number },
  ) {
    return this.studyRoomsService.submitStudySession(req.user.id, roomId, body);
  }

  /**
   * Lấy leaderboard của room
   */
  @Get(':id/leaderboard')
  async getRoomLeaderboard(@Param('id', ParseIntPipe) roomId: number) {
    return this.studyRoomsService.getRoomLeaderboard(roomId);
  }

  /**
   * Lấy progress của room
   */
  @Get(':id/progress')
  async getRoomProgress(@Param('id', ParseIntPipe) roomId: number) {
    return this.studyRoomsService.getRoomProgress(roomId);
  }
}
