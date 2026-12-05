import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowDbError } from '../common/db-errors';
import { Category } from '../categories/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { FindProductsQueryDto } from './dto/find-products-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
  ) {}

  findAll(query: FindProductsQueryDto) {
    const qb = this.repo.createQueryBuilder('p');
    if (query.search) {
      qb.andWhere('p.name ILIKE :search', { search: `%${query.search}%` });
    }
    if (query.categoryId !== undefined) {
      qb.andWhere('p.categoryId = :categoryId', { categoryId: query.categoryId });
    }
    if (query.minPrice !== undefined) {
      qb.andWhere('p.price >= :minPrice', { minPrice: query.minPrice });
    }
    if (query.maxPrice !== undefined) {
      qb.andWhere('p.price <= :maxPrice', { maxPrice: query.maxPrice });
    }
    return qb.orderBy('p.id', 'ASC').getMany();
  }

  async findOne(id: number) {
    const product = await this.repo.findOneBy({ id });
    if (!product) throw new NotFoundException('El producto no existe.');
    return product;
  }

  async create(dto: CreateProductDto) {
    await this.ensureCategoryExists(dto.categoryId);
    const product = this.repo.create({ ...dto, imageUrl: dto.imageUrl ?? null });
    return this.repo.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    if (dto.categoryId !== undefined) await this.ensureCategoryExists(dto.categoryId);
    return this.repo.save({ ...product, ...dto });
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    try {
      await this.repo.remove(product);
    } catch (error) {
      rethrowDbError(error, {
        foreignKey: 'No se puede eliminar: el producto tiene pedidos asociados.',
      });
    }
  }

  private async ensureCategoryExists(categoryId: number) {
    if (!(await this.categoryRepo.existsBy({ id: categoryId }))) {
      throw new BadRequestException('La categoría indicada no existe.');
    }
  }
}