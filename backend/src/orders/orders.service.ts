import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import type { AuthUser } from '../auth/auth.types';
import { Product } from '../products/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, type OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';

// Transiciones válidas: un pedido no puede "saltar" a cualquier estado
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pendiente: ['enviado', 'cancelado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

const RELATIONS = { items: true, user: true };

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly repo: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  async create(userId: number, dto: CreateOrderDto) {
    // Si el mismo producto llega en dos líneas, se suman sus cantidades
    const quantities = new Map<number, number>();
    for (const item of dto.items) {
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    }
    const ids = [...quantities.keys()];

    const orderId = await this.dataSource.transaction(async (manager) => {
      // Bloquea las filas de los productos hasta terminar la transacción.
      // Se piden ordenadas por id para que dos pedidos simultáneos no se bloqueen entre sí.
      const products = await manager.find(Product, {
        where: { id: In(ids) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      if (products.length !== ids.length) {
        throw new BadRequestException('Uno o más productos no existen.');
      }

      let total = 0;
      const items: OrderItem[] = [];
      for (const product of products) {
        const quantity = quantities.get(product.id) as number;
        if (quantity > product.stock) {
          throw new ConflictException(
            `Stock insuficiente para "${product.name}" (disponible: ${product.stock}).`,
          );
        }
        product.stock -= quantity;
        total += quantity * product.price; // precio tomado de la BASE DE DATOS
        items.push(
          manager.create(OrderItem, {
            productId: product.id,
            productName: product.name,
            quantity,
            unitPrice: product.price, // precio vigente guardado en el ítem
          }),
        );
      }

      await manager.save(products); // descuenta el stock
      const order = await manager.save(
        manager.create(Order, {
          userId,
          status: 'pendiente',
          shippingName: dto.shippingName,
          shippingAddress: dto.shippingAddress,
          shippingCity: dto.shippingCity,
          shippingPhone: dto.shippingPhone,
          total,
          items,
        }),
      );
      return order.id;
    });

    return this.toResponse(await this.findOneOrFail(orderId));
  }

  async findMine(userId: number) {
    const orders = await this.repo.find({
      where: { userId },
      relations: RELATIONS,
      order: { createdAt: 'DESC', id: 'DESC', items: { id: 'ASC' } },
    });
    return orders.map((o) => this.toResponse(o));
  }

  async findAll(status?: OrderStatus) {
    const orders = await this.repo.find({
      where: status ? { status } : {},
      relations: RELATIONS,
      order: { createdAt: 'DESC', id: 'DESC', items: { id: 'ASC' } },
    });
    return orders.map((o) => this.toResponse(o));
  }

  async findOne(id: number, user: AuthUser) {
    const order = await this.findOneOrFail(id);
    if (user.role !== 'admin' && order.userId !== user.id) {
      throw new ForbiddenException('No puedes ver los pedidos de otro usuario.');
    }
    return this.toResponse(order);
  }

  async updateStatus(id: number, status: OrderStatus) {
    await this.dataSource.transaction(async (manager) => {
      // Bloquea el pedido para que dos cambios simultáneos no se pisen
      const order = await manager.findOne(Order, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) throw new NotFoundException('El pedido no existe.');

      if (!TRANSITIONS[order.status].includes(status)) {
        throw new ConflictException(`No se puede pasar de "${order.status}" a "${status}".`);
      }

      // Si se cancela, el stock vuelve al inventario
      if (status === 'cancelado') {
        const items = await manager.find(OrderItem, {
          where: { order: { id } },
          order: { productId: 'ASC' },
        });
        for (const item of items) {
          await manager.increment(Product, { id: item.productId }, 'stock', item.quantity);
        }
      }

      order.status = status;
      await manager.save(order);
    });

    return this.toResponse(await this.findOneOrFail(id));
  }

  private async findOneOrFail(id: number) {
    const order = await this.repo.findOne({
      where: { id },
      relations: RELATIONS,
      order: { items: { id: 'ASC' } },
    });
    if (!order) throw new NotFoundException('El pedido no existe.');
    return order;
  }

  // La respuesta tiene la misma forma que el tipo Order del Frontend (más customerName)
  private toResponse(order: Order) {
    return {
      id: order.id,
      userId: order.userId,
      customerName: order.user?.name ?? null,
      createdAt: order.createdAt,
      status: order.status,
      shippingName: order.shippingName,
      shippingAddress: order.shippingAddress,
      shippingCity: order.shippingCity,
      shippingPhone: order.shippingPhone,
      total: order.total,
      items: order.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    };
  }
}