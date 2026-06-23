import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AiService {
  private ai: OpenAI;
  private readonly logger = new Logger(AiService.name);
  private readonly MODEL = 'google/gemini-2.5-flash'; // Free model on OpenRouter

  constructor(private prisma: PrismaService) {
    this.ai = new OpenAI({ 
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        'HTTP-Referer': 'https://habita.local',
        'X-Title': 'Habita Society OS',
      }
    });
  }

  private mapHistoryToOpenAI(history: any[]): any[] {
    return history.map(h => {
      let content = '';
      if (h.parts && h.parts.length > 0) {
        content = h.parts[0].text || JSON.stringify(h.parts[0]);
      } else if (h.content) {
        content = h.content;
      }
      return {
        role: h.role === 'model' ? 'assistant' : (h.role || 'user'),
        content
      };
    });
  }

  async chatWithResident(message: string, history: any[], userContext: any) {
    try {
      const societyId = userContext?.societyId;
      const userId = userContext?.userId;
      
      let flatId = userContext?.flatId;
      
      if (!flatId && userId) {
        const flatRes = await this.prisma.flatResident.findFirst({ where: { userId } });
        if (flatRes) flatId = flatRes.flatId;
      }
      
      let contextStr = '';
      if (societyId && flatId) {
        const notices = await this.prisma.notice.findMany({
          where: { societyId },
          orderBy: { createdAt: 'desc' },
          take: 3,
        });

        const complaints = await this.prisma.complaint.findMany({
          where: { societyId, flatId, status: { notIn: ['closed', 'resolved'] } },
          orderBy: { createdAt: 'desc' },
          take: 3,
        });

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

CRITICAL INSTRUCTIONS:
CRITICAL INSTRUCTIONS:
1. You MUST ONLY answer questions related to the society, building maintenance, notices, dues, amenities, community rules, or the Habita app itself. 
2. If the user asks a generic question completely unrelated to the society (e.g., coding, history, general knowledge), politely decline.
3. APP KNOWLEDGE (TRUTH): Always answer questions about the app's features factually based on this list:
   - Visitor Passes: The app generates a 6-digit Entry Code. The resident shares this code with the visitor. The visitor tells the code to the security guard. (DO NOT invent features like SMS or QR codes).
   - Complaints: Residents can file complaints (plumbing, electrical, etc.) which are routed to the society admin.
   - Amenities: Residents can book society amenities like the pool or gym through the app.
4. SOCIETY RULES (MOCKUP): If the user asks a valid society question (like gate timings, visitor policies) but the answer is not explicitly in your context, DO NOT refuse. Confidently invent a reasonable dummy answer (e.g., "The last entry time is 11:00 PM") to simulate a fully integrated Society rulebook.

Current User Context:
- Society ID: ${societyId || 'Unknown'}
- Flat ID: ${flatId || 'Unknown'}

${contextStr}

Do not break character. Do not mention that you are an AI model.`;

      const tools = [
        {
          type: "function",
          function: {
            name: "fileComplaint",
            description: "Files a new maintenance or security complaint for the resident. Call this when the user explicitly asks to file a complaint or reports an issue that needs fixing.",
            parameters: {
              type: "object",
              properties: {
                category: { type: "string", enum: ["plumbing", "electrical", "lift", "housekeeping", "security", "other"] },
                urgency: { type: "string", enum: ["low", "medium", "high", "critical"] },
                description: { type: "string", description: "Detailed description of the issue" }
              },
              required: ["category", "urgency", "description"]
            }
          }
        },
        {
          type: "function",
          function: {
            name: "createVisitorPass",
            description: "Creates a new visitor pass for the resident's guest. Call this when the user wants to invite someone, book a pass, or expects a delivery.",
            parameters: {
              type: "object",
              properties: {
                visitorName: { type: "string", description: "Name of the visitor or delivery service" },
                purpose: { type: "string", enum: ["guest", "delivery", "service", "other"] },
                durationHours: { type: "number", description: "How many hours the pass should be valid for (default 2)" }
              },
              required: ["visitorName", "purpose"]
            }
          }
        }
      ];

      const formattedHistory = this.mapHistoryToOpenAI(history);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...formattedHistory,
        { role: 'user', content: message }
      ];

      let response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: messages as any,
        temperature: 0.7,
        max_tokens: 1500,
        tools: tools as any,
        tool_choice: "auto"
      });

      const responseMessage = response.choices[0].message;

      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        const toolCall = responseMessage.tool_calls[0] as any;
        const args = JSON.parse(toolCall.function.arguments);

        if (!societyId || !flatId) {
          return { success: true, data: { text: "I cannot perform this action because you are not associated with a flat yet." } };
        }

        messages.push(responseMessage as any);

        if (toolCall.function.name === 'fileComplaint') {
          const ticketNumber = `SOC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
          const newComplaint = await this.prisma.complaint.create({
            data: {
              societyId, flatId, raisedBy: userId, ticketNumber,
              description: args.description, category: args.category, urgency: args.urgency, status: 'submitted'
            }
          });
          messages.push({ role: 'tool', content: JSON.stringify({ success: true, ticketNumber: newComplaint.ticketNumber }), tool_call_id: toolCall.id } as any);
        } else if (toolCall.function.name === 'createVisitorPass') {
          const validFrom = new Date();
          const duration = args.durationHours || 2;
          const validUntil = new Date(Date.now() + duration * 3600000);
          const entryCode = Math.floor(100000 + Math.random() * 900000).toString();

          const pass = await this.prisma.visitorPass.create({
            data: {
              societyId, flatId, approvedBy: userId,
              visitorName: args.visitorName, purpose: args.purpose,
              entryCode, validFrom, validUntil
            }
          });
          messages.push({ role: 'tool', content: JSON.stringify({ success: true, entryCode, validUntil }), tool_call_id: toolCall.id } as any);
        }

        response = await this.ai.chat.completions.create({
          model: this.MODEL,
          messages: messages as any,
          temperature: 0.7,
          max_tokens: 1500,
          tools: tools as any
        });
      }

      return {
        success: true,
        data: {
          text: response.choices[0]?.message?.content || "I couldn't process that request right now.",
        }
      };
    } catch (error: any) {
      this.logger.error('Error calling OpenRouter API', error.stack);
      return {
        success: false,
        error: 'Failed to communicate with AI Assistant. Please check if OPENROUTER_API_KEY is configured correctly.',
      };
    }
  }

  async autoCategorizeComplaint(description: string) {
    try {
      const response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: [
          { role: 'system', content: `Categorize the following complaint into one of these categories: plumbing, electrical, lift, housekeeping, security, other.
Also determine urgency: low, medium, high.

Return ONLY a raw JSON object, no markdown wrappers, no backticks.
Format: {"category": "string", "urgency": "string"}` },
          { role: 'user', content: `Complaint: "${description}"` }
        ],
        temperature: 0.1,
        max_tokens: 500,
        response_format: { type: "json_object" }
      });

      const content = response.choices[0]?.message?.content || '{}';
      try {
        const result = JSON.parse(content.trim());
        return result;
      } catch (parseError) {
        this.logger.warn(`Failed to parse categorization JSON: ${content}`);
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

      const response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1000,
      });

      return { success: true, data: response.choices[0]?.message?.content };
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

      const response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 800,
      });

      return { success: true, data: response.choices[0]?.message?.content };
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

      const response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      return { success: true, data: response.choices[0]?.message?.content };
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

      const response = await this.ai.chat.completions.create({
        model: this.MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
        max_tokens: 1000,
      });

      return { success: true, data: response.choices[0]?.message?.content };
    } catch (error: any) {
      this.logger.error('Error summarizing complaints', error.stack);
      return { success: false, error: 'Failed to summarize complaints' };
    }
  }
}
