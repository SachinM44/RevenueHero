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
      <div className="card p-8 text-center">
        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No meetings found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {meetings.map((meeting) => (
        <div key={meeting.id} className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {meeting.title}
                </h3>
                {meeting.isFollowUpScheduled && (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>
                    {format(new Date(meeting.startTime), 'MMM d, yyyy')} at{' '}
                    {format(new Date(meeting.startTime), 'h:mm a')} -{' '}
                    {format(new Date(meeting.endTime), 'h:mm a')}
                  </span>
                </div>

                {meeting.location && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{meeting.location}</span>
                  </div>
                )}

                {meeting.meetingLink && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Video className="h-4 w-4 mr-2" />
                    <a
                      href={meeting.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700"
                    >
                      Join meeting
                    </a>
                  </div>
                )}

                {meeting.attendees.length > 0 && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    <span>
                      {meeting.attendees.length} attendee{meeting.attendees.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>

              {meeting.attendees.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {meeting.attendees.slice(0, 3).map((attendee, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {attendee.displayName || attendee.email}
                    </span>
                  ))}
                  {meeting.attendees.length > 3 && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      +{meeting.attendees.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col items-end space-y-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  meeting.status === 'upcoming'
                    ? 'bg-blue-100 text-blue-800'
                    : meeting.status === 'ended'
                    ? 'bg-gray-100 text-gray-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {meeting.status}
              </span>

              {showEndButton && meeting.status === 'upcoming' && (
                <button
                  onClick={() => onEndMeeting(meeting)}
                  className="btn-primary text-sm"
                >
                  End Meeting
                </button>
              )}

              {meeting.isFollowUpScheduled && (
                <span className="text-xs text-green-600 font-medium">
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
