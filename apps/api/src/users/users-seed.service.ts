import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { DEFAULT_USERS } from './default-users.js';

@Injectable()
export class UsersSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersSeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    for (const user of DEFAULT_USERS) {
      await this.prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: user,
      });
    }

    this.logger.log(`Ensured ${DEFAULT_USERS.length} default users exist`);
  }
}
