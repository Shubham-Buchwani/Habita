import { Controller, Get, Patch, Body, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthTokenPayload } from '@societyos/shared-types';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getProfile(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    return this.usersService.getProfile(user.userId);
  }

  @Patch('me')
  async updateProfile(@Req() req: any, @Body() dto: { name?: string; languagePreference?: string }) {
    const user = req.user as AuthTokenPayload;
    return this.usersService.updateProfile(user.userId, dto);
  }
}
