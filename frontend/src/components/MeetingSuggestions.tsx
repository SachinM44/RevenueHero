import React from 'react';

interface MeetingSuggestionsProps {
  onSelectSuggestion: (suggestion: string) => void;
  meeting?: {
    title: string;
    attendees: string[];
  };
}

const MeetingSuggestions: React.FC<MeetingSuggestionsProps> = ({ onSelectSuggestion, meeting }) => {
  // Default suggestions if no meeting is provided
  const defaultSuggestions = [
    "Schedule a follow-up meeting with my team next week",
    "Find available time slots for tomorrow afternoon",
    "Book a 30-minute meeting with client@example.com"
  ];

  // Generate personalized suggestions if meeting data is available
  const generatePersonalizedSuggestions = () => {
    if (!meeting) return defaultSuggestions;
    
    const attendeeEmails = meeting.attendees.join(', ');
    const meetingTitle = meeting.title || 'Follow-up';
    
    return [
      `Schedule a follow-up for "${meetingTitle}" with ${attendeeEmails} next week`,
      `Find a time to meet with ${attendeeEmails} tomorrow`,
      `Book a 30-minute "${meetingTitle}" follow-up with ${attendeeEmails}`
    ];
  };

  const suggestions = meeting ? generatePersonalizedSuggestions() : defaultSuggestions;

  return (
    <div style={{ marginBottom: '16px' }}>
      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
        Suggested meeting requests:
      </p>
      {suggestions.map((suggestion, index) => (
        <button
          key={index}
          onClick={() => onSelectSuggestion(suggestion)}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '12px 16px',
            marginBottom: '8px',
            backgroundColor: '#f3f4f6',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            color: '#374151',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            outline: 'none'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
};

export default MeetingSuggestions;