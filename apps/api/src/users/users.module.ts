import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersSeedService } from './users-seed.service.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersSeedService],
})
export class UsersModule {}
