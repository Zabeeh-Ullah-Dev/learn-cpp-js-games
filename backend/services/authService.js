import crypto from 'node:crypto';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_TOPIC_IDS = new Set([
    'complexity',
    'arrays',
    'strings',
    'searching-sorting',
    'linked-lists',
    'stacks-queues',
    'recursion',
    'hashing',
    'trees',
    'heaps',
    'graphs',
    'greedy',
    'dynamic-programming',
    'advanced',
]);
export function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
/**
 * Hashes a user password with a per-user random 16-byte salt using Node scrypt.
 */
export function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt$${salt}$${derived}`;
}
/**
 * Verifies a plaintext password against a stored scrypt hash in constant time.
 */
export function verifyPassword(password, storedHash) {
    const parts = storedHash.split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt')
        return false;
    const [, salt, hashHex] = parts;
    if (!salt || !hashHex)
        return false;
    const expected = Buffer.from(hashHex, 'hex');
    const candidate = crypto.scryptSync(password, salt, expected.length);
    if (candidate.length !== expected.length)
        return false;
    return crypto.timingSafeEqual(candidate, expected);
}
function toBase64Url(input) {
    return Buffer.from(input)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}
function fromBase64Url(input) {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    return Buffer.from(normalized + pad, 'base64');
}
/**
 * Signs a compact HMAC-SHA256 Bearer session token.
 */
export function createSessionToken(userId, email, secret, ttlMs = 1000 * 60 * 60 * 24) {
    const now = Date.now();
    const payload = {
        sub: userId,
        email,
        iat: now,
        exp: now + ttlMs,
    };
    const encodedPayload = toBase64Url(JSON.stringify(payload));
    const sig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
    return `${encodedPayload}.${toBase64Url(sig)}`;
}
/**
 * Verifies signature and expiration of a Bearer session token in constant time.
 */
export function verifySessionToken(token, secret, nowMs = Date.now()) {
    if (!token || typeof token !== 'string')
        return null;
    const parts = token.split('.');
    if (parts.length !== 2)
        return null;
    const [encodedPayload, encodedSig] = parts;
    if (!encodedPayload || !encodedSig)
        return null;
    const expectedSig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
    const actualSig = fromBase64Url(encodedSig);
    if (actualSig.length !== expectedSig.length)
        return null;
    if (!crypto.timingSafeEqual(actualSig, expectedSig))
        return null;
    try {
        const parsed = JSON.parse(fromBase64Url(encodedPayload).toString('utf8'));
        if (typeof parsed.sub !== 'string' ||
            typeof parsed.email !== 'string' ||
            typeof parsed.exp !== 'number') {
            return null;
        }
        if (nowMs >= parsed.exp)
            return null;
        return parsed;
    }
    catch {
        return null;
    }
}

const revokedTokenDigests = new Map();

function digestToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function pruneRevokedTokens(nowMs) {
    if (revokedTokenDigests.size < 200)
        return;
    for (const [digest, exp] of revokedTokenDigests.entries()) {
        if (nowMs >= exp)
            revokedTokenDigests.delete(digest);
    }
}

/**
 * Revokes an issued Bearer session token server-side until its expiry timestamp.
 */
export function revokeSessionToken(token, expMs = Date.now() + 1000 * 60 * 60 * 24) {
    if (!token || typeof token !== 'string')
        return;
    const nowMs = Date.now();
    pruneRevokedTokens(nowMs);
    revokedTokenDigests.set(digestToken(token), expMs);
}

/**
 * Checks whether a Bearer session token has been revoked via sign-out.
 */
export function isSessionTokenRevoked(token, nowMs = Date.now()) {
    if (!token || typeof token !== 'string')
        return false;
    const digest = digestToken(token);
    const exp = revokedTokenDigests.get(digest);
    if (exp === undefined)
        return false;
    if (nowMs >= exp) {
        revokedTokenDigests.delete(digest);
        return false;
    }
    return true;
}

export function sanitizeTopicList(raw) {
    if (!Array.isArray(raw))
        return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
        if (typeof item === 'string' && ALLOWED_TOPIC_IDS.has(item)) {
            const id = item;
            if (!seen.has(id)) {
                seen.add(id);
                out.push(id);
            }
        }
        if (out.length >= 6)
            break;
    }
    return out;
}
export function validateSignUpInput(body) {
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (fullName.length < 2 || fullName.length > 80) {
        return { ok: false, error: 'Full name must be between 2 and 80 characters.' };
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 160) {
        return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 8 || password.length > 128) {
        return { ok: false, error: 'Password must be at least 8 characters long.' };
    }
    const rawLang = body.preferredLanguage;
    const preferredLanguage = rawLang === 'cpp' || rawLang === 'javascript' || rawLang === 'both' ? rawLang : 'both';
    const roleTitle = typeof body.roleTitle === 'string' && body.roleTitle.trim().length > 0
        ? body.roleTitle.trim().slice(0, 80)
        : 'Computer Science Learner';
    const targetGoal = typeof body.targetGoal === 'string' && body.targetGoal.trim().length > 0
        ? body.targetGoal.trim().slice(0, 140)
        : 'Master DSA & technical interviews';
    const bio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 320) : '';
    const rawMinutes = Number(body.dailyGoalMinutes);
    const dailyGoalMinutes = Number.isFinite(rawMinutes) && rawMinutes >= 10 && rawMinutes <= 480
        ? Math.round(rawMinutes)
        : 45;
    return {
        ok: true,
        data: {
            fullName,
            email,
            password,
            roleTitle,
            preferredLanguage,
            dailyGoalMinutes,
            targetGoal,
            bio,
            selfReportedStrongAreas: sanitizeTopicList(body.selfReportedStrongAreas),
            selfReportedWeakAreas: sanitizeTopicList(body.selfReportedWeakAreas),
        },
    };
}
export function validateSignInInput(body) {
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!EMAIL_PATTERN.test(email) || password.length === 0 || password.length > 128) {
        return { ok: false, error: 'Enter a valid email address and password.' };
    }
    return { ok: true, email, password };
}
export function sanitizeProfilePatch(body, existing) {
    const fullName = typeof body.fullName === 'string' && body.fullName.trim().length >= 2
        ? body.fullName.trim().slice(0, 80)
        : existing.fullName;
    const roleTitle = typeof body.roleTitle === 'string' && body.roleTitle.trim().length > 0
        ? body.roleTitle.trim().slice(0, 80)
        : existing.roleTitle;
    const targetGoal = typeof body.targetGoal === 'string' && body.targetGoal.trim().length > 0
        ? body.targetGoal.trim().slice(0, 140)
        : existing.targetGoal;
    const bio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 320) : existing.bio;
    const rawLang = body.preferredLanguage;
    const preferredLanguage = rawLang === 'cpp' || rawLang === 'javascript' || rawLang === 'both'
        ? rawLang
        : existing.preferredLanguage;
    const rawMinutes = Number(body.dailyGoalMinutes);
    const dailyGoalMinutes = Number.isFinite(rawMinutes) && rawMinutes >= 10 && rawMinutes <= 480
        ? Math.round(rawMinutes)
        : existing.dailyGoalMinutes;
    const selfReportedStrongAreas = body.selfReportedStrongAreas !== undefined
        ? sanitizeTopicList(body.selfReportedStrongAreas)
        : existing.selfReportedStrongAreas;
    const selfReportedWeakAreas = body.selfReportedWeakAreas !== undefined
        ? sanitizeTopicList(body.selfReportedWeakAreas)
        : existing.selfReportedWeakAreas;
    return {
        ...existing,
        fullName,
        roleTitle,
        targetGoal,
        bio,
        preferredLanguage,
        dailyGoalMinutes,
        selfReportedStrongAreas,
        selfReportedWeakAreas,
        updatedAt: new Date().toISOString(),
    };
}
export function createEmptyLearningSnapshot() {
    return {
        problemStatus: {},
        bookmarkedProblems: [],
        savedCode: {},
        submissions: {},
        completedLessons: [],
        completedDsaTopics: [],
        recentDsaTopics: [],
        completedMcqs: {},
        dailyHistory: [],
        practiceDates: [],
        streak: { current: 0, longest: 0, lastDate: null },
        xp: 0,
        learningMinutes: 0,
        recentProblemIds: [],
        weeklyActivity: [
            { day: 'Mon', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Tue', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Wed', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Thu', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Fri', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Sat', problems: 0, lessons: 0, minutes: 0 },
            { day: 'Sun', problems: 0, lessons: 0, minutes: 0 },
        ],
        strongAreasSummary: [],
        weakAreasSummary: [],
        syncedAt: new Date().toISOString(),
    };
}
const UNSAFE_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function isSafeObjectKey(key) {
    return typeof key === 'string' && key.length > 0 && !UNSAFE_OBJECT_KEYS.has(key);
}
export function sanitizeLearningSnapshot(raw) {
    const base = createEmptyLearningSnapshot();
    if (!raw || typeof raw !== 'object')
        return base;
    const obj = raw;
    const problemStatus = {};
    if (obj.problemStatus && typeof obj.problemStatus === 'object') {
        for (const [k, v] of Object.entries(obj.problemStatus).slice(0, 300)) {
            if (isSafeObjectKey(k) && (v === 'not-started' || v === 'attempted' || v === 'solved')) {
                problemStatus[k.slice(0, 80)] = v;
            }
        }
    }
    const stringList = (val, maxLen) => Array.isArray(val)
        ? val
            .filter((x) => typeof x === 'string')
            .map((x) => x.slice(0, 80))
            .slice(0, maxLen)
        : [];
    const streakObj = obj.streak && typeof obj.streak === 'object' ? obj.streak : {};
    const streak = {
        current: Math.max(0, Math.min(3650, Math.round(Number(streakObj.current) || 0))),
        longest: Math.max(0, Math.min(3650, Math.round(Number(streakObj.longest) || 0))),
        lastDate: typeof streakObj.lastDate === 'string' ? streakObj.lastDate.slice(0, 20) : null,
    };
    const savedCode = {};
    if (obj.savedCode && typeof obj.savedCode === 'object') {
        for (const [k, v] of Object.entries(obj.savedCode).slice(0, 220)) {
            if (isSafeObjectKey(k) && v && typeof v === 'object') {
                const entry = v;
                savedCode[k.slice(0, 80)] = {
                    ...(typeof entry.cpp === 'string' ? { cpp: entry.cpp.slice(0, 12000) } : {}),
                    ...(typeof entry.javascript === 'string'
                        ? { javascript: entry.javascript.slice(0, 12000) }
                        : {}),
                };
            }
        }
    }
    const submissions = {};
    if (obj.submissions && typeof obj.submissions === 'object') {
        for (const [k, v] of Object.entries(obj.submissions).slice(0, 220)) {
            if (isSafeObjectKey(k) && Array.isArray(v)) {
                submissions[k.slice(0, 80)] = v.slice(0, 20);
            }
        }
    }
    const completedMcqs = {};
    if (obj.completedMcqs && typeof obj.completedMcqs === 'object') {
        for (const [k, v] of Object.entries(obj.completedMcqs).slice(0, 200)) {
            if (isSafeObjectKey(k) && typeof v === 'number' && Number.isFinite(v)) {
                completedMcqs[k.slice(0, 80)] = Math.round(v);
            }
        }
    }
    const weeklyActivity = Array.isArray(obj.weeklyActivity)
        ? obj.weeklyActivity.slice(0, 7).map((item, idx) => {
            const rec = item && typeof item === 'object' ? item : {};
            return {
                day: typeof rec.day === 'string'
                    ? rec.day.slice(0, 10)
                    : (base.weeklyActivity[idx]?.day ?? 'Day'),
                problems: Math.max(0, Math.min(500, Math.round(Number(rec.problems) || 0))),
                lessons: Math.max(0, Math.min(200, Math.round(Number(rec.lessons) || 0))),
                minutes: Math.max(0, Math.min(1440, Math.round(Number(rec.minutes) || 0))),
            };
        })
        : base.weeklyActivity;
    return {
        problemStatus,
        bookmarkedProblems: stringList(obj.bookmarkedProblems, 220),
        savedCode,
        submissions,
        completedLessons: stringList(obj.completedLessons, 100),
        completedDsaTopics: stringList(obj.completedDsaTopics, 30),
        recentDsaTopics: stringList(obj.recentDsaTopics, 20),
        completedMcqs,
        dailyHistory: stringList(obj.dailyHistory, 400),
        practiceDates: stringList(obj.practiceDates, 400),
        streak,
        xp: Math.max(0, Math.min(1_000_000, Math.round(Number(obj.xp) || 0))),
        learningMinutes: Math.max(0, Math.min(1_000_000, Math.round(Number(obj.learningMinutes) || 0))),
        recentProblemIds: stringList(obj.recentProblemIds, 20),
        weeklyActivity,
        strongAreasSummary: stringList(obj.strongAreasSummary, 14),
        weakAreasSummary: stringList(obj.weakAreasSummary, 14),
        syncedAt: new Date().toISOString(),
    };
}
