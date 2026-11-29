import crypto from 'node:crypto';
import { SERVER_CONFIG } from "../config/env.js";
import { createAccountRecord, findAccountByEmail, getStorageMode, } from "../db/accountRepository.js";
import {
    createEmptyLearningSnapshot,
    createSessionToken,
    hashPassword,
    revokeSessionToken,
    sanitizeLearningSnapshot,
    validateSignInInput,
    validateSignUpInput,
    verifyPassword,
    verifySessionToken,
} from "../services/authService.js";
export async function handleSignUp(req, res) {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const validated = validateSignUpInput(body);
        if (!validated.ok) {
            res.status(400).json({ error: validated.error });
            return;
        }
        const existing = await findAccountByEmail(validated.data.email);
        if (existing) {
            res
                .status(409)
                .json({ error: 'An account with this email already exists. Please sign in.' });
            return;
        }
        const now = new Date().toISOString();
        const userId = `usr_${crypto.randomBytes(12).toString('hex')}`;
        const profile = {
            id: userId,
            fullName: validated.data.fullName,
            email: validated.data.email,
            roleTitle: validated.data.roleTitle,
            preferredLanguage: validated.data.preferredLanguage,
            dailyGoalMinutes: validated.data.dailyGoalMinutes,
            targetGoal: validated.data.targetGoal,
            bio: validated.data.bio,
            selfReportedStrongAreas: validated.data.selfReportedStrongAreas,
            selfReportedWeakAreas: validated.data.selfReportedWeakAreas,
            joinedAt: now,
            updatedAt: now,
        };
        const learningData = body.initialLearningData
            ? sanitizeLearningSnapshot(body.initialLearningData)
            : createEmptyLearningSnapshot();
        await createAccountRecord({
            profile,
            passwordHash: hashPassword(validated.data.password),
            learningData,
        });
        const token = createSessionToken(userId, profile.email, SERVER_CONFIG.sessionSecret);
        res.status(201).json({
            token,
            user: profile,
            learningData,
            storage: getStorageMode(),
        });
    }
    catch (err) {
        if (err && err.code === 11000) {
            res
                .status(409)
                .json({ error: 'An account with this email already exists. Please sign in.' });
            return;
        }
        res.status(500).json({ error: 'Could not create account. Please try again.' });
    }
}
export async function handleSignIn(req, res) {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const validated = validateSignInInput(body);
        if (!validated.ok) {
            res.status(400).json({ error: validated.error });
            return;
        }
        const account = await findAccountByEmail(validated.email);
        if (!account || !verifyPassword(validated.password, account.passwordHash)) {
            res.status(401).json({ error: 'Invalid email or password.' });
            return;
        }
        const token = createSessionToken(account.profile.id, account.profile.email, SERVER_CONFIG.sessionSecret);
        res.json({
            token,
            user: account.profile,
            learningData: account.learningData,
            storage: getStorageMode(),
        });
    }
    catch {
        res.status(500).json({ error: 'Could not sign in right now. Please try again.' });
    }
}
export function handleSignOut(req, res) {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
        const token = header.slice('Bearer '.length).trim();
        const payload = verifySessionToken(token, SERVER_CONFIG.sessionSecret);
        revokeSessionToken(token, payload?.exp);
    }
    res.json({ ok: true });
}
