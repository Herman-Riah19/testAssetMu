import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: 'List users',
    description: 'Users that tasks can be assigned to (read-only).',
  })
  @ApiOkResponse({
    type: [UserResponseDto],
    description: 'Available users',
  })
  findAll() {
    return this.usersService.findAll();
  }
}
