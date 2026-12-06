import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth, CurrentUser } from './auth.decorator';
import { AuthService } from './auth.service';
import type { AuthUser } from './auth.types';
import { LoginDto } from './dto/login.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('login')
  @HttpCode(200) // por defecto un POST responde 201; un login no crea nada
  @ApiOperation({ summary: 'Iniciar sesión y obtener un token JWT' })
  @ApiOkResponse({ description: 'Devuelve el token y los datos del usuario.' })
  @ApiBadRequestResponse({ description: 'Correo o contraseña con formato inválido.' })
  @ApiUnauthorizedResponse({ description: 'Correo o contraseña incorrectos.' })
  login(@Body() dto: LoginDto) {
    return this.service.login(dto);
  }

  @Get('me')
  @Auth()
  @ApiOperation({ summary: 'Datos del usuario autenticado' })
  @ApiOkResponse({ description: 'Usuario de la sesión actual.' })
  me(@CurrentUser() user: AuthUser) {
    return this.service.me(user.id);
  }
}