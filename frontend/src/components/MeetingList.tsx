import React from 'react';
import { format } from 'date-fns';
import type { Meeting } from '../services/api';
import { Clock, MapPin, Video, Users, CheckCircle2, Calendar } from 'lucide-react';

interface MeetingListProps {
  meetings: Meeting[];
  onEndMeeting: (meeting: Meeting) => void;
  showEndButton: boolean;
}

export const MeetingList: React.FC<MeetingListProps> = ({
  meetings,
  onEndMeeting,
  showEndButton
}) => {
  if (meetings.length === 0) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        border: '1px solid #f3f4f6',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <Calendar style={{
          height: '3rem',
          width: '3rem',
          color: '#9ca3af',
          margin: '0 auto 1rem auto'
        }} />
        <p style={{ color: '#6b7280' }}>No meetings found</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {meetings.map((meeting) => (
        <div key={meeting.id} style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #f3f4f6',
          padding: '1.5rem',
          transition: 'box-shadow 0.2s',
          ':hover': { boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#111827' }}>
                  {meeting.title}
                </h3>
                {meeting.isFollowUpScheduled && (
                  <CheckCircle2 style={{ height: '1.25rem', width: '1.25rem', color: '#10b981' }} />
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: '#4b5563' }}>
                  <Clock style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                  <span>
                    {format(new Date(meeting.startTime), 'MMM d, yyyy')} at{' '}
                    {format(new Date(meeting.startTime), 'h:mm a')} -{' '}
                    {format(new Date(meeting.endTime), 'h:mm a')}
                  </span>
                </div>

                {meeting.location && (
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: '#4b5563' }}>
                    <MapPin style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                    <span>{meeting.location}</span>
                  </div>
                )}

                {meeting.meetingLink && (
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: '#4b5563' }}>
                    <Video style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                    <a
                      href={meeting.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#2563eb', textDecoration: 'none' }}
                      onMouseOver={(e) => e.currentTarget.style.color = '#1d4ed8'}
                      onMouseOut={(e) => e.currentTarget.style.color = '#2563eb'}
                    >
                      Join meeting
                    </a>
                  </div>
                )}

                {meeting.attendees.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: '#4b5563' }}>
                    <Users style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
                    <span>
                      {meeting.attendees.length} attendee{meeting.attendees.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>

              {meeting.attendees.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                  {meeting.attendees.slice(0, 3).map((attendee, index) => (
                    <span
                      key={index}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.125rem 0.625rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        backgroundColor: '#f3f4f6',
                        color: '#1f2937'
                      }}
                    >
                      {attendee.displayName || attendee.email}
                    </span>
                  ))}
                  {meeting.attendees.length > 3 && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.125rem 0.625rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      backgroundColor: '#f3f4f6',
                      color: '#1f2937'
                    }}>
                      +{meeting.attendees.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0.125rem 0.625rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  backgroundColor: meeting.status === 'upcoming' ? '#dbeafe' : 
                                  meeting.status === 'ended' ? '#f3f4f6' : '#dcfce7',
                  color: meeting.status === 'upcoming' ? '#1e40af' : 
                         meeting.status === 'ended' ? '#1f2937' : '#166534'
                }}
              >
                {meeting.status}
              </span>

              {showEndButton && meeting.status === 'upcoming' && (
                <button
                  onClick={() => onEndMeeting(meeting)}
                  style={{
                    backgroundColor: '#2563eb',
                    color: 'white',
                    fontWeight: 500,
                    padding: '0.375rem 0.75rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                >
                  End Meeting
                </button>
              )}

              {meeting.isFollowUpScheduled && (
                <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 500 }}>
                  Follow-up scheduled
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
