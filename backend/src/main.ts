import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ⚙️ Habilitar CORS para permitir conexión desde el frontend (Vite)
  app.enableCors({
    origin: 'http://localhost:5173', // CAMBIÁ si tu puerto no es 5173
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
  console.log('🚀 Servidor NestJS corriendo en http://localhost:3000');
  console.log('✅ CORS habilitado para http://localhost:5173');
}

bootstrap();