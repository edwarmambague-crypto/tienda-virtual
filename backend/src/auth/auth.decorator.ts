import {
  applyDecorators, createParamDecorator, ExecutionContext, SetMetadata, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Role } from '../users/user.entity';
import { ROLES_KEY, type AuthRequest, type AuthUser } from './auth.types';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

/** @Auth() exige sesión. @Auth('admin') exige sesión y rol admin. */
export const Auth = (...roles: Role[]) =>
  applyDecorators(
    SetMetadata(ROLES_KEY, roles),
    UseGuards(JwtAuthGuard, RolesGuard),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Sin sesión, o el token no es válido o expiró.' }),
    ...(roles.length > 0
      ? [ApiForbiddenResponse({ description: 'Tu rol no tiene permiso para esta operación.' })]
      : []),
  );

/** Entrega el usuario autenticado dentro del método del controlador. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthRequest>().user as AuthUser,
);