import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { TaskPriority, TaskStatus } from '../../generated/prisma/enums.js';

export class UpdateTaskDto {
  @ApiPropertyOptional({
    description: 'New title',
    maxLength: 200,
    example: 'Write the final report',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'title should not be empty' })
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({
    description: 'New description; send null to clear it',
    maxLength: 2000,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @ApiPropertyOptional({
    description: 'Move the task to another column',
    enum: TaskStatus,
    enumName: 'TaskStatus',
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({
    description: 'New priority',
    enum: TaskPriority,
    enumName: 'TaskPriority',
  })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({
    description: 'Assignee id; send null to unassign',
    example: 1,
    minimum: 1,
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  userId?: number | null;
}
