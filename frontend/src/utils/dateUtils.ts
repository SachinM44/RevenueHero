import { format, isToday, isTomorrow, isYesterday, addDays, startOfDay, endOfDay } from 'date-fns';

export const formatMeetingDate = (date: string | Date): string => {
  const meetingDate = new Date(date);
  
  if (isToday(meetingDate)) {
    return `Today at ${format(meetingDate, 'h:mm a')}`;
  }
  
  if (isTomorrow(meetingDate)) {
    return `Tomorrow at ${format(meetingDate, 'h:mm a')}`;
  }
  
  if (isYesterday(meetingDate)) {
    return `Yesterday at ${format(meetingDate, 'h:mm a')}`;
  }
  
  return format(meetingDate, 'MMM d, yyyy \'at\' h:mm a');
};

export const formatMeetingDuration = (start: string | Date, end: string | Date): string => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const durationMs = endDate.getTime() - startDate.getTime();
  const durationMinutes = Math.round(durationMs / (1000 * 60));
  
  if (durationMinutes < 60) {
    return `${durationMinutes} min`;
  }
  
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  
  if (minutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${minutes}m`;
};

export const getMeetingStatus = (start: string | Date, end: string | Date): 'upcoming' | 'ongoing' | 'ended' => {
  const now = new Date();
  const startDate = new Date(start);
  const endDate = new Date(end);
  
  if (now < startDate) {
    return 'upcoming';
  }
  
  if (now >= startDate && now <= endDate) {
    return 'ongoing';
  }
  
  return 'ended';
};

export const getAvailabilityTimeRange = (days: number = 14) => {
  const now = new Date();
  const timeMin = startOfDay(now).toISOString();
  const timeMax = endOfDay(addDays(now, days)).toISOString();
  
  return { timeMin, timeMax };
};
