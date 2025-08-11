import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI: any = null;
let geminiModel: any = null;

const initializeGemini = () => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw createError('Gemini API key not configured', 500);
    }
    
    genAI = new GoogleGenerativeAI(apiKey);
    geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });
  }
  
  return geminiModel;
};

export const extractMeetingDetails = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { input } = req.body;
    
    if (!input) {
      throw createError('Input text is required', 400);
    }
    
    const model = initializeGemini();
    
    const prompt = `
      Extract meeting details from this request: "${input}"
      
      Return a JSON object with these fields:
      - attendees: array of email addresses or names
      - timeframe: description of when (e.g., "next week", "tomorrow at 2pm")
      - duration: meeting length in minutes (default to 30 if not specified)
      - title: meeting title (default to "Follow-up Meeting" if not specified)
      - description: optional meeting description
      
      If you can't extract the information, return null for that field.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let meetingDetails;
    try {
      meetingDetails = JSON.parse(text);
    } catch (e) {
      throw createError('Failed to parse AI response', 500);
    }
    
    res.status(200).json({
      success: true,
      data: meetingDetails
    });
  } catch (error) {
    next(error);
  }
};

export const convertTimeframeToRange = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { timeframe } = req.body;
    
    if (!timeframe) {
      throw createError('Timeframe is required', 400);
    }
    
    const model = initializeGemini();
    
    const prompt = `
      Convert this timeframe description: "${timeframe}" to:
      1. A specific ISO date-time string for start (timeMin)
      2. A specific ISO date-time string for end (timeMax) that's 7 days after start if timeframe is vague
      Return as JSON with timeMin and timeMax fields only.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let timeRange;
    try {
      timeRange = JSON.parse(text);
    } catch (e) {
      throw createError('Failed to parse AI response', 500);
    }
    
    res.status(200).json({
      success: true,
      data: timeRange
    });
  } catch (error) {
    next(error);
  }
};

export const extractMeetingDetailsFromConversation = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { conversation } = req.body;
    
    if (!conversation) {
      throw createError('Conversation text is required', 400);
    }
    
    const model = initializeGemini();
    
    const prompt = `
      Based on this conversation:\n${conversation}\n\n
      Extract the following meeting details:
      1. List of attendee email addresses
      2. Meeting title
      3. Meeting description (if any)
      
      Return as JSON with fields: attendees (array), title (string), description (string)
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let meetingDetails;
    try {
      meetingDetails = JSON.parse(text);
    } catch (e) {
      throw createError('Failed to parse AI response', 500);
    }
    
    res.status(200).json({
      success: true,
      data: meetingDetails
    });
  } catch (error) {
    next(error);
  }
};