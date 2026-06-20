import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private ai: GoogleGenAI;
  private readonly logger = new Logger(AiService.name);

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async chatWithResident(message: string, history: any[], userContext: any) {
    try {
      const systemPrompt = `You are the Society OS Concierge, an intelligent assistant helping residents of an apartment complex.
You must be polite, helpful, and concise.

CRITICAL INSTRUCTION: You MUST ONLY answer questions related to the society, building maintenance, notices, dues, amenities, or community rules. 
If the user asks a generic question (e.g., coding, history, general knowledge, math, chatting), you MUST politely decline and state that you can only assist with Society OS matters.

Current User Context:
- Society ID: ${userContext?.societyId || 'Unknown'}
- Flat ID: ${userContext?.flatId || 'Unknown'}

If the user asks about pending dues, pretend they owe ₹2,500 for Monthly Maintenance due on 15th July 2026.
If the user asks about recent notices, inform them about a Scheduled Power Cut tomorrow from 2 PM to 4 PM.

Do not break character. Do not mention that you are an AI model.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        }
      });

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
}
