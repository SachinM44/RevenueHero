import React, { useState } from 'react';
import { format, addWeeks } from 'date-fns';
import { meetingApi } from '../services/api';
import type { Meeting, AvailabilitySlot } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';
import { X, Calendar, Clock, Users, CheckCircle } from 'lucide-react';

interface FollowUpModalProps {
  meeting: Meeting;
  onClose: () => void;
  onScheduled: () => void;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  meeting,
  onClose,
  onScheduled
}) => {
  const [step, setStep] = useState<'confirm' | 'slots' | 'scheduling' | 'success'>('confirm');
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(`Follow-up: ${meeting.title}`);
  const [description, setDescription] = useState(`Follow-up meeting for: ${meeting.title}`);

  const attendeeEmails = meeting.attendees.map(a => a.email);

  const handleConfirm = async () => {
    setStep('slots');
    setLoading(true);

    try {
      const timeMin = new Date().toISOString();
      const timeMax = addWeeks(new Date(), 2).toISOString();

      const response = await meetingApi.checkAvailability({
        emails: attendeeEmails,
        timeMin,
        timeMax
      });

      if (response.data.success) {
        setAvailableSlots(response.data.data.mutual.slice(0, 10));
      }
    } catch (error) {
      console.error('Failed to check availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!selectedSlot) return;

    setStep('scheduling');
    setLoading(true);

    try {
      const response = await meetingApi.createFollowUp({
        originalMeetingId: meeting.id,
        attendees: attendeeEmails,
        start: selectedSlot.start,
        end: selectedSlot.end,
        title,
        description
      });

      if (response.data.success) {
        setStep('success');
        setTimeout(() => {
          onScheduled();
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to schedule follow-up:', error);
      setLoading(false);
    }
  };

  const getSuggestedSlot = () => {
    const nextWeekSameTime = addWeeks(new Date(meeting.startTime), 1);
    return availableSlots.find(slot => {
      const slotDate = new Date(slot.start);
      return (
        slotDate.getHours() === nextWeekSameTime.getHours() &&
        Math.abs(slotDate.getTime() - nextWeekSameTime.getTime()) < 7 * 24 * 60 * 60 * 1000
      );
    });
  };

  const suggestedSlot = getSuggestedSlot();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Schedule Follow-up Meeting
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {step === 'confirm' && (
            <div className="space-y-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-medium text-primary-900 mb-2">
                  Meeting just ended: {meeting.title}
                </h3>
                <p className="text-sm text-primary-700">
                  Would you like to schedule a follow-up meeting with the same attendees?
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meeting Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attendees ({attendeeEmails.length})
                  </label>
                  <div className="space-y-2">
                    {meeting.attendees.map((attendee, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">
                          {attendee.displayName || attendee.email}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button onClick={onClose} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button onClick={handleConfirm} className="btn-primary flex-1">
                  Find Available Times
                </button>
              </div>
            </div>
          )}

          {step === 'slots' && (
            <div className="space-y-6">
              {loading ? (
                <div className="text-center py-8">
                  <LoadingSpinner />
                  <p className="mt-4 text-gray-600">Checking availability...</p>
                </div>
              ) : (
                <>
                  {suggestedSlot && (
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h3 className="font-medium text-green-900 mb-2 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Suggested: Same time next week
                      </h3>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-green-700">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {format(new Date(suggestedSlot.start), 'MMM d, yyyy')}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {format(new Date(suggestedSlot.start), 'h:mm a')} -{' '}
                            {format(new Date(suggestedSlot.end), 'h:mm a')}
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedSlot(suggestedSlot)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            selectedSlot === suggestedSlot
                              ? 'bg-green-600 text-white'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {selectedSlot === suggestedSlot ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">
                      Other Available Times
                    </h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {availableSlots
                        .filter(slot => slot !== suggestedSlot)
                        .map((slot, index) => (
                          <div
                            key={index}
                            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                              selectedSlot === slot
                                ? 'border-primary-500 bg-primary-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            <div className="flex items-center space-x-4 text-sm">
                              <div className="flex items-center text-gray-600">
                                <Calendar className="h-4 w-4 mr-1" />
                                {format(new Date(slot.start), 'MMM d, yyyy')}
                              </div>
                              <div className="flex items-center text-gray-600">
                                <Clock className="h-4 w-4 mr-1" />
                                {format(new Date(slot.start), 'h:mm a')} -{' '}
                                {format(new Date(slot.end), 'h:mm a')}
                              </div>
                            </div>
                            <div
                              className={`w-4 h-4 rounded-full border-2 ${
                                selectedSlot === slot
                                  ? 'border-primary-500 bg-primary-500'
                                  : 'border-gray-300'
                              }`}
                            />
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button onClick={() => setStep('confirm')} className="btn-secondary flex-1">
                      Back
                    </button>
                    <button
                      onClick={handleSchedule}
                      disabled={!selectedSlot}
                      className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Schedule Meeting
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 'scheduling' && (
            <div className="text-center py-8">
              <LoadingSpinner />
              <p className="mt-4 text-gray-600">Creating your follow-up meeting...</p>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Follow-up Meeting Scheduled!
              </h3>
              <p className="text-gray-600 mb-4">
                Calendar invites have been sent to all attendees.
              </p>
              {selectedSlot && (
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700">
                  <div className="flex items-center justify-center space-x-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {format(new Date(selectedSlot.start), 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {format(new Date(selectedSlot.start), 'h:mm a')} -{' '}
                      {format(new Date(selectedSlot.end), 'h:mm a')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
