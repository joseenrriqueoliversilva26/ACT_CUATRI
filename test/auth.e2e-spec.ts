import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

describe('Auth System (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtToken: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);

    // Limpiar previo
    await prisma.user.deleteMany({
      where: { email: 'admin@utim.edu.mx' },
    });

    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Agregado 'username' obligatorio
    await prisma.user.create({
      data: {
        username: 'admin_test',
        email: 'admin@utim.edu.mx',
        password: hashedPassword,
        name: 'Admin Test',
      },
    });
  }, 30000);

  it('/auth/login (POST) - Exitoso 201 Created', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@utim.edu.mx', password: 'password123' })
      .expect(201);

    expect(response.body).toHaveProperty('access_token');
    jwtToken = response.body.access_token;
  });

  it('/auth/profile (GET) - Denegado 401 Unauthorized', () => {
    return request(app.getHttpServer())
      .get('/auth/profile')
      .expect(401);
  });

  it('/auth/profile (GET) - Autorizado 200 OK', () => {
    return request(app.getHttpServer())
      .get('/auth/profile')
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: 'admin@utim.edu.mx' },
    });
    await app.close();
  });
});