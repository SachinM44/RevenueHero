import express from 'express';
import { 
  getMeetings, 
  endMeeting, 
  checkAvailability, 
  createFollowUpMeeting 
} from '../controllers/calendarController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/meetings', authenticate, getMeetings);
router.post('/meetings/:meetingId/end', authenticate, endMeeting);
router.post('/availability', authenticate, checkAvailability);
router.post('/meetings/follow-up', authenticate, createFollowUpMeeting);

export default router;
