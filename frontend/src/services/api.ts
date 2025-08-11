import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface Meeting {
  id: string;
  googleEventId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  attendees: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  location?: string;
  meetingLink?: string;
  status: 'upcoming' | 'ongoing' | 'ended' | 'cancelled';
  isFollowUpScheduled: boolean;
}

export interface AvailabilitySlot {
  start: string;
  end: string;
  available: boolean;
}

export const meetingApi = {
  getMeetings: () => api.get<{ success: boolean; data: Meeting[] }>('/calendar/meetings'),
  
  endMeeting: (meetingId: string) => 
    api.post<{ success: boolean; data: any }>(`/calendar/meetings/${meetingId}/end`),
  
  checkAvailability: (data: { emails: string[]; timeMin: string; timeMax: string }) =>
    api.post<{ success: boolean; data: { individual: any; mutual: AvailabilitySlot[] } }>('/calendar/availability', data),
  
  createFollowUp: (data: {
    originalMeetingId: string;
    attendees: string[];
    start: string;
    end: string;
    title?: string;
    description?: string;
  }) => api.post<{ success: boolean; data: any }>('/calendar/meetings/follow-up', data)
};

export const aiApi = {
  extractMeetingDetails: (input: string) =>
    api.post<{ success: boolean; data: any }>('/ai/extract-meeting-details', { input }),
  
  convertTimeframe: (timeframe: string) =>
    api.post<{ success: boolean; data: { timeMin: string; timeMax: string } }>('/ai/convert-timeframe', { timeframe }),
  
  extractFromConversation: (conversation: string) =>
    api.post<{ success: boolean; data: any }>('/ai/extract-from-conversation', { conversation })
};
