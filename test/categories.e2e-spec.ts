import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

describe('Módulo Categories (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtToken: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    // Habilitar la tubería de validaciones para capturar errores de los DTOs
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();

    prisma = app.get(PrismaService);

    // 1. Limpieza previa
    await prisma.user.deleteMany({
      where: { username: 'category_tester' },
    });

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 2. Crear usuario de prueba
    await prisma.user.create({
      data: {
        username: 'category_tester',
        email: 'category_tester@utim.edu.mx',
        password: hashedPassword,
        name: 'Category Tester',
      },
    });

    // 3. Login usando 'username' (en lugar de email)
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: 'category_tester',
        password: 'password123',
      });

    jwtToken = loginRes.body?.access_token;
  }, 30000);

  it('/categories (GET) - Flujo normal: Obtener la lista de categorías con estatus 200 OK', () => {
    return request(app.getHttpServer())
      .get('/categories')
      .expect(200);
  });

  it('/categories (POST) - Flujo normal: Crear una categoría válida con estatus 201 Created', () => {
    return request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({
        name: 'Laptops y Cómputo',
        description: 'Categoría de prueba E2E',
      })
      .expect(201);
  });

  it('/categories (POST) - Flujo anormal: Error 400 Bad Request al enviar un objeto vacío sin los campos obligatorios del DTO', () => {
    return request(app.getHttpServer())
      .post('/categories')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({})
      .expect(400);
  });

  it('/categories/999999 (GET) - Flujo anormal: Error 404 Not Found al buscar una categoría inexistente', () => {
    return request(app.getHttpServer())
      .get('/categories/999999')
      .expect(404);
  });

  afterAll(async () => {
    // Limpieza posterior
    await prisma.category.deleteMany({
      where: { name: 'Laptops y Cómputo' },
    });
    await prisma.user.deleteMany({
      where: { username: 'category_tester' },
    });
    await app.close();
  });
});