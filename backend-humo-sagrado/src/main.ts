
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
  });

 app.useStaticAssets(
  '/home/u366343305/domains/dianaciganda.com.ar/public_html/uploads',
  { prefix: '/uploads/' },
);

  const expressApp = app.getHttpAdapter().getInstance();

  const frontendPath =
    '/home/u366343305/domains/dianaciganda.com.ar/public_html/index.html';

  expressApp.get(
    ['/humo-sagrado', '/humo-sagrado/admin'],
    (_req, res) => {
      res.sendFile(frontendPath);
    },
  );

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}

bootstrap();
