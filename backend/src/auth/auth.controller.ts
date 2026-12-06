import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Auth, CurrentUser } from './auth.decorator';
import { AuthService } from './auth.service';
import type { AuthUser } from './auth.types';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('login')
  @HttpCode(200) // por defecto un POST responde 201; un login no crea nada
  login(@Body() dto: LoginDto) {
    return this.service.login(dto);
  }

  @Get('me')
  @Auth()
  me(@CurrentUser() user: AuthUser) {
    return this.service.me(user.id);
  }
}