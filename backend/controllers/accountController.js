import { findAccountById, getStorageMode, updateAccountLearningData, updateAccountProfile, } from "../db/accountRepository.js";
import { sanitizeLearningSnapshot, sanitizeProfilePatch } from "../services/authService.js";
export async function handleGetMe(req, res) {
    try {
        const account = req.authUserId ? await findAccountById(req.authUserId) : null;
        if (!account) {
            res.status(404).json({ error: 'Account not found.' });
            return;
        }
        res.json({
            user: account.profile,
            learningData: account.learningData,
            storage: getStorageMode(),
        });
    }
    catch {
        res.status(500).json({ error: 'Could not load account profile.' });
    }
}
export async function handleUpdateProfile(req, res) {
    try {
        const account = req.authUserId ? await findAccountById(req.authUserId) : null;
        if (!account) {
            res.status(404).json({ error: 'Account not found.' });
            return;
        }
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const updatedProfile = sanitizeProfilePatch(body, account.profile);
        await updateAccountProfile(account.profile.id, updatedProfile);
        res.json({ user: updatedProfile });
    }
    catch {
        res.status(500).json({ error: 'Could not save profile changes.' });
    }
}
export async function handleSyncProgress(req, res) {
    try {
        const userId = req.authUserId;
        if (!userId) {
            res.status(401).json({ error: 'Authentication required.' });
            return;
        }
        const snapshot = sanitizeLearningSnapshot(req.body);
        const updated = await updateAccountLearningData(userId, snapshot);
        if (!updated) {
            res.status(404).json({ error: 'Account not found.' });
            return;
        }
        res.json({ ok: true, syncedAt: snapshot.syncedAt });
    }
    catch {
        res.status(500).json({ error: 'Could not sync progress.' });
    }
}
