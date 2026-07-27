import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enforce DTO validation globally (required for class-validator decorators)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,         // Strip unknown properties from request body
      forbidNonWhitelisted: true, // Throw error if unknown properties are sent
      transform: true,         // Auto-transform payloads to DTO class instances
    }),
  );

  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
