import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { RequestOtpDto, VerifyOtpDto, AuthResponse, SignupEmailDto, LoginEmailDto } from '@societyos/shared-types';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('request-otp')
  @HttpCode(HttpStatus.OK)
  async requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto): Promise<AuthResponse> {
    return this.authService.verifyOtp(dto);
  }

  @Post('signup-email')
  async signupEmail(@Body() dto: SignupEmailDto): Promise<AuthResponse> {
    return this.authService.signupEmail(dto);
  }

  @Post('login-email')
  @HttpCode(HttpStatus.OK)
  async loginEmail(@Body() dto: LoginEmailDto): Promise<AuthResponse> {
    return this.authService.loginEmail(dto);
  }

  @Post('complete-profile')
  @UseGuards(JwtAuthGuard)
  async completeProfile(@Req() req: any, @Body() body: { phoneNumber: string, name?: string }) {
    return this.authService.completeProfile(req.user.userId, body.phoneNumber, body.name);
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Body() body: { refreshToken: string }) {
    return this.authService.refreshAccessToken(body.refreshToken);
  }
}
