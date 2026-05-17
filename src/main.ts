import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    transform: true, // Transforma los datos de entrada a los tipos definidos en los DTOs
    whitelist: true, // Elimina propiedades que no están definidas en los DTOs
    forbidNonWhitelisted: true, // Lanza un error si se reciben propiedades no definidas en los DTOs
  }));

  app.enableCors();


  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
