import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { OrderItem } from './order-item.entity';

export const ORDER_STATUSES = ['pendiente', 'enviado', 'entregado', 'cancelado'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int' })
  userId!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ type: 'varchar', length: 20, default: 'pendiente' })
  status!: OrderStatus;

  @Column({ name: 'shipping_name', length: 100 })
  shippingName!: string;

  @Column({ name: 'shipping_address', length: 200 })
  shippingAddress!: string;

  @Column({ name: 'shipping_city', length: 80 })
  shippingCity!: string;

  @Column({ name: 'shipping_phone', length: 20 })
  shippingPhone!: string;

  @Column({ type: 'int' })
  total!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  // cascade: al guardar el pedido se insertan también sus ítems
  @OneToMany(() => OrderItem, (item) => item.order, { cascade: ['insert'] })
  items!: OrderItem[];
}