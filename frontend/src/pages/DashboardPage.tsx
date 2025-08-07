import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useMeetings } from '../hooks/useMeetings';
import type { Meeting } from '../services/api';
import { MeetingList } from '../components/MeetingList';
import { FollowUpModal } from '../components/FollowUpModal';
import { Header } from '../components/Header';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Calendar, Clock, Users, CheckCircle } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { meetings, loading, endMeeting } = useMeetings();
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);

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

  const upcomingMeetings = meetings.filter(m => m.status === 'upcoming');
  const endedMeetings = meetings.filter(m => m.status === 'ended');
  const totalMeetings = meetings.length;
  const followUpsScheduled = meetings.filter(m => m.isFollowUpScheduled).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}
          </h1>
          <p className="text-gray-600">
            Manage your meetings and schedule follow-ups seamlessly
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Meetings</p>
                <p className="text-2xl font-semibold text-gray-900">{totalMeetings}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Upcoming</p>
                <p className="text-2xl font-semibold text-gray-900">{upcomingMeetings.length}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed</p>
                <p className="text-2xl font-semibold text-gray-900">{endedMeetings.length}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Follow-ups</p>
                <p className="text-2xl font-semibold text-gray-900">{followUpsScheduled}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Upcoming Meetings
            </h2>
            <MeetingList
              meetings={upcomingMeetings}
              onEndMeeting={handleEndMeeting}
              showEndButton={true}
            />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Meetings
            </h2>
            <MeetingList
              meetings={endedMeetings.slice(0, 5)}
              onEndMeeting={() => {}}
              showEndButton={false}
            />
          </div>
        </div>
      </main>

      {showFollowUpModal && selectedMeeting && (
        <FollowUpModal
          meeting={selectedMeeting}
          onClose={() => setShowFollowUpModal(false)}
          onScheduled={handleFollowUpScheduled}
        />
      )}
    </div>
  );
};
