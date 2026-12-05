import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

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

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();