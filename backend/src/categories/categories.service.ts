import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowDbError } from '../common/db-errors';
import { Category } from './category.entity';
import { CategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly repo: Repository<Category>) {}

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const category = await this.repo.findOneBy({ id });
    if (!category) throw new NotFoundException('La categoría no existe.');
    return category;
  }

  async create(dto: CategoryDto) {
    try {
      return await this.repo.save(this.repo.create(dto));
    } catch (error) {
      rethrowDbError(error, { unique: 'Ya existe una categoría con ese nombre.' });
    }
  }

  async update(id: number, dto: CategoryDto) {
    const category = await this.findOne(id);
    try {
      return await this.repo.save({ ...category, ...dto });
    } catch (error) {
      rethrowDbError(error, { unique: 'Ya existe una categoría con ese nombre.' });
    }
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    try {
      await this.repo.remove(category);
    } catch (error) {
      rethrowDbError(error, {
        foreignKey: 'No se puede eliminar: la categoría tiene productos asociados.',
      });
    }
  }
}