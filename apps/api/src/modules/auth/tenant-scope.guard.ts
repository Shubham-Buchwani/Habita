import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthTokenPayload } from '@societyos/shared-types';

@Injectable()
export class TenantScopeGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: AuthTokenPayload = request.user;

    if (!user) {
      return false; // Handled by JwtAuthGuard first
    }

    // In a full implementation, we'd check if the user's role allows them
    // to access the requested resource. For now, we just ensure they have a valid societyId.
    const requestedSocietyId = request.headers['x-society-id'] || user.societyId;
    
    if (!requestedSocietyId) {
      throw new ForbiddenException('User is not associated with any society.');
    }

    // Inject societyId directly into request body or params if needed,
    // though it's better for controllers to extract it directly from req.user
    // or headers as they are doing now.
    
    return true;
  }
}
