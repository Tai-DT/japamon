import { Controller, Post, Body, UseGuards, Get, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: { email: string; password: string }) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    return this.authService.login(user);
  }

  @Post('admin/login')
  async adminLogin(@Body() loginDto: { email: string; password: string }) {
    const admin = await this.authService.validateAdmin(
      loginDto.email,
      loginDto.password,
    );
    return this.authService.login(admin);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/profile')
  getAdminProfile(@Request() req) {
    return req.user;
  }
}

