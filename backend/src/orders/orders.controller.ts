import {
  Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse,
  ApiOkResponse, ApiOperation, ApiTags,
} from '@nestjs/swagger';
import { Auth, CurrentUser } from '../auth/auth.decorator';
import type { AuthUser } from '../auth/auth.types';
import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQueryDto } from './dto/find-orders-query.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@ApiTags('Pedidos')
@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Post()
  @Auth('cliente')
  @ApiOperation({
    summary: 'Crear un pedido (cliente)',
    description:
      'Solo se envían ids y cantidades. El servidor calcula el total con los precios de la base de datos, valida el stock y lo descuenta dentro de una transacción.',
  })
  @ApiCreatedResponse({ description: 'Pedido creado.' })
  @ApiBadRequestResponse({ description: 'Datos inválidos o productos inexistentes.' })
  @ApiConflictResponse({ description: 'Stock insuficiente.' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.service.create(user.id, dto);
  }

  // IMPORTANTE: 'mine' debe ir ANTES que ':id', o Nest intentaría leer "mine" como un número
  @Get('mine')
  @Auth('cliente')
  @ApiOperation({ summary: 'Mis pedidos (cliente)' })
  @ApiOkResponse({ description: 'Pedidos del usuario autenticado, el más reciente primero.' })
  findMine(@CurrentUser() user: AuthUser) {
    return this.service.findMine(user.id);
  }

  @Get()
  @Auth('admin')
  @ApiOperation({ summary: 'Todos los pedidos, con filtro opcional por estado (admin)' })
  @ApiOkResponse({ description: 'Lista de pedidos con el nombre del cliente.' })
  @ApiBadRequestResponse({ description: 'El estado del filtro no es válido.' })
  findAll(@Query() query: FindOrdersQueryDto) {
    return this.service.findAll(query.status);
  }

  @Get(':id')
  @Auth()
  @ApiOperation({ summary: 'Ver un pedido (dueño o admin)' })
  @ApiOkResponse({ description: 'El pedido.' })
  @ApiNotFoundResponse({ description: 'El pedido no existe.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.service.findOne(id, user);
  }

  @Patch(':id/status')
  @Auth('admin')
  @ApiOperation({
    summary: 'Cambiar el estado de un pedido (admin)',
    description:
      'Transiciones válidas: pendiente → enviado o cancelado; enviado → entregado. Al cancelar se devuelve el stock.',
  })
  @ApiOkResponse({ description: 'Pedido actualizado.' })
  @ApiBadRequestResponse({ description: 'Estado inválido.' })
  @ApiNotFoundResponse({ description: 'El pedido no existe.' })
  @ApiConflictResponse({ description: 'Transición de estado no permitida.' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderStatusDto) {
    return this.service.updateStatus(id, dto.status);
  }
}