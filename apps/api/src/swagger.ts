import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Tasks API')
    .setDescription(
      'REST API for a three-column task board. Create, read, update and ' +
        'delete tasks, move them between columns, assign them to a user or ' +
        'leave them unassigned, filter by status/assignee and search by title.',
    )
    .setVersion('1.0')
    .addTag('health', 'Availability probe')
    .addTag('users', 'Read-only user directory')
    .addTag('tasks', 'Task management')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
}
