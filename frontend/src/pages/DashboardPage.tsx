import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useMeetings } from '../hooks/useMeetings';
import type { Meeting } from '../services/api';
import { MeetingList } from '../components/MeetingList';
import { FollowUpModal } from '../components/FollowUpModal';
import { Header } from '../components/Header';
import { LoadingSpinner } from '../components/LoadingSpinner';
import AIChatInterface from '../components/AIChatInterface';
import AIChatButton from '../components/AIChatButton';
import { Calendar, Clock, Users, CheckCircle } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { meetings, loading, endMeeting } = useMeetings();
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);

  const handleEndMeeting = async (meeting: Meeting) => {
    try {
      await endMeeting(meeting.id);
      setSelectedMeeting(meeting);
      setShowFollowUpModal(true);
    } catch (error) {
      console.error('Failed to end meeting:', error);
    }
  };

  const handleFollowUpScheduled = () => {
    setShowFollowUpModal(false);
    setSelectedMeeting(null);
  };

  const handleAIScheduleMeeting = (data: {
    attendees: string[];
    start: string;
    end: string;
    title: string;
    description?: string;
  }) => {
    // If we have a selected meeting, use it as the original meeting for follow-up
    if (selectedMeeting) {
      // Create follow-up using the API with the data from AI
      const followUpData = {
        originalMeetingId: selectedMeeting.id,
        attendees: data.attendees,
        start: data.start,
        end: data.end,
        title: data.title,
        description: data.description
      };
      
      // This would typically call the API service
      // For now, just close the modal and reset state
      setShowAIChat(false);
      handleFollowUpScheduled();
    }
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'upcoming');
  const endedMeetings = meetings.filter(m => m.status === 'ended');
  const totalMeetings = meetings.length;
  const followUpsScheduled = meetings.filter(m => m.isFollowUpScheduled).length;

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner style={{ height: '2rem', width: '2rem', color: '#2563eb', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <Header />
      
      <main style={{ maxWidth: '80rem', marginLeft: 'auto', marginRight: 'auto', padding: '2rem 1rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
            Welcome back, {user?.name}
          </h1>
          <p style={{ color: '#4b5563' }}>
            Manage your meetings and schedule follow-ups seamlessly
          </p>
        </div>

        <div className="dashboard-stats-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr', 
          gap: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', 
            border: '1px solid #f3f4f6',
            padding: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flexShrink: 0 }}>
                <Calendar style={{ height: '2rem', width: '2rem', color: '#2563eb' }} />
              </div>
              <div style={{ marginLeft: '1rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280' }}>Total Meetings</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{totalMeetings}</p>
              </div>
            </div>
          </div>

          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', 
            border: '1px solid #f3f4f6',
            padding: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flexShrink: 0 }}>
                <Clock style={{ height: '2rem', width: '2rem', color: '#2563eb' }} />
              </div>
              <div style={{ marginLeft: '1rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280' }}>Upcoming</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{upcomingMeetings.length}</p>
              </div>
            </div>
          </div>

          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', 
            border: '1px solid #f3f4f6',
            padding: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flexShrink: 0 }}>
                <Users style={{ height: '2rem', width: '2rem', color: '#16a34a' }} />
              </div>
              <div style={{ marginLeft: '1rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280' }}>Completed</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{endedMeetings.length}</p>
              </div>
            </div>
          </div>

          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', 
            border: '1px solid #f3f4f6',
            padding: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ flexShrink: 0 }}>
                <CheckCircle style={{ height: '2rem', width: '2rem', color: '#9333ea' }} />
              </div>
              <div style={{ marginLeft: '1rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#6b7280' }}>Follow-ups</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 600, color: '#111827' }}>{followUpsScheduled}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111827' }}>
            Your Meetings
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          <div className="dashboard-meetings-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>
                Upcoming Meetings
              </h2>
              <MeetingList
                meetings={upcomingMeetings}
                onEndMeeting={handleEndMeeting}
                showEndButton={true}
              />
            </div>

            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>
                Recent Meetings
              </h2>
              <MeetingList
                meetings={endedMeetings.slice(0, 5)}
                onEndMeeting={() => {}}
                showEndButton={false}
              />
            </div>
          </div>
        </div>
      </main>

      {showFollowUpModal && selectedMeeting && (
        <FollowUpModal
          meeting={selectedMeeting}
          onClose={() => setShowFollowUpModal(false)}
          onFollowUpScheduled={handleFollowUpScheduled}
        />
      )}

      <AIChatButton 
        onClick={() => setShowAIChat(true)} 
        isOpen={showAIChat} 
      />
      
      <AIChatInterface 
        onScheduleMeeting={handleAIScheduleMeeting} 
        onClose={() => setShowAIChat(false)}
        isOpen={showAIChat}
        selectedMeeting={selectedMeeting}
      />
    </div>
  );
};
