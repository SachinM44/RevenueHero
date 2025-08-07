import express from 'express';
import { googleAuth, googleCallback, logout, getProfile } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);
router.post('/logout', authenticate, logout);
router.get('/profile', authenticate, getProfile);

export default router;
