import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const port = Number(process.env.PORT) || 3005;
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS
  app.enableCors();

  // Validacion global
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }));

  // Configuracion de Swagger
  const config = new DocumentBuilder()
    .setTitle('Gestion Deportiva API')
    .setDescription('API para gestionar competencias deportivas universitarias')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Ingrese el token JWT',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(port);
  console.log(`Aplicacion corriendo en: http://localhost:${port}`);
  console.log(`Swagger disponible en: http://localhost:${port}/api`);
}
bootstrap();
