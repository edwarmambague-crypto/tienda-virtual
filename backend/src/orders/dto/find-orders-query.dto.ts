import { IsIn, IsOptional } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '../order.entity';

export class FindOrdersQueryDto {
  @IsOptional()
  @IsIn(ORDER_STATUSES, { message: 'El estado del filtro no es válido.' })
  status?: OrderStatus;
}