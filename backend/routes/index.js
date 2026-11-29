import express from 'express';
import { getStorageMode } from '../db/accountRepository.js';
import { authRouter } from './authRoutes.js';
import { accountRouter } from './accountRoutes.js';

export const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    stack: 'MERN',
    runtime: 'JavaScript',
    storage: getStorageMode(),
  });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/account', accountRouter);

// Return clean JSON 404 for unknown /api/* endpoints instead of falling through to SPA HTML
apiRouter.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});
