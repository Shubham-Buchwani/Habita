import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AiService {
  private ai: GoogleGenAI;
  private readonly logger = new Logger(AiService.name);

  constructor(private prisma: PrismaService) {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async chatWithResident(message: string, history: any[], userContext: any) {
    try {
      const societyId = userContext?.societyId;
      const userId = userContext?.userId;
      
      let flatId = userContext?.flatId;
      
      // Resolve flatId if not provided but userId is present
      if (!flatId && userId) {
        const flatRes = await this.prisma.flatResident.findFirst({ where: { userId } });
        if (flatRes) flatId = flatRes.flatId;
      }
      
      let contextStr = '';
      if (societyId && flatId) {
        // Fetch recent notices
        const notices = await this.prisma.notice.findMany({
          where: { societyId },
          orderBy: { createdAt: 'desc' },
          take: 3,
        });

        // Fetch user's active complaints
        const complaints = await this.prisma.complaint.findMany({
          where: { societyId, flatId, status: { notIn: ['closed', 'resolved'] } },
          orderBy: { createdAt: 'desc' },
          take: 3,
        });

        // Fetch user's pending invoices
        const invoices = await this.prisma.invoice.findMany({
          where: { societyId, flatId, status: { notIn: ['paid', 'waived'] } },
        });

        const totalDues = invoices.reduce((sum, inv) => sum + Number(inv.totalDue), 0);

        contextStr = `
Recent Society Notices:
${notices.length > 0 ? notices.map(n => `- ${n.title}: ${n.content}`).join('\n') : 'No recent notices.'}

Resident's Active Complaints:
${complaints.length > 0 ? complaints.map(c => `- Ticket ${c.ticketNumber} (${c.category}): ${c.description} - Status: ${c.status}`).join('\n') : 'No active complaints.'}

Resident's Pending Dues: ₹${totalDues}
`;
      }

      const systemPrompt = `You are the Habita AI Assistant, an intelligent concierge helping residents of an apartment complex.
You must be polite, helpful, and concise.

CRITICAL INSTRUCTION: You MUST ONLY answer questions related to the society, building maintenance, notices, dues, amenities, or community rules. 
If the user asks a generic question (e.g., coding, history, general knowledge, math, chatting), you MUST politely decline and state that you can only assist with Habita matters.

Current User Context:
- Society ID: ${societyId || 'Unknown'}
- Flat ID: ${flatId || 'Unknown'}

${contextStr}

Do not break character. Do not mention that you are an AI model.`;

      const tools = [{
        functionDeclarations: [{
          name: "fileComplaint",
          description: "Files a new maintenance or security complaint for the resident. Call this when the user explicitly asks to file a complaint or reports an issue that needs fixing.",
          parameters: {
            type: "OBJECT",
            properties: {
              category: { type: "STRING", enum: ["plumbing", "electrical", "lift", "housekeeping", "security", "other"] },
              urgency: { type: "STRING", enum: ["low", "medium", "high", "critical"] },
              description: { type: "STRING", description: "Detailed description of the issue" }
            },
            required: ["category", "urgency", "description"]
          }
        }]
      }];

      const chatHistory = [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ];

      let response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: chatHistory,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
          tools: tools as any
        }
      });

      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];
        if (call.name === 'fileComplaint') {
          const args = call.args as any;
          
          if (!societyId || !flatId) {
            return { success: true, data: { text: "I cannot file a complaint because you are not associated with a flat yet." } };
          }

          const ticketNumber = `SOC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

          // Execute tool
          const newComplaint = await this.prisma.complaint.create({
            data: {
              societyId,
              flatId,
              raisedBy: userId,
              ticketNumber,
              description: args.description,
              category: args.category,
              urgency: args.urgency,
              status: 'submitted'
            }
          });

          // Call Gemini back with the result
          chatHistory.push({ role: 'model', parts: [{ functionCall: call }] });
          chatHistory.push({ 
            role: 'user', 
            parts: [{ 
              functionResponse: { 
                name: 'fileComplaint', 
                response: { success: true, ticketNumber: newComplaint.ticketNumber } 
              } 
            }] 
          });

          response = await this.ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: chatHistory,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
              tools: tools as any
            }
          });
        }
      }

      return {
        success: true,
        data: {
          text: response.text,
        }
      };
    } catch (error: any) {
      this.logger.error('Error calling Gemini API', error.stack);
      return {
        success: false,
        error: 'Failed to communicate with AI Assistant. Please check if GEMINI_API_KEY is configured correctly.',
      };
    }
  }

  async autoCategorizeComplaint(description: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Categorize the following complaint into one of these categories: plumbing, electrical, lift, housekeeping, security, other.
Also determine urgency: low, medium, high.

Return ONLY a raw JSON object, no markdown wrappers, no backticks.
Format: {"category": "string", "urgency": "string"}

Complaint: "${description}"`,
      });

      try {
        const result = JSON.parse(response.text?.trim() || '{}');
        return result;
      } catch (parseError) {
        this.logger.warn(`Failed to parse categorization JSON: ${response.text}`);
        return { category: 'other', urgency: 'low' };
      }
    } catch (error: any) {
      this.logger.error('Error during auto-categorization', error.stack);
      return { category: 'other', urgency: 'low' };
    }
  }
  async explainComplaintStatus(complaintId: string, societyId: string, flatId: string) {
    try {
      const complaint = await this.prisma.complaint.findUnique({
        where: { id: complaintId, societyId, flatId },
        include: {
          updates: {
            orderBy: { createdAt: 'asc' },
            include: { updater: { select: { name: true } } },
          },
          assignedVendor: { select: { name: true } }
        }
      });

      if (!complaint) return { success: false, error: 'Complaint not found' };

      const historyContext = complaint.updates.map(u => 
        `[${u.createdAt.toISOString()}] Status changed from ${u.oldStatus || 'none'} to ${u.newStatus}. Note: ${u.note || 'none'}. Updated by: ${u.updater?.name || 'System'}`
      ).join('\n');

      const prompt = `You are a helpful, empathetic community manager assistant.
The resident is asking why their complaint is taking time or what the current status is.
Analyze this complaint's history and explain it simply and professionally.
DO NOT sound like a robot listing logs. Tell them a short story (2-3 sentences) of what's happening.

Complaint Ticket: ${complaint.ticketNumber}
Category: ${complaint.category}
Assigned To: ${complaint.assignedVendor?.name || 'Unassigned'}
Current Status: ${complaint.status}

Audit History:
${historyContext}
`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.7 }
      });

      return { success: true, data: response.text };
    } catch (error: any) {
      this.logger.error('Error explaining complaint status', error.stack);
      return { success: false, error: 'Failed to generate explanation' };
    }
  }
  async generateDashboardGreeting(societyId: string, flatId: string, userName: string) {
    try {
      const pendingInvoices = await this.prisma.invoice.findMany({
        where: { societyId, flatId, status: { notIn: ['paid', 'waived'] } },
      });
      const totalDues = pendingInvoices.reduce((sum, inv) => sum + Number(inv.totalDue), 0);

      const activeComplaints = await this.prisma.complaint.count({
        where: { societyId, flatId, status: { notIn: ['closed', 'resolved'] } },
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 2);

      const upcomingEvents = await this.prisma.event.count({
        where: { societyId, startTime: { gte: today, lt: tomorrow } },
      });

      const prompt = `You are the Society OS assistant greeting a resident.
Resident Name: ${userName}
Pending Dues: ₹${totalDues}
Active Complaints: ${activeComplaints}
Upcoming Events (next 48h): ${upcomingEvents}

Write a natural, concise, empathetic greeting (max 3 short sentences).
Example: "Good morning Shubham. You have ₹3000 maintenance due and 2 events coming up this week. Your recent plumbing complaint is currently assigned to a vendor."
DO NOT mention zero active complaints unless it makes sense. Do not sound robotic.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.8 }
      });

      return { success: true, data: response.text };
    } catch (error: any) {
      this.logger.error('Error generating greeting', error.stack);
      return { success: false, error: 'Failed to generate greeting' };
    }
  }
  async draftNotice(prompt: string) {
    try {
      const systemPrompt = `You are a professional Community Manager for a residential society.
The committee member has given you a rough note about an announcement.
Write a formal, polite, and clear notice.
It MUST be bilingual: First paragraph in English, second paragraph in Hindi.
Return plain text, no markdown.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { systemInstruction: systemPrompt, temperature: 0.7 }
      });

      return { success: true, data: response.text };
    } catch (error: any) {
      this.logger.error('Error drafting notice', error.stack);
      return { success: false, error: 'Failed to draft notice' };
    }
  }

  async summarizeComplaints(societyId: string) {
    try {
      const complaints = await this.prisma.complaint.findMany({
        where: { societyId, status: { notIn: ['closed', 'resolved'] } },
        select: { category: true, description: true, urgency: true, createdAt: true },
      });

      if (complaints.length === 0) return { success: true, data: 'No active complaints to summarize.' };

      const complaintsText = complaints.map(c => `[${c.category}] (${c.urgency}): ${c.description}`).join('\n');

      const prompt = `You are an AI analyst for a residential society committee.
Analyze these currently active complaints and summarize the top 3 themes or bottlenecks.
Keep it extremely concise, bullet points only.

Active Complaints:
${complaintsText}
`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.5 }
      });

      return { success: true, data: response.text };
    } catch (error: any) {
      this.logger.error('Error summarizing complaints', error.stack);
      return { success: false, error: 'Failed to summarize complaints' };
    }
  }
}
