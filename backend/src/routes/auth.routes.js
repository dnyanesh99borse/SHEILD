
import express from 'express';

import {
    verifyOtp,
    getMe
} from '../controllers/auth.controller.js';

import { authenticateToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// Verify MSG91 OTP access token and complete authentication
router.post('/verify-otp', verifyOtp);

// Protected route
router.get('/me', authenticateToken, getMe);

export default router;
