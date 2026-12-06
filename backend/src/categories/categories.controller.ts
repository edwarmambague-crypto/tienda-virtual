import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/auth.decorator';
import { CategoriesService } from './categories.service';
import { CategoryDto } from './dto/category.dto';

@ApiTags('Categorías')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar categorías (público)' })
  @ApiOkResponse({ description: 'Lista de categorías.' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver una categoría (público)' })
  @ApiOkResponse({ description: 'La categoría.' })
  @ApiNotFoundResponse({ description: 'La categoría no existe.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Auth('admin')
  @ApiOperation({ summary: 'Crear una categoría (admin)' })
  @ApiCreatedResponse({ description: 'Categoría creada.' })
  @ApiBadRequestResponse({ description: 'Datos inválidos.' })
  @ApiConflictResponse({ description: 'Ya existe una categoría con ese nombre.' })
  create(@Body() dto: CategoryDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Auth('admin')
  @ApiOperation({ summary: 'Editar una categoría (admin)' })
  @ApiOkResponse({ description: 'Categoría actualizada.' })
  @ApiBadRequestResponse({ description: 'Datos inválidos.' })
  @ApiNotFoundResponse({ description: 'La categoría no existe.' })
  @ApiConflictResponse({ description: 'Ya existe una categoría con ese nombre.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: CategoryDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Auth('admin')
  @HttpCode(204)
  @ApiOperation({ summary: 'Eliminar una categoría (admin)' })
  @ApiNoContentResponse({ description: 'Categoría eliminada.' })
  @ApiNotFoundResponse({ description: 'La categoría no existe.' })
  @ApiConflictResponse({ description: 'La categoría tiene productos asociados.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}