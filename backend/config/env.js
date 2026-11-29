import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '../..');
export const FRONTEND_DIR = path.resolve(ROOT_DIR, 'frontend');
export const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

// Load local .env strictly on the backend server (never exposed to frontend)
dotenv.config({ path: path.resolve(ROOT_DIR, '.env') });

const configuredSecret = process.env.SESSION_SECRET?.trim() || '';
if (configuredSecret.length > 0 && configuredSecret.length < 16) {
  console.warn('SESSION_SECRET is shorter than 16 characters; using an ephemeral random secret.');
} else if (!configuredSecret && process.env.NODE_ENV === 'production') {
  console.warn('SESSION_SECRET is not set in production; sessions will invalidate on restart.');
}

export const SERVER_CONFIG = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  sessionSecret:
    configuredSecret.length >= 16
      ? configuredSecret
      : crypto.randomBytes(32).toString('hex'),
  dataDir: path.resolve(ROOT_DIR, '.data'),
  rootDir: ROOT_DIR,
  frontendDir: FRONTEND_DIR,
  distDir: DIST_DIR,
};
