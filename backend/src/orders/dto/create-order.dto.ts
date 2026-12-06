import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsInt, IsString, Matches, MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const removeSpaces = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/\s/g, '') : value;

// Solo ids y cantidades: el cliente NO envía precios ni totales
export class OrderItemDto {
  @IsInt({ message: 'El id del producto debe ser un número entero.' })
  @Min(1, { message: 'El id del producto no es válido.' })
  productId!: number;

  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @Min(1, { message: 'La cantidad mínima es 1.' })
  quantity!: number;
}

export class CreateOrderDto {
  @Transform(trim)
  @IsString({ message: 'El nombre debe ser texto.' })
  @MinLength(3, { message: 'Ingresa tu nombre completo (mínimo 3 caracteres).' })
  @MaxLength(100, { message: 'El nombre es demasiado largo.' })
  shippingName!: string;

  @Transform(trim)
  @IsString({ message: 'La dirección debe ser texto.' })
  @MinLength(5, { message: 'Ingresa una dirección válida (mínimo 5 caracteres).' })
  @MaxLength(200, { message: 'La dirección es demasiado larga.' })
  shippingAddress!: string;

  @Transform(trim)
  @IsString({ message: 'La ciudad debe ser texto.' })
  @MinLength(2, { message: 'Ingresa la ciudad.' })
  @MaxLength(80, { message: 'La ciudad es demasiado larga.' })
  shippingCity!: string;

  @Transform(removeSpaces)
  @IsString({ message: 'El celular debe ser texto.' })
  @Matches(/^3\d{9}$/, {
    message: 'Ingresa un celular colombiano de 10 dígitos que empiece por 3.',
  })
  shippingPhone!: string;

  @IsArray({ message: 'items debe ser una lista.' })
  @ArrayMinSize(1, { message: 'El pedido debe tener al menos un producto.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];
}