import React, { useState } from 'react';
import { format, addWeeks } from 'date-fns';
import { meetingApi } from '../services/api';
import type { Meeting, AvailabilitySlot } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';
import { X, Calendar, Clock, Users, CheckCircle } from 'lucide-react';

interface FollowUpModalProps {
  meeting: Meeting;
  onClose: () => void;
  onFollowUpScheduled: () => void;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  meeting,
  onClose,
  onFollowUpScheduled
}) => {
  const [step, setStep] = useState<'confirm' | 'slots' | 'scheduling' | 'success'>('confirm');
  const [availableSlots, setAvailableSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(`Follow-up: ${meeting.title}`);
  const [description, setDescription] = useState(`Follow-up meeting for: ${meeting.title}`);
  
  // Debug log to check meeting and attendees
  console.log('Meeting in FollowUpModal:', meeting);
  console.log('Meeting attendees:', meeting.attendees);

  // Ensure meeting has valid attendees with email properties
  const validAttendees = meeting.attendees?.filter(a => a && typeof a === 'object' && a.email && typeof a.email === 'string' && a.email.trim() !== '') || [];
  console.log('Valid attendees:', validAttendees);
  
  const attendeeEmails = validAttendees.map(a => a.email);

  const handleConfirm = async () => {
    setStep('slots');
    setLoading(true);

    try {
      if (!attendeeEmails.length) {
        throw new Error('No valid attendee emails found');
      }

      const timeMin = new Date().toISOString();
      const timeMax = addWeeks(new Date(), 2).toISOString();

      console.log('Checking availability with emails:', attendeeEmails);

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
      alert('Failed to check availability. Please make sure all attendees have valid email addresses.');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!selectedSlot) return;

    setStep('scheduling');
    setLoading(true);

    try {
      if (!attendeeEmails.length) {
        throw new Error('No valid attendee emails found');
      }

      console.log('Scheduling follow-up with emails:', attendeeEmails);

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
          onFollowUpScheduled();
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to schedule follow-up:', error);
      alert('Failed to schedule follow-up. Please make sure all attendees have valid email addresses.');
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
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      zIndex: 50
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        maxWidth: '42rem',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111827' }}>
            Schedule Follow-up Meeting
          </h2>
          <button
            onClick={onClose}
            style={{ color: '#9ca3af', transition: 'color 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.color = '#4b5563'}
            onMouseOut={(e) => e.currentTarget.style.color = '#9ca3af'}
          >
            <X style={{ height: '1.5rem', width: '1.5rem' }} />
          </button>
        </div>

        <div style={{ padding: '1.5rem' }}>
          {step === 'confirm' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ 
                backgroundColor: '#eff6ff', 
                borderRadius: '0.5rem', 
                padding: '1rem' 
              }}>
                <h3 style={{ 
                  fontWeight: 500, 
                  color: '#1e3a8a', 
                  marginBottom: '0.5rem' 
                }}>
                  Meeting just ended: {meeting.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#1e40af' }}>
                  Would you like to schedule a follow-up meeting with the same attendees?
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 500, 
                    color: '#374151', 
                    marginBottom: '0.5rem' 
                  }}>
                    Meeting Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{ 
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#2563eb';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#d1d5db';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 500, 
                    color: '#374151', 
                    marginBottom: '0.5rem' 
                  }}>
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    style={{ 
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.375rem',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#2563eb';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#d1d5db';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{ 
                    display: 'block', 
                    fontSize: '0.875rem', 
                    fontWeight: 500, 
                    color: '#374151', 
                    marginBottom: '0.5rem' 
                  }}>
                    Attendees ({attendeeEmails.length})
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {validAttendees.length > 0 ? validAttendees.map((attendee, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users style={{ height: '1rem', width: '1rem', color: '#9ca3af' }} />
                        <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                          {attendee.displayName || attendee.email}
                        </span>
                      </div>
                    )) : (
                      <div style={{ fontSize: '0.875rem', color: '#ef4444', fontStyle: 'italic' }}>
                        No valid attendees found. Please add at least one attendee with a valid email.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button 
                  onClick={onClose} 
                  style={{ 
                    flex: 1,
                    backgroundColor: '#f3f4f6',
                    color: '#111827',
                    fontWeight: 500,
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirm} 
                  disabled={attendeeEmails.length === 0}
                  style={{ 
                    flex: 1,
                    backgroundColor: attendeeEmails.length === 0 ? '#9ca3af' : '#2563eb',
                    color: 'white',
                    fontWeight: 500,
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    cursor: attendeeEmails.length === 0 ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (attendeeEmails.length > 0) {
                      e.currentTarget.style.backgroundColor = '#1d4ed8';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (attendeeEmails.length > 0) {
                      e.currentTarget.style.backgroundColor = '#2563eb';
                    }
                  }}
                >
                  Find Available Times
                </button>
              </div>
            </div>
          )}

          {step === 'slots' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <LoadingSpinner />
                  <p style={{ marginTop: '1rem', color: '#4b5563' }}>Checking availability...</p>
                </div>
              ) : (
                <>
                  {suggestedSlot && (
                    <div style={{ 
                      backgroundColor: '#f0fdf4', 
                      borderRadius: '0.5rem', 
                      padding: '1rem',
                      border: '1px solid #bbf7d0'
                    }}>
                      <h3 style={{ 
                        fontWeight: 500, 
                        color: '#14532d', 
                        marginBottom: '0.5rem',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <CheckCircle style={{ height: '1.25rem', width: '1.25rem', marginRight: '0.5rem' }} />
                        Suggested: Same time next week
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: '#15803d' }}>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Calendar style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
                            {format(new Date(suggestedSlot.start), 'MMM d, yyyy')}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <Clock style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
                            {format(new Date(suggestedSlot.start), 'h:mm a')} -{' '}
                            {format(new Date(suggestedSlot.end), 'h:mm a')}
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedSlot(suggestedSlot)}
                          style={{ 
                            padding: '0.5rem 1rem', 
                            borderRadius: '0.5rem', 
                            fontSize: '0.875rem', 
                            fontWeight: 500, 
                            transition: 'background-color 0.2s',
                            backgroundColor: selectedSlot === suggestedSlot ? '#16a34a' : '#dcfce7',
                            color: selectedSlot === suggestedSlot ? 'white' : '#15803d',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                          onMouseOver={(e) => {
                            if (selectedSlot !== suggestedSlot) {
                              e.currentTarget.style.backgroundColor = '#bbf7d0';
                            }
                          }}
                          onMouseOut={(e) => {
                            if (selectedSlot !== suggestedSlot) {
                              e.currentTarget.style.backgroundColor = '#dcfce7';
                            }
                          }}
                        >
                          {selectedSlot === suggestedSlot ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 style={{ fontWeight: 500, color: '#111827', marginBottom: '1rem' }}>
                      Other Available Times
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '16rem', overflowY: 'auto' }}>
                      {availableSlots
                        .filter(slot => slot !== suggestedSlot)
                        .map((slot, index) => (
                          <div
                            key={index}
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'space-between', 
                              padding: '0.75rem', 
                              borderRadius: '0.5rem', 
                              border: selectedSlot === slot ? '1px solid #3b82f6' : '1px solid #e5e7eb',
                              backgroundColor: selectedSlot === slot ? '#eff6ff' : 'white',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onClick={() => setSelectedSlot(slot)}
                            onMouseOver={(e) => {
                              if (selectedSlot !== slot) {
                                e.currentTarget.style.borderColor = '#d1d5db';
                              }
                            }}
                            onMouseOut={(e) => {
                              if (selectedSlot !== slot) {
                                e.currentTarget.style.borderColor = '#e5e7eb';
                              }
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', color: '#4b5563' }}>
                                <Calendar style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
                                {format(new Date(slot.start), 'MMM d, yyyy')}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', color: '#4b5563' }}>
                                <Clock style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
                                {format(new Date(slot.start), 'h:mm a')} -{' '}
                                {format(new Date(slot.end), 'h:mm a')}
                              </div>
                            </div>
                            <div
                              style={{ 
                                width: '1rem', 
                                height: '1rem', 
                                borderRadius: '9999px', 
                                border: '2px solid', 
                                borderColor: selectedSlot === slot ? '#3b82f6' : '#d1d5db',
                                backgroundColor: selectedSlot === slot ? '#3b82f6' : 'transparent'
                              }}
                            />
                          </div>
                        ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button 
                      onClick={() => setStep('confirm')} 
                      style={{ 
                        flex: 1,
                        backgroundColor: '#f3f4f6',
                        color: '#111827',
                        fontWeight: 500,
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSchedule}
                      disabled={!selectedSlot}
                      style={{ 
                        flex: 1,
                        backgroundColor: '#2563eb',
                        color: 'white',
                        fontWeight: 500,
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        border: 'none',
                        cursor: !selectedSlot ? 'not-allowed' : 'pointer',
                        opacity: !selectedSlot ? 0.5 : 1,
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => {
                        if (selectedSlot) {
                          e.currentTarget.style.backgroundColor = '#1d4ed8';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (selectedSlot) {
                          e.currentTarget.style.backgroundColor = '#2563eb';
                        }
                      }}
                    >
                      Schedule Meeting
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 'scheduling' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
              <LoadingSpinner />
              <p style={{ marginTop: '1rem', color: '#4b5563' }}>Creating your follow-up meeting...</p>
            </div>
          )}

          {step === 'success' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 0' }}>
              <CheckCircle style={{ height: '4rem', width: '4rem', color: '#22c55e', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#111827', marginBottom: '0.5rem' }}>
                Follow-up Meeting Scheduled!
              </h3>
              <p style={{ color: '#4b5563', marginBottom: '1rem' }}>
                Calendar invites have been sent to all attendees.
              </p>
              {selectedSlot && (
                <div style={{ backgroundColor: '#f9fafb', borderRadius: '0.5rem', padding: '1rem', fontSize: '0.875rem', color: '#374151' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Calendar style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
                      {format(new Date(selectedSlot.start), 'MMM d, yyyy')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Clock style={{ height: '1rem', width: '1rem', marginRight: '0.25rem' }} />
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
