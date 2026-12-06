import { ConflictException } from '@nestjs/common';

interface PgLikeError {
  code?: string;
  driverError?: { code?: string };
}

// Traduce errores de PostgreSQL a respuestas HTTP 409
export function rethrowDbError(
  error: unknown,
  messages: { unique?: string; foreignKey?: string },
): never {
  const err = error as PgLikeError | null;
  const code = err?.driverError?.code ?? err?.code;

  // 23505: valor duplicado (UNIQUE)
  if (code === '23505') {
    throw new ConflictException(messages.unique ?? 'Ya existe un registro con esos datos.');
  }

  // 23001: borrado bloqueado por ON DELETE RESTRICT
  // 23503: violación de llave foránea (ON DELETE NO ACTION o inserción con referencia inexistente)
  if (code === '23001' || code === '23503') {
    throw new ConflictException(
      messages.foreignKey ?? 'Operación no permitida: hay datos relacionados.',
    );
  }

  throw error;
}