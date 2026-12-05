import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

// Traduce errores de PostgreSQL a respuestas HTTP 409
export function rethrowDbError(
  error: unknown,
  messages: { unique?: string; foreignKey?: string },
): never {
  if (error instanceof QueryFailedError) {
    const code = (error.driverError as { code?: string }).code;
    if (code === '23505') {
      throw new ConflictException(messages.unique ?? 'Ya existe un registro con esos datos.');
    }
    if (code === '23503') {
      throw new ConflictException(
        messages.foreignKey ?? 'Operación no permitida: hay datos relacionados.',
      );
    }
  }
  throw error;
}