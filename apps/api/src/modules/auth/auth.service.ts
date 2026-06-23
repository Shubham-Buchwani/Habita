import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../../prisma/prisma.service';
import { RequestOtpDto, VerifyOtpDto, AuthResponse } from '@societyos/shared-types';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  private supabase: SupabaseClient;
  private readonly logger = new Logger(AuthService.name);
  private readonly fast2smsKey = process.env.FAST2SMS_API_KEY;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {
    const supabaseUrl = process.env.SUPABASE_URL || 'http://localhost:8000';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy-key';
    this.supabase = createClient(supabaseUrl, supabaseKey);

    if (!this.fast2smsKey) {
      this.logger.warn('Fast2SMS API key not found. OTPs will be printed to console (Mock Mode).');
    }
  }

  // ─── Refresh Token Helpers ────────────────────────────
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private generateRefreshToken(): string {
    return crypto.randomBytes(40).toString('hex');
  }

  private async storeRefreshToken(userId: string, rawToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await this.prisma.refreshToken.create({
      data: { userId, tokenHash, expiresAt },
    });
  }

  async requestOtp(dto: RequestOtpDto): Promise<{ success: boolean; message: string }> {
    const { phoneNumber } = dto;
    
    if (phoneNumber === '+919876543210') {
      return { success: true, message: 'Developer OTP sent' };
    }

    // Rate limiting: max 3 OTPs per phone per 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentCount = await this.prisma.otpVerification.count({
      where: { phone: phoneNumber, createdAt: { gt: tenMinutesAgo } }
    });
    if (recentCount >= 3) {
      throw new BadRequestException('Too many OTP requests. Please wait 10 minutes before trying again.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    await this.prisma.otpVerification.create({
      data: {
        phone: phoneNumber,
        code,
        expiresAt,
      }
    });

    let sentViaSms = false;
    if (this.fast2smsKey) {
      try {
        // Fast2SMS expects numbers without +91 if Indian
        const cleanNumber = phoneNumber.replace('+91', '');
        const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            'authorization': this.fast2smsKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            route: 'q',
            message: `Your SocietyOS login OTP is: ${code}. Valid for 5 mins.`,
            flash: 0,
            numbers: cleanNumber
          })
        });
        
        const result = await response.json();
        if (result.return) {
          this.logger.log(`Sent OTP to ${phoneNumber} via Fast2SMS`);
          sentViaSms = true;
        } else {
          this.logger.warn(`Fast2SMS API returned error: ${result.message}`);
        }
      } catch (err: any) {
        this.logger.error(`Fast2SMS Error: ${err.message}`);
      }
    }

    if (!sentViaSms) {
      this.logger.log(`[MOCK OTP / FALLBACK] Send ${code} to ${phoneNumber}`);
    }

    return { success: true, message: 'OTP sent successfully' };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<AuthResponse> {
    const { phoneNumber, otp } = dto;

    if (phoneNumber === '+919876543210' && otp === '123456') {
      // Dev bypass
    } else {
      const record = await this.prisma.otpVerification.findFirst({
        where: {
          phone: phoneNumber,
          code: otp,
          used: false,
          expiresAt: { gt: new Date() }
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!record) {
        throw new UnauthorizedException('Invalid or expired OTP');
      }

      await this.prisma.otpVerification.update({
        where: { id: record.id },
        data: { used: true }
      });
    }

    // Upsert user in our database
    let user = await this.prisma.user.findUnique({
      where: { phoneNumber },
      include: { 
        flatResidencies: {
          include: {
            flat: { include: { block: true } },
            society: true
          }
        } 
      }
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      user = await this.prisma.user.create({
        data: {
          phoneNumber,
        },
        include: { 
          flatResidencies: {
            include: { flat: { include: { block: true } }, society: true }
          } 
        }
      });
    }

    const token = this.jwtService.sign({
      sub: user.id,
      phoneNumber: user.phoneNumber,
      email: user.email,
      societyId: user.flatResidencies?.[0]?.societyId,
      isSystemAdmin: user.isSystemAdmin,
    });

    // Generate and store refresh token
    const refreshToken = this.generateRefreshToken();
    await this.storeRefreshToken(user.id, refreshToken);

    const mappedFlats = user.flatResidencies.map((r: any) => ({
      flatId: r.flatId,
      societyId: r.societyId,
      societyName: r.society?.name,
      flatNumber: r.flat?.flatNumber,
      blockName: r.flat?.block?.name,
      role: r.relationshipType,
    }));

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        name: user.name,
        profilePhotoUrl: user.profilePhotoUrl,
        isNewUser,
        isSystemAdmin: (user as any).isSystemAdmin,
        hasLinkedFlat: user.flatResidencies.length > 0,
        societyId: user.flatResidencies?.[0]?.societyId,
        flats: mappedFlats,
      },
    };
  }

  async signupEmail(dto: { email: string; password: string }): Promise<AuthResponse> {
    const { data, error } = await this.supabase.auth.signUp({
      email: dto.email,
      password: dto.password,
    });

    if (error) {
      throw new BadRequestException(error.message);
    }
    if (!data.user) {
      throw new BadRequestException('Signup failed');
    }

    let user = await this.prisma.user.findFirst({
      where: { id: data.user.id },
      include: { 
        flatResidencies: {
          include: { flat: { include: { block: true } }, society: true }
        } 
      }
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      user = await this.prisma.user.create({
        data: {
          id: data.user.id,
          email: dto.email,
        },
        include: { 
          flatResidencies: {
            include: { flat: { include: { block: true } }, society: true }
          } 
        }
      });
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isSystemAdmin: user.isSystemAdmin,
    });

    const mappedFlats = user.flatResidencies?.map((r: any) => ({
      flatId: r.flatId,
      societyId: r.societyId,
      societyName: r.society?.name,
      flatNumber: r.flat?.flatNumber,
      blockName: r.flat?.block?.name,
      role: r.relationshipType,
    })) || [];

    return {
      token,
      refreshToken: data.session?.refresh_token || '',
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        name: user.name,
        profilePhotoUrl: user.profilePhotoUrl,
        isNewUser,
        isSystemAdmin: (user as any).isSystemAdmin,
        hasLinkedFlat: user.flatResidencies?.length > 0,
        flats: mappedFlats,
      },
    };
  }

  async loginEmail(dto: { email: string; password: string }): Promise<AuthResponse> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });

    if (error || !data.user) {
      throw new UnauthorizedException(error?.message || 'Invalid credentials');
    }

    let user = await this.prisma.user.findFirst({
      where: { id: data.user.id },
      include: { 
        flatResidencies: {
          include: { flat: { include: { block: true } }, society: true }
        } 
      }
    });

    if (!user) {
      // Edge case if user deleted from our DB but exists in Supabase
      user = await this.prisma.user.create({
        data: { id: data.user.id, email: dto.email },
        include: { 
          flatResidencies: {
            include: { flat: { include: { block: true } }, society: true }
          } 
        }
      });
    }

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isSystemAdmin: user.isSystemAdmin,
    });

    const mappedFlats = user.flatResidencies?.map((r: any) => ({
      flatId: r.flatId,
      societyId: r.societyId,
      societyName: r.society?.name,
      flatNumber: r.flat?.flatNumber,
      blockName: r.flat?.block?.name,
      role: r.relationshipType,
    })) || [];

    return {
      token,
      refreshToken: data.session?.refresh_token || '',
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        name: user.name,
        profilePhotoUrl: user.profilePhotoUrl,
        isNewUser: false,
        isSystemAdmin: (user as any).isSystemAdmin,
        hasLinkedFlat: user.flatResidencies?.length > 0,
        flats: mappedFlats,
      },
    };
  }

  async completeProfile(userId: string, phoneNumber: string, name?: string) {
    const existing = await this.prisma.user.findUnique({ where: { phoneNumber } });
    if (existing && existing.id !== userId) {
      throw new BadRequestException('Phone number already in use by another account');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { phoneNumber, name: name || undefined },
    });

    // Re-issue token with phoneNumber
    const token = this.jwtService.sign({
      sub: updated.id,
      email: updated.email,
      phoneNumber: updated.phoneNumber,
      isSystemAdmin: updated.isSystemAdmin,
    });

    return { success: true, token, user: updated };
  }

  // ─── Refresh Token Rotation ───────────────────────────
  async refreshAccessToken(rawRefreshToken: string): Promise<AuthResponse> {
    const tokenHash = this.hashToken(rawRefreshToken);

    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Revoke the old token
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    // Find the user
    const user = await this.prisma.user.findUnique({
      where: { id: stored.userId },
      include: { 
        flatResidencies: {
          where: { moveOutDate: null },
          include: { flat: { include: { block: true } }, society: true }
        }, 
        committeeRoles: { where: { termEnd: null }, take: 1 } 
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Determine role and societyId (same logic as jwt.strategy)
    let role = 'resident_tenant';
    let societyId: string | undefined;
    if (user.committeeRoles.length > 0) {
      role = 'committee_admin';
      societyId = user.committeeRoles[0].societyId;
    } else if (user.flatResidencies.length > 0) {
      const residency = user.flatResidencies[0];
      role = residency.relationshipType === 'owner' ? 'resident_owner' : 'resident_tenant';
      societyId = residency.societyId;
    }

    // Issue new access token
    const newAccessToken = this.jwtService.sign({
      sub: user.id,
      phoneNumber: user.phoneNumber,
      email: user.email,
      societyId,
    });

    // Issue new refresh token (rotation)
    const newRefreshToken = this.generateRefreshToken();
    await this.storeRefreshToken(user.id, newRefreshToken);

    const mappedFlats = user.flatResidencies?.map((r: any) => ({
      flatId: r.flatId,
      societyId: r.societyId,
      societyName: r.society?.name,
      flatNumber: r.flat?.flatNumber,
      blockName: r.flat?.block?.name,
      role: r.relationshipType,
    })) || [];

    return { 
      token: newAccessToken, 
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        email: user.email,
        name: user.name,
        profilePhotoUrl: user.profilePhotoUrl,
        isNewUser: false,
        isSystemAdmin: (user as any).isSystemAdmin,
        hasLinkedFlat: user.flatResidencies?.length > 0,
        flats: mappedFlats,
      }
    };
  }
}
