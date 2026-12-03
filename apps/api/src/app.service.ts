import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  getApiHello(): { message: string } {
    return { message: 'Hello from the API!' };
  }
}
