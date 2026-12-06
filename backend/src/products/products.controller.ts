import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@ApiTags('Productos')
@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar productos con filtros opcionales (público)' })
  @ApiOkResponse({ description: 'Lista de productos.' })
  @ApiBadRequestResponse({ description: 'Algún filtro tiene un valor inválido.' })
  findAll(@Query() query: FindProductsQueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver el detalle de un producto (público)' })
  @ApiOkResponse({ description: 'El producto.' })
  @ApiNotFoundResponse({ description: 'El producto no existe.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Auth('admin')
  @ApiOperation({ summary: 'Crear un producto (admin)' })
  @ApiCreatedResponse({ description: 'Producto creado.' })
  @ApiBadRequestResponse({ description: 'Datos inválidos o categoría inexistente.' })
  create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Auth('admin')
  @ApiOperation({ summary: 'Editar un producto (admin)' })
  @ApiOkResponse({ description: 'Producto actualizado.' })
  @ApiBadRequestResponse({ description: 'Datos inválidos o categoría inexistente.' })
  @ApiNotFoundResponse({ description: 'El producto no existe.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Auth('admin')
  @HttpCode(204)
  @ApiOperation({ summary: 'Eliminar un producto (admin)' })
  @ApiNoContentResponse({ description: 'Producto eliminado.' })
  @ApiNotFoundResponse({ description: 'El producto no existe.' })
  @ApiConflictResponse({ description: 'El producto tiene pedidos asociados.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}