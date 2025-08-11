import { GoogleGenerativeAI } from '@google/generative-ai';

interface MeetingDetails {
  attendees: string[];
  timeframe: string;
  duration?: number;
  title?: string;
  description?: string;
}

interface TimeRange {
  timeMin: string;
  timeMax: string;
}

class AIService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }
  }

  async extractMeetingDetails(userInput: string): Promise<MeetingDetails | null> {
    if (!this.model) return null;

    try {
      const prompt = `
        Extract meeting details from this request: "${userInput}"
        
        Return a JSON object with these fields:
        - attendees: array of email addresses or names
        - timeframe: description of when (e.g., "next week", "tomorrow at 2pm")
        - duration: meeting length in minutes (default to 30 if not specified)
        - title: meeting title (default to "Follow-up Meeting" if not specified)
        - description: optional meeting description
        
        If you can't extract the information, return null for that field.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse Gemini response as JSON', e);
        return null;
      }
    } catch (error) {
      console.error('Error extracting meeting details:', error);
      return null;
    }
  }

  async convertTimeframeToRange(timeframe: string): Promise<TimeRange | null> {
    if (!this.model) return null;

    try {
      const prompt = `
        Convert this timeframe description: "${timeframe}" to:
        1. A specific ISO date-time string for start (timeMin)
        2. A specific ISO date-time string for end (timeMax) that's 7 days after start if timeframe is vague
        Return as JSON with timeMin and timeMax fields only.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse Gemini response as JSON', e);
        return null;
      }
    } catch (error) {
      console.error('Error converting timeframe to range:', error);
      return null;
    }
  }

  async extractMeetingDetailsFromConversation(conversation: string): Promise<Partial<MeetingDetails> | null> {
    if (!this.model) return null;

    try {
      const prompt = `
        Based on this conversation:\n${conversation}\n\n
        Extract the following meeting details:
        1. List of attendee email addresses
        2. Meeting title
        3. Meeting description (if any)
        
        Return as JSON with fields: attendees (array), title (string), description (string)
      `;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse Gemini response as JSON', e);
        return null;
      }
    } catch (error) {
      console.error('Error extracting meeting details from conversation:', error);
      return null;
    }
  }
}

export const aiService = new AIService();