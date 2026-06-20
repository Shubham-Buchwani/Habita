import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AuthTokenPayload } from '@societyos/shared-types';

/**
 * TenantScopeGuard enforces that an authenticated user has an active society_id
 * and prevents cross-tenant data access.
 * Apply this to all routes that require society context.
 */
@Injectable()
export class TenantScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthTokenPayload;

    if (!user) {
      return false; // Authentication should be handled by JwtAuthGuard first
    }

    // Super admins can bypass tenant scoping for global operations
    if (user.role === 'super_admin') {
      return true;
    }

    if (!user.societyId) {
      throw new ForbiddenException('Access denied: You are not linked to an active society.');
    }

    // Attach the societyId to the request body/query for easy access by controllers
    // if needed, but best practice is for controllers to read req.user.societyId
    return true;
  }
}
