import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from '../../generated/prisma/enums.js';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class TaskResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Write the report' })
  title!: string;

  @ApiPropertyOptional({ nullable: true, example: 'Cover the Q4 numbers' })
  description?: string | null;

  @ApiProperty({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    example: TaskStatus.TODO,
  })
  status!: TaskStatus;

  @ApiProperty({
    enum: TaskPriority,
    enumName: 'TaskPriority',
    example: TaskPriority.MEDIUM,
  })
  priority!: TaskPriority;

  @ApiPropertyOptional({
    description: 'Assignee id, or null when unassigned',
    nullable: true,
    example: 1,
  })
  userId?: number | null;

  @ApiPropertyOptional({ type: () => UserResponseDto, nullable: true })
  user?: UserResponseDto | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: Date;
}
