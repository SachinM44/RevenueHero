import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { meetingApi } from '../services/api';
import { AlertTriangle } from 'lucide-react';
import { BiCopy } from 'react-icons/bi';
import MeetingSuggestions from './MeetingSuggestions';

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface AIChatInterfaceProps {
  onScheduleMeeting: (data: {
    attendees: string[];
    start: string;
    end: string;
    title: string;
    description?: string;
  }) => void;
  onClose: () => void;
  isOpen: boolean;
  selectedMeeting?: {
    id: string;
    title: string;
    attendees: string[];
    startTime: Date;
    endTime: Date;
  };
}

const AIChatInterface: React.FC<AIChatInterfaceProps> = ({ onScheduleMeeting, onClose, isOpen, selectedMeeting }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [geminiModel, setGeminiModel] = useState<any>(null);

  useEffect(() => {
    // Initialize Gemini AI
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        setGeminiModel(genAI.getGenerativeModel({ model: 'gemini-pro' }));
      } catch (error) {
        console.error('Error initializing Gemini model:', error);
      }
    }

    // Add welcome message
    setMessages([
      {
        role: 'ai',
        content: selectedMeeting 
          ? `Hello! I can help you schedule a follow-up meeting for "${selectedMeeting.title}" with ${selectedMeeting.attendees.join(', ')}. What would you like to do?`
          : 'Hello! I can help you schedule follow-up meetings. What would you like to do?',
        timestamp: new Date(),
      },
    ]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const extractMeetingDetails = async (userInput: string) => {
    if (!geminiModel) {
      throw new Error('AI model not available. Please check your API key configuration.');
    }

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

      const result = await geminiModel.generateContent(prompt);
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
      throw error; // Propagate the error to be handled by the caller
    }
  };

  const suggestAvailableTimes = async (details: any) => {
    if (!details || !details.attendees || !details.timeframe) {
      return 'I need more information about attendees and when you want to meet.';
    }

    if (!geminiModel) {
      throw new Error('AI model not available. Please check your API key configuration.');
    }

    try {
      // Convert timeframe to actual date range
      const timeframeResult = await geminiModel.generateContent(`
        Convert this timeframe description: "${details.timeframe}" to:
        1. A specific ISO date-time string for start (timeMin)
        2. A specific ISO date-time string for end (timeMax) that's 7 days after start if timeframe is vague
        Return as JSON with timeMin and timeMax fields only.
      `);
      
      const timeframeText = await timeframeResult.response.text();
      let timeRange;
      try {
        timeRange = JSON.parse(timeframeText);
      } catch (e) {
        return 'I had trouble understanding the time range. Could you be more specific?';
      }

      // Get availability from the API
      const emails = details.attendees.filter((a: string) => a.includes('@'));
      if (emails.length === 0) {
        return 'I need email addresses to check availability. Could you provide them?';
      }

      const availabilityResponse = await meetingApi.checkAvailability({
        emails,
        timeMin: timeRange.timeMin,
        timeMax: timeRange.timeMax
      });

      const availableSlots = availabilityResponse.data.data.mutual;
      
      if (!availableSlots || availableSlots.length === 0) {
        return 'I couldn\'t find any mutually available times in that timeframe. Would you like to try a different time?';
      }

      // Format the available slots for display
      const formattedSlots = availableSlots.slice(0, 3).map((slot: any, index: number) => {
        const start = new Date(slot.start);
        const end = new Date(slot.end);
        return `Option ${index + 1}: ${start.toLocaleString()} - ${end.toLocaleString()}`;
      }).join('\n');

      return `I found these available times:\n${formattedSlots}\n\nWhich option would you prefer? (Reply with the option number)`;
    } catch (error) {
      console.error('Error suggesting available times:', error);
      return 'Sorry, I encountered an error while checking availability. Please try again.';
    }
  };

  const handleSlotSelection = async (userInput: string, availabilityContext: string) => {
    const optionMatch = userInput.match(/option\s*(\d+)/i) || userInput.match(/(\d+)/); 
    if (!optionMatch) {
      return 'Please select an option by number (e.g., "Option 1" or just "1").';
    }

    const optionNumber = parseInt(optionMatch[1]);
    if (isNaN(optionNumber) || optionNumber < 1 || optionNumber > 3) {
      return 'Please select a valid option number between 1 and 3.';
    }

    // Extract the selected time slot from the context
    const slotMatch = availabilityContext.match(new RegExp(`Option ${optionNumber}: (.+)$`, 'm'));
    if (!slotMatch) {
      return 'I couldn\'t find that option. Please try again.';
    }

    // Parse the time slot
    const slotText = slotMatch[1];
    const [startStr, endStr] = slotText.split(' - ');
    
    try {
      // Get meeting details from context
      const contextMessages = messages.map(m => m.content).join('\n');
      const detailsPrompt = `
        Based on this conversation:\n${contextMessages}\n\n
        Extract the following meeting details:
        1. List of attendee email addresses
        2. Meeting title
        3. Meeting description (if any)
        
        Return as JSON with fields: attendees (array), title (string), description (string)
      `;
      
      const detailsResult = await geminiModel.generateContent(detailsPrompt);
      const detailsText = await detailsResult.response.text();
      let details;
      
      try {
        details = JSON.parse(detailsText);
      } catch (e) {
        return 'I had trouble extracting meeting details. Could you provide the attendees and title again?';
      }

      // Schedule the meeting
      onScheduleMeeting({
        attendees: details.attendees,
        start: new Date(startStr).toISOString(),
        end: new Date(endStr).toISOString(),
        title: details.title || 'Follow-up Meeting',
        description: details.description
      });

      return `Great! I've scheduled a follow-up meeting with ${details.attendees.join(', ')} on ${startStr}. You'll receive a calendar invitation shortly.`;
    } catch (error) {
      console.error('Error handling slot selection:', error);
      return 'Sorry, I encountered an error while scheduling the meeting. Please try again.';
    }
  };

  const processUserInput = async (userInput: string) => {
    if (!geminiModel) {
      throw new Error('AI model not available. Please check your API key configuration.');
    }

    // Check if this is a slot selection
    const lastAiMessage = [...messages].reverse().find(m => m.role === 'ai')?.content || '';
    if (lastAiMessage.includes('Which option would you prefer?')) {
      return handleSlotSelection(userInput, lastAiMessage);
    }

    try {
      // Otherwise, treat as a new meeting request
      const meetingDetails = await extractMeetingDetails(userInput);
      if (!meetingDetails) {
        return 'I couldn\'t understand your request. Could you try rephrasing it with details about who you want to meet with and when?';
      }
      
      return await suggestAvailableTimes(meetingDetails);
    } catch (error) {
      console.error('Error in processUserInput:', error);
      throw error; // Propagate the error to be handled by the caller
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      if (!geminiModel) {
        throw new Error('AI model not available. Please check your API key configuration.');
      }
      
      const aiResponse = await processUserInput(input);
      
      const aiMessage: Message = {
        role: 'ai',
        content: aiResponse,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error processing message:', error);
      
      let errorContent = 'Sorry, I encountered an error processing your request. Please try again later.';
      
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          errorContent = 'The AI service is currently unavailable due to API configuration issues. Please contact the administrator to set up a valid Gemini API key.';
        } else if (error.message.includes('AI model not available')) {
          errorContent = 'The AI assistant is not properly configured. Please ensure you have a valid Gemini API key set up.';
        }
      }
      
      const errorMessage: Message = {
        role: 'ai',
        content: errorContent,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  // Handle suggested meeting questions
  const handleSuggestedMeeting = (suggestion: string) => {
    handleSuggestedQuestion(suggestion);
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
    handleSendMessage();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '80px',
      right: '20px',
      width: '400px',
      height: '600px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '16px',
        backgroundColor: '#4f46e5',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px'
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3.00003H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91568 21 11V11.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '16px' }}>Meeting Assistant</div>
            <div style={{ fontSize: '14px', opacity: 0.8 }}>Follow-up Scheduler</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '4px'
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 6H5H21" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '4px'
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 16H6C5.46957 16 4.96086 15.7893 4.58579 15.4142C4.21071 15.0391 4 14.5304 4 14V6C4 5.46957 4.21071 4.96086 4.58579 4.58579C4.96086 4.21071 5.46957 4 6 4H14C14.5304 4 15.0391 4.21071 15.4142 4.58579C15.7893 4.96086 16 5.46957 16 6V8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 14H18C19.1046 14 20 13.1046 20 12V10C20 8.89543 19.1046 8 18 8H10C8.89543 8 8 8.89543 8 10V12C8 13.1046 8.89543 14 10 14Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6 6L18 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div style={{
        flex: 1,
        padding: '16px',
        overflowY: 'auto',
        backgroundColor: '#f9fafb'
      }}>
        {messages.map((message, index) => (
          <div 
            key={index} 
            style={{
              marginBottom: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: message.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            <div 
              style={{
                padding: '12px 16px',
                borderRadius: '12px',
                maxWidth: '80%',
                backgroundColor: message.role === 'user' ? '#4f46e5' : '#e5e7eb',
                color: message.role === 'user' ? 'white' : '#1f2937',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                position: 'relative'
              }}
            >
              <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
              <div style={{
                fontSize: '12px',
                marginTop: '4px',
                color: message.role === 'user' ? 'rgba(255, 255, 255, 0.7)' : '#6b7280'
              }}>
                {message.timestamp.toLocaleTimeString()}
              </div>
              {message.role === 'ai' && (
                <div style={{ 
                  position: 'absolute', 
                  top: '8px', 
                  right: '8px', 
                  display: 'flex', 
                  gap: '8px' 
                }}>
                  <button
                    onClick={() => navigator.clipboard.writeText(message.content)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#6b7280',
                      padding: '2px',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="Copy to clipboard"
                  >
                    <BiCopy size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {messages.length === 1 && (
        <div style={{ padding: '0 16px' }}>
          <div style={{ marginBottom: '16px' }}>
            <MeetingSuggestions 
              onSelectSuggestion={handleSuggestedMeeting} 
              meeting={selectedMeeting ? {
                title: selectedMeeting.title,
                attendees: selectedMeeting.attendees
              } : undefined}
            />
          </div>
        </div>
      )}
      
      <div style={{
        padding: '16px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <div style={{
          display: 'flex',
          position: 'relative',
          alignItems: 'flex-end'
        }}>
          <textarea
            ref={inputRef}
            style={{
              flex: 1,
              padding: '12px 16px',
              paddingRight: '40px',
              border: '1px solid #d1d5db',
              borderRadius: '24px',
              resize: 'none',
              outline: 'none',
              fontSize: '14px',
              lineHeight: '1.5',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}
            placeholder="Ask me about scheduling a follow-up meeting..."
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
          />
          <button
            style={{
              position: 'absolute',
              right: '12px',
              bottom: '10px',
              backgroundColor: '#4f46e5',
              color: 'white',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: 'pointer',
              outline: 'none'
            }}
            onClick={handleSendMessage}
            disabled={!input.trim() || isProcessing}
          >
            {isProcessing ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
            ) : (
              <AlertTriangle size={16} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChatInterface;