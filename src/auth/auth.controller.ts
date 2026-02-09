import { Controller, Post, Body, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { UserRole } from '../entities/user.entity';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Post('register')
  @UseGuards(JwtAuthGuard)
  async register(
    @Body() body: { name: string; email: string; password: string; role: UserRole },
    @Req() req: any,
  ) {
    const user = req.user;
    if (user.role !== UserRole.CAB && user.role !== UserRole.INCIDENT_MANAGER) {
      throw new UnauthorizedException('Solo CAB o INCIDENT_MANAGER pueden registrar usuarios');
    }
    return this.authService.register(body.name, body.email, body.password, body.role);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Body() body: { oldPassword: string; newPassword: string },
    @Req() req: any,
  ) {
    return this.authService.changePassword(req.user.id, body.oldPassword, body.newPassword);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: { email: string }): Promise<{ message: string }> {
    try {
      await this.userService.forgotPassword(body.email);
      return { message: 'Password reset email sent' };
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }

  @Post('reset-password')
  async resetPassword(@Body() body: { token: string; password: string }): Promise<{ message: string }> {
    try {
      await this.userService.resetPassword(body.token, body.password);
      return { message: 'Password reset successfully' };
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }
}