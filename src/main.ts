// src/main.ts - SIMPLIFIED
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Try both possible paths
  const possiblePaths = [
    // join(__dirname, '..', 'src', 'auth', 'templates'),
    join(__dirname, '..', 'src', 'mail', 'templates'),
    // join(__dirname, 'auth', 'templates'),
    join(__dirname, 'mail', 'templates')
  ];
  
  for (const path of possiblePaths) {
    try {
      app.setBaseViewsDir(path);
      console.log(`✅ Using views directory: ${path}`);
      break;
    } catch (error) {
      console.log(`❌ Path not found: ${path}`);
    }
  }
  
  app.setViewEngine('hbs');
  
  await app.listen(3000);
  console.log('Application is running on: http://localhost:3000');
}
bootstrap();