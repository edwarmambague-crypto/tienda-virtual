import { IsIn } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.entity';

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES, {
    message: 'El estado debe ser: pendiente, enviado, entregado o cancelado.',
  })
  status!: OrderStatus;
}