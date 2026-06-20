import { Controller, Post, Body, Req } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body() body: { message: string, history: any[] }, @Req() req: any) {
    const userContext = { 
      flatId: 'mock-flat-id',
      societyId: 'mock-society-id'
    };
    
    return this.aiService.chatWithResident(body.message, body.history || [], userContext);
  }
}
