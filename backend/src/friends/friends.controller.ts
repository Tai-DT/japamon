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
import { FriendsService } from './friends.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  /**
   * Tìm kiếm user
   */
  @Get('search')
  async searchUsers(@Request() req, @Query('q') query: string) {
    if (!query) {
      return [];
    }
    return this.friendsService.searchUsers(query, req.user.id);
  }

  /**
   * Gửi lời mời kết bạn
   */
  @Post('request')
  async sendFriendRequest(@Request() req, @Body() body: { receiverId: number }) {
    return this.friendsService.sendFriendRequest(req.user.id, body.receiverId);
  }

  /**
   * Chấp nhận lời mời kết bạn
   */
  @Post('accept/:friendId')
  async acceptFriendRequest(@Request() req, @Param('friendId', ParseIntPipe) friendId: number) {
    return this.friendsService.acceptFriendRequest(req.user.id, friendId);
  }

  /**
   * Từ chối lời mời kết bạn
   */
  @Delete('reject/:friendId')
  async rejectFriendRequest(@Request() req, @Param('friendId', ParseIntPipe) friendId: number) {
    return this.friendsService.rejectFriendRequest(req.user.id, friendId);
  }

  /**
   * Hủy kết bạn
   */
  @Delete(':friendId')
  async removeFriend(@Request() req, @Param('friendId', ParseIntPipe) friendId: number) {
    return this.friendsService.removeFriend(req.user.id, friendId);
  }

  /**
   * Lấy danh sách bạn bè
   */
  @Get()
  async getFriends(@Request() req) {
    return this.friendsService.getFriends(req.user.id);
  }

  /**
   * Lấy danh sách lời mời đã gửi
   */
  @Get('sent')
  async getSentRequests(@Request() req) {
    return this.friendsService.getSentRequests(req.user.id);
  }

  /**
   * Lấy danh sách lời mời đã nhận
   */
  @Get('received')
  async getReceivedRequests(@Request() req) {
    return this.friendsService.getReceivedRequests(req.user.id);
  }

  /**
   * Lấy study stats của bạn bè
   */
  @Get(':friendId/stats')
  async getFriendStats(@Request() req, @Param('friendId', ParseIntPipe) friendId: number) {
    return this.friendsService.getFriendStats(req.user.id, friendId);
  }

  /**
   * Lấy leaderboard bạn bè
   */
  @Get('leaderboard')
  async getFriendsLeaderboard(@Request() req) {
    return this.friendsService.getFriendsLeaderboard(req.user.id);
  }
}
