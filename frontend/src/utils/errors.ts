export const errorText = (err: unknown, fallback = 'Ocurrió un error inesperado.') =>
  err instanceof Error ? err.message : fallback;