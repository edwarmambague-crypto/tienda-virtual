import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger,
} from '@nestjs/common';

interface HttpResponseLike {
  status(code: number): { json(body: unknown): void };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<HttpResponseLike>();
    const req = ctx.getRequest<{ method: string; url: string }>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor.';
    let details: string[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else {
        const raw = (body as { message?: string | string[] }).message;
        if (Array.isArray(raw)) {
          message = raw[0] ?? message; // el primer error, para mostrarlo directo
          details = raw; // todos los errores de validación
        } else if (raw) {
          message = raw;
        }
      }
    } else {
      // Error inesperado: se registra en el servidor, pero NO se envía al cliente
      this.logger.error(
        `${req.method} ${req.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    res.status(status).json({
      statusCode: status,
      message,
      ...(details && details.length > 1 ? { details } : {}),
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}