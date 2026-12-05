import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateProductDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre no puede estar vacío.' })
  @MaxLength(150, { message: 'El nombre no puede superar 150 caracteres.' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto.' })
  description?: string;

  @IsOptional()
  @IsInt({ message: 'El precio debe ser un número entero.' })
  @Min(0, { message: 'El precio no puede ser negativo.' })
  price?: number;

  @IsOptional()
  @IsInt({ message: 'El stock debe ser un número entero.' })
  @Min(0, { message: 'El stock no puede ser negativo.' })
  stock?: number;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser texto.' })
  @MaxLength(300, { message: 'La URL de la imagen es demasiado larga.' })
  imageUrl?: string;

  @IsOptional()
  @IsInt({ message: 'La categoría debe ser un número entero.' })
  @Min(1, { message: 'La categoría no es válida.' })
  categoryId?: number;
}