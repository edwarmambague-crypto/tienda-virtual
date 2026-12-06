import {
  applyDecorators, createParamDecorator, ExecutionContext, SetMetadata, UseGuards,
} from '@nestjs/common';
import type { Role } from '../users/user.entity';
import { ROLES_KEY, type AuthRequest, type AuthUser } from './auth.types';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

/** @Auth() exige sesión. @Auth('admin') exige sesión y rol admin. */
export const Auth = (...roles: Role[]) =>
  applyDecorators(SetMetadata(ROLES_KEY, roles), UseGuards(JwtAuthGuard, RolesGuard));

/** Entrega el usuario autenticado dentro del método del controlador. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser =>
    ctx.switchToHttp().getRequest<AuthRequest>().user as AuthUser,
);