import { useState, useEffect, useCallback } from 'react';
import { meetingApi } from '../services/api';
import type { Meeting } from '../services/api';

export const useMeetings = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await meetingApi.getMeetings();
      if (response.data.success) {
        setMeetings(response.data.data);
      }
    } catch (err) {
      setError('Failed to fetch meetings');
      console.error('Failed to fetch meetings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const endMeeting = useCallback(async (meetingId: string) => {
    try {
      const response = await meetingApi.endMeeting(meetingId);
      if (response.data.success) {
        setMeetings(prev => 
          prev.map(meeting => 
            meeting.id === meetingId 
              ? { ...meeting, status: 'ended' as const }
              : meeting
          )
        );
        return response.data.data;
      }
    } catch (err) {
      console.error('Failed to end meeting:', err);
      throw err;
    }
  }, []);

  const scheduleFollowUp = useCallback(async (data: {
    originalMeetingId: string;
    attendees: string[];
    start: string;
    end: string;
    title?: string;
    description?: string;
  }) => {
    try {
      const response = await meetingApi.createFollowUp(data);
      if (response.data.success) {
        setMeetings(prev => 
          prev.map(meeting => 
            meeting.id === data.originalMeetingId 
              ? { ...meeting, isFollowUpScheduled: true }
              : meeting
          )
        );
        await fetchMeetings();
        return response.data.data;
      }
    } catch (err) {
      console.error('Failed to schedule follow-up:', err);
      throw err;
    }
  }, [fetchMeetings]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  return {
    meetings,
    loading,
    error,
    fetchMeetings,
    endMeeting,
    scheduleFollowUp
  };
};
