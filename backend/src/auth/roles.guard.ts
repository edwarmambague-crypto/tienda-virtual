import {
  CanActivate, ExecutionContext, ForbiddenException, Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '../users/user.entity';
import { ROLES_KEY, type AuthRequest } from './auth.types';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) return true; // basta con tener sesión

    const req = context.switchToHttp().getRequest<AuthRequest>();
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenException('No tienes permisos para esta operación.');
    }
    return true;
  }
}