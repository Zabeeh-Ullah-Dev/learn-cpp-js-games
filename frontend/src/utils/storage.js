const STORAGE_KEY = 'axiom_code_progress_v2';
const SOCIAL_STORAGE_KEY = 'axiom_code_social_links_v1';
export const DEFAULT_PROGRESS = {
    completedLessons: [],
    solvedProblems: [],
    completedDailyChallenges: [],
    xp: 0,
    gameBestScores: {
        'turbo-racer': 0,
        'cipher-runner': 0,
    },
};
export const DEFAULT_SOCIAL_LINKS = {
    github: 'https://github.com/Zabeeh-Ullah-Dev',
    linkedin: 'https://www.linkedin.com/in/zabeeh-ullah-1b6094382/',
};
export function loadProgress() {
    if (typeof window === 'undefined')
        return DEFAULT_PROGRESS;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return DEFAULT_PROGRESS;
        const parsed = JSON.parse(raw);
        return {
            completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
            solvedProblems: Array.isArray(parsed.solvedProblems) ? parsed.solvedProblems : [],
            completedDailyChallenges: Array.isArray(parsed.completedDailyChallenges)
                ? parsed.completedDailyChallenges
                : [],
            xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
            gameBestScores: {
                'turbo-racer': parsed.gameBestScores?.['turbo-racer'] ?? 0,
                'cipher-runner': parsed.gameBestScores?.['cipher-runner'] ?? 0,
            },
        };
    }
    catch {
        return DEFAULT_PROGRESS;
    }
}
export function saveProgress(progress) {
    if (typeof window === 'undefined')
        return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    }
    catch {
        // Ignore storage quota errors
    }
}
export function recordGameScore(current, gameId, score, xpGain) {
    const prevBest = current.gameBestScores[gameId] ?? 0;
    const next = {
        ...current,
        xp: current.xp + Math.max(0, Math.round(xpGain)),
        gameBestScores: {
            ...current.gameBestScores,
            [gameId]: Math.max(prevBest, Math.round(score)),
        },
    };
    saveProgress(next);
    return next;
}
export function loadSocialLinks() {
    if (typeof window === 'undefined')
        return DEFAULT_SOCIAL_LINKS;
    try {
        const raw = window.localStorage.getItem(SOCIAL_STORAGE_KEY);
        if (!raw)
            return DEFAULT_SOCIAL_LINKS;
        const parsed = JSON.parse(raw);
        return {
            github: typeof parsed.github === 'string' && parsed.github.trim() ? parsed.github : DEFAULT_SOCIAL_LINKS.github,
            linkedin: typeof parsed.linkedin === 'string' && parsed.linkedin.trim() ? parsed.linkedin : DEFAULT_SOCIAL_LINKS.linkedin,
        };
    }
    catch {
        return DEFAULT_SOCIAL_LINKS;
    }
}
export function saveSocialLinks(links) {
    if (typeof window === 'undefined')
        return;
    try {
        window.localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(links));
    }
    catch {
        // Ignore storage quota errors
    }
}
