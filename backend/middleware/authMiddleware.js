import { SERVER_CONFIG } from '../config/env.js';
import { isSessionTokenRevoked, verifySessionToken } from '../services/authService.js';

/**
 * Verifies the Authorization: Bearer <token> header using constant-time HMAC validation,
 * checks server-side revocation state, and attaches req.authUserId & req.authToken.
 */
export function requireBearerAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (isSessionTokenRevoked(token)) {
    res.status(401).json({ error: 'Session has been signed out. Please sign in again.' });
    return;
  }
  const payload = verifySessionToken(token, SERVER_CONFIG.sessionSecret);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.authUserId = payload.sub;
  req.authToken = token;
  next();
}
