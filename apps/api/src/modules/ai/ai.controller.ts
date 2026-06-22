import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthTokenPayload } from '@societyos/shared-types';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body() body: { message: string, history: any[] }, @Req() req: any) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) {
      return { answer: "You need to be part of a society to chat with Society AI." };
    }

    // We can just rely on the AI Service to resolve flatId or do it here.
    // However, since we injected AiService, we shouldn't inject Prisma here directly if we don't have it.
    // Let's modify aiService.chatWithResident to accept userId and societyId, and let it resolve flatId.
    const userContext = { 
      userId: user.userId,
      societyId: user.societyId
    };
    
    return this.aiService.chatWithResident(body.message, body.history || [], userContext);
  }

  @Post('explain-complaint/:id')
  async explainComplaint(@Req() req: any, @Body() body: any) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) throw new Error('No society associated with user.');
    return this.aiService.explainComplaintStatus(req.params.id, user.societyId, user.userId);
  }

  @Post('dashboard-greeting')
  async getGreeting(@Req() req: any, @Body() body: any) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) {
      return { greeting: `Welcome back, ${body.userName || 'Resident'}! Join a society to get started.` };
    }
    const userName = body.userName || 'Resident';
    return this.aiService.generateDashboardGreeting(user.societyId, user.userId, userName);
  }

  @Post('copilot/complaint')
  async copilotComplaint(@Body() body: { description: string }) {
    const aiResult = await this.aiService.autoCategorizeComplaint(body.description);
    
    let eta = '48 hours';
    if (aiResult.urgency === 'critical') eta = '4 hours';
    if (aiResult.urgency === 'high') eta = '24 hours';
    if (aiResult.urgency === 'low') eta = '7 days';

    return {
      category: aiResult.category,
      urgency: aiResult.urgency,
      eta,
      assignedDepartment: aiResult.category === 'plumbing' ? 'Plumbers' : 
                         aiResult.category === 'electrical' ? 'Electricians' :
                         aiResult.category === 'lift' ? 'Elevator Maintenance' :
                         aiResult.category === 'housekeeping' ? 'Cleaning Staff' :
                         aiResult.category === 'security' ? 'Security Desk' : 'Facility Admin'
    };
  }

  @Post('committee/draft-notice')
  async draftNotice(@Body() body: { prompt: string }) {
    return this.aiService.draftNotice(body.prompt);
  }

  @Post('committee/summarize-complaints')
  async summarizeComplaints(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { summary: 'No society selected.' };
    return this.aiService.summarizeComplaints(user.societyId);
  }
}
