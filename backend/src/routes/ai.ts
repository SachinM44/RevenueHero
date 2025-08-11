import express from 'express';
import { 
  extractMeetingDetails,
  convertTimeframeToRange,
  extractMeetingDetailsFromConversation
} from '../controllers/aiController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/extract-meeting-details', authenticate, extractMeetingDetails);
router.post('/convert-timeframe', authenticate, convertTimeframeToRange);
router.post('/extract-from-conversation', authenticate, extractMeetingDetailsFromConversation);

export default router;