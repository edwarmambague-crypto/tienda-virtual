import {
  CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Role } from '../users/user.entity';
import type { AuthRequest } from './auth.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const header = req.headers.authorization;
    const [type, token] = typeof header === 'string' ? header.split(' ') : [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Debes iniciar sesión.');
    }

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; role: Role }>(token);
      req.user = { id: payload.sub, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException('La sesión no es válida o expiró.');
    }
  }
}