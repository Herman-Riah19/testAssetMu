import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Health probe' })
  @ApiOkResponse({
    description: 'Service is up',
    schema: {
      type: 'object',
      required: ['status', 'ref'],
      properties: {
        status: { type: 'string', example: 'ok' },
        ref: { type: 'string', example: 'mangue-42' },
      },
    },
  })
  check(): { status: string; ref: string } {
    return { status: 'ok', ref: 'mangue-42' };
  }
}
