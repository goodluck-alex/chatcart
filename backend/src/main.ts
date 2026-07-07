import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({
    origin: [process.env.FRONTEND_URL || 'http://localhost:3000', 'https://chatcart.com', 'https://www.chatcart.com'],
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('ChatCart API')
    .setDescription('AI-powered classified ads – connect buyers & sellers directly. Never hold funds.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`🚀 ChatCart API running http://localhost:${port}/api`);
  console.log(`📚 Docs http://localhost:${port}/api/docs`);
}
bootstrap();
