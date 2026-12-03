import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Tasks API (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let userId: number;
  const createdTaskIds: number[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    const user = await prisma.user.upsert({
      where: { email: 'e2e@example.com' },
      update: {},
      create: { email: 'e2e@example.com', name: 'E2E User' },
    });
    userId = user.id;
  });

  afterAll(async () => {
    await prisma.task.deleteMany({ where: { id: { in: createdTaskIds } } });
    await app.close();
  });

  it('GET /health returns the exact required payload', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok', ref: 'mangue-42' });
  });

  it('GET /users lists the seeded users', async () => {
    const res = await request(app.getHttpServer()).get('/users').expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((u: { id: number }) => u.id === userId)).toBe(true);
  });

  it('POST /tasks creates a task with defaults', async () => {
    const res = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'E2E task' })
      .expect(201);

    createdTaskIds.push(res.body.id);
    expect(res.body).toMatchObject({
      title: 'E2E task',
      status: 'TODO',
      priority: 'MEDIUM',
      userId: null,
    });
  });

  it('POST /tasks rejects an invalid body with 400', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .send({ description: 'missing title' })
      .expect(400);
  });

  it('POST /tasks rejects an unknown assignee with 400', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Orphan', userId: 999999 })
      .expect(400);
  });

  it('GET /tasks filters by status, assignee and title search', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Searchable task', userId, status: 'DONE', priority: 'HIGH' })
      .expect(201);
    createdTaskIds.push(created.body.id);

    const byStatus = await request(app.getHttpServer())
      .get('/tasks?status=DONE')
      .expect(200);
    expect(byStatus.body.some((t: { id: number }) => t.id === created.body.id)).toBe(
      true,
    );

    const byUser = await request(app.getHttpServer())
      .get(`/tasks?userId=${userId}`)
      .expect(200);
    expect(byUser.body.every((t: { userId: number }) => t.userId === userId)).toBe(
      true,
    );

    const bySearch = await request(app.getHttpServer())
      .get('/tasks?search=Searchable')
      .expect(200);
    expect(bySearch.body.some((t: { id: number }) => t.id === created.body.id)).toBe(
      true,
    );
  });

  it('PATCH /tasks/:id/status moves a task to another column', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Movable' })
      .expect(201);
    createdTaskIds.push(created.body.id);

    const moved = await request(app.getHttpServer())
      .patch(`/tasks/${created.body.id}/status`)
      .send({ status: 'IN_PROGRESS' })
      .expect(200);

    expect(moved.body.status).toBe('IN_PROGRESS');
  });

  it('PATCH /tasks/:id updates fields', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Updatable' })
      .expect(201);
    createdTaskIds.push(created.body.id);

    const updated = await request(app.getHttpServer())
      .patch(`/tasks/${created.body.id}`)
      .send({ title: 'Updated', priority: 'LOW' })
      .expect(200);

    expect(updated.body).toMatchObject({ title: 'Updated', priority: 'LOW' });
  });

  it('DELETE /tasks/:id returns 204 and removes the task', async () => {
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Deletable' })
      .expect(201);
    const id = created.body.id;

    await request(app.getHttpServer()).delete(`/tasks/${id}`).expect(204);
    await request(app.getHttpServer()).get(`/tasks/${id}`).expect(404);
  });

  it('GET /tasks/:id returns 404 for a missing task', () => {
    return request(app.getHttpServer()).get('/tasks/999999').expect(404);
  });
});
