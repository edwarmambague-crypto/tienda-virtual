import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Permite que el Frontend (Vite) llame a la API
  app.enableCors({ origin: 'http://localhost:5173' });

  // Valida automáticamente todos los DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // descarta campos que no están en el DTO
      forbidNonWhitelisted: true, // y responde 400 si llegan
      transform: true, // convierte tipos (ej. query strings a número)
    }),
  );

  // Formato único para todos los errores
  app.useGlobalFilters(new AllExceptionsFilter());

  // Documentación OpenAPI en /api
  const config = new DocumentBuilder()
    .setTitle('Mi Tienda API')
    .setDescription('API REST de la tienda virtual: catálogo, autenticación y pedidos.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();