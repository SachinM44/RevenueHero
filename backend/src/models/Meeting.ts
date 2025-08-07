import mongoose, { Document, Schema } from 'mongoose';

export interface IAttendee {
  email: string;
  name?: string;
  responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
}

export interface IMeeting extends Document {
  googleEventId: string;
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  attendees: IAttendee[];
  location?: string;
  meetingLink?: string;
  status: 'upcoming' | 'ongoing' | 'ended' | 'cancelled';
  isFollowUpScheduled: boolean;
  originalMeetingId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const attendeeSchema = new Schema<IAttendee>({
  email: {
    type: String,
    required: true
  },
  name: {
    type: String
  },
  responseStatus: {
    type: String,
    enum: ['needsAction', 'declined', 'tentative', 'accepted'],
    default: 'needsAction'
  }
});

const meetingSchema = new Schema<IMeeting>({
  googleEventId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  attendees: [attendeeSchema],
  location: {
    type: String
  },
  meetingLink: {
    type: String
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'ended', 'cancelled'],
    default: 'upcoming'
  },
  isFollowUpScheduled: {
    type: Boolean,
    default: false
  },
  originalMeetingId: {
    type: Schema.Types.ObjectId,
    ref: 'Meeting'
  }
}, {
  timestamps: true
});

meetingSchema.index({ userId: 1, startTime: -1 });
meetingSchema.index({ googleEventId: 1 });
meetingSchema.index({ status: 1 });

export const Meeting = mongoose.model<IMeeting>('Meeting', meetingSchema);
