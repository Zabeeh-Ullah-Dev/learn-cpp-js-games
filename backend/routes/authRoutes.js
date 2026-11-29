import express from 'express';
import {
  handleSignIn,
  handleSignOut,
  handleSignUp,
} from '../controllers/authController.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';

export const authRouter = express.Router();

authRouter.post('/signup', authRateLimiter, handleSignUp);
authRouter.post('/signin', authRateLimiter, handleSignIn);
authRouter.post('/signout', handleSignOut);
