import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { TasksService } from './tasks.service.js';

function createPrismaMock() {
  return {
    task: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  };
}

describe('TasksService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: TasksService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new TasksService(prisma as unknown as PrismaService);
  });

  it('builds the where clause from status, assignee and title search', async () => {
    prisma.task.findMany.mockResolvedValue([]);

    await service.findAll({ status: TaskStatus.TODO, userId: 2, search: 'report' });

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: TaskStatus.TODO,
          userId: 2,
          title: { contains: 'report' },
        },
      }),
    );
  });

  it('rejects creation when the assignee does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.create({ title: 'Task', userId: 999 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.task.create).not.toHaveBeenCalled();
  });

  it('creates a task assigned to an existing user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    prisma.task.create.mockResolvedValue({ id: 10, title: 'Task' });

    const result = await service.create({ title: 'Task', userId: 1 });

    expect(prisma.task.create).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ id: 10, title: 'Task' });
  });

  it('throws 404 when reading a missing task', async () => {
    prisma.task.findUnique.mockResolvedValue(null);

    await expect(service.findOne(42)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('moves a task to another column', async () => {
    prisma.task.findUnique.mockResolvedValue({ id: 3 });
    prisma.task.update.mockResolvedValue({ id: 3, status: TaskStatus.DONE });

    const result = await service.move(3, { status: TaskStatus.DONE });

    expect(prisma.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 3 },
        data: { status: TaskStatus.DONE },
      }),
    );
    expect(result).toEqual({ id: 3, status: TaskStatus.DONE });
  });
});
