import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthTokenPayload } from '@societyos/shared-types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback-secret-for-dev-only-change-me',
    });
  }

  async validate(payload: any): Promise<AuthTokenPayload> {
    // The payload should contain userId
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub || payload.userId },
      include: {
        flatResidencies: {
          where: { status: 'approved', moveOutDate: null },
          take: 1, // Get the primary active residency
        },
        committeeRoles: {
          where: { termEnd: null },
          take: 1,
        }
      }
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    // Determine effective role and societyId
    let role = 'resident_tenant';
    let societyId = undefined;

    if (user.committeeRoles.length > 0) {
      role = 'committee_admin';
      societyId = user.committeeRoles[0].societyId;
    } else if (user.flatResidencies.length > 0) {
      const residency = user.flatResidencies[0];
      role = residency.relationshipType === 'owner' ? 'resident_owner' : 'resident_tenant';
      societyId = residency.societyId;
    }

    return {
      userId: user.id,
      phoneNumber: user.phoneNumber,
      societyId,
      role: role as any,
      isSystemAdmin: (user as any).isSystemAdmin,
    };
  }
}
