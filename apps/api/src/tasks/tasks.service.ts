import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { MoveTaskDto } from './dto/move-task.dto.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

const userSelect = { id: true, email: true, name: true } as const;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QueryTasksDto) {
    const where: Prisma.TaskWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }
    if (query.userId !== undefined) {
      where.userId = query.userId;
    }
    if (query.search) {
      where.title = { contains: query.search };
    }

    return this.prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: userSelect } },
    });
  }

  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { user: { select: userSelect } },
    });

    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    return task;
  }

  async create(dto: CreateTaskDto) {
    if (dto.userId !== undefined) {
      await this.assertUserExists(dto.userId);
    }

    const data: Prisma.TaskUncheckedCreateInput = {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      userId: dto.userId,
    };

    return this.prisma.task.create({
      data,
      include: { user: { select: userSelect } },
    });
  }

  async update(id: number, dto: UpdateTaskDto) {
    await this.findOne(id);

    if (dto.userId !== undefined && dto.userId !== null) {
      await this.assertUserExists(dto.userId);
    }

    const data: Prisma.TaskUncheckedUpdateInput = {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      userId: dto.userId,
    };

    return this.prisma.task.update({
      where: { id },
      data,
      include: { user: { select: userSelect } },
    });
  }

  async move(id: number, dto: MoveTaskDto) {
    await this.findOne(id);

    return this.prisma.task.update({
      where: { id },
      data: { status: dto.status },
      include: { user: { select: userSelect } },
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.prisma.task.delete({ where: { id } });
  }

  private async assertUserExists(userId: number): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new BadRequestException(`User ${userId} does not exist`);
    }
  }
}
