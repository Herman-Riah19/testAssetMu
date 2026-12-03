import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'alice@example.com' })
  email!: string;

  @ApiPropertyOptional({ nullable: true, example: 'Alice' })
  name?: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;
}
