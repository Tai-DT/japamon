import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  /**
   * Tạo hoặc lấy conversation với một user
   */
  @Post('conversation')
  async getOrCreateConversation(@Request() req, @Body() body: { userId: number }) {
    return this.messagesService.getOrCreateConversation(req.user.id, body.userId);
  }

  /**
   * Lấy danh sách conversations
   */
  @Get('conversations')
  async getConversations(@Request() req) {
    return this.messagesService.getConversations(req.user.id);
  }

  /**
   * Gửi tin nhắn
   */
  @Post('conversation/:conversationId')
  async sendMessage(
    @Request() req,
    @Param('conversationId', ParseIntPipe) conversationId: number,
    @Body() body: { content: string; messageType?: string },
  ) {
    return this.messagesService.sendMessage(
      conversationId,
      req.user.id,
      body.content,
      body.messageType || 'text',
    );
  }

  /**
   * Lấy tin nhắn của conversation
   */
  @Get('conversation/:conversationId')
  async getMessages(
    @Request() req,
    @Param('conversationId', ParseIntPipe) conversationId: number,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    return this.messagesService.getMessages(
      conversationId,
      req.user.id,
      parseInt(page),
      parseInt(limit),
    );
  }

  /**
   * Đánh dấu tin nhắn đã đọc
   */
  @Post('conversation/:conversationId/read')
  async markAsRead(@Request() req, @Param('conversationId', ParseIntPipe) conversationId: number) {
    return this.messagesService.markAsRead(conversationId, req.user.id);
  }

  /**
   * Xóa tin nhắn
   */
  @Delete(':messageId')
  async deleteMessage(@Request() req, @Param('messageId', ParseIntPipe) messageId: number) {
    return this.messagesService.deleteMessage(messageId, req.user.id);
  }

  /**
   * Gửi quiz message
   */
  @Post('conversation/:conversationId/quiz')
  async sendQuizMessage(
    @Request() req,
    @Param('conversationId', ParseIntPipe) conversationId: number,
    @Body() body: { vocabCardId: number },
  ) {
    return this.messagesService.sendQuizMessage(conversationId, req.user.id, body.vocabCardId);
  }

  /**
   * Submit quiz answer
   */
  @Post('quiz/:messageId/answer')
  async submitQuizAnswer(
    @Request() req,
    @Param('messageId', ParseIntPipe) messageId: number,
    @Body() body: { selectedAnswer: number },
  ) {
    return this.messagesService.submitQuizAnswer(messageId, req.user.id, body.selectedAnswer);
  }
}
