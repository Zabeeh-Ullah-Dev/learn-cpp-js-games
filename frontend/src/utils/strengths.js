import { DSA_PROBLEMS, DSA_TOPICS } from '../data/dsa';
const CORE_PRIORITY_TOPICS = [
    'arrays',
    'strings',
    'hashing',
    'trees',
    'graphs',
    'dynamic-programming',
];
/**
 * Computes real-time Strong Areas, Weak Areas, and Topic Mastery metrics across
 * all 14 DSA topics from solved/attempted problems, submission accuracy, topic
 * completions, and optional user self-tagged strong/weak focus areas.
 */
export function computeStrengthsAndWeaknesses(input) {
    const completedTopicsSet = new Set(input.completedDsaTopics ?? []);
    const selfStrongSet = new Set(input.selfReportedStrongAreas ?? []);
    const selfWeakSet = new Set(input.selfReportedWeakAreas ?? []);
    let globalAccepted = 0;
    let globalTotalSubs = 0;
    const allTopics = DSA_TOPICS.map((topic) => {
        const topicProblems = DSA_PROBLEMS.filter((p) => p.topicId === topic.id);
        let solvedCount = 0;
        let attemptedCount = 0;
        let acceptedSubmissions = 0;
        let failedSubmissions = 0;
        for (const problem of topicProblems) {
            const st = input.problemStatus[problem.id];
            if (st === 'solved')
                solvedCount += 1;
            else if (st === 'attempted')
                attemptedCount += 1;
            const subs = input.submissions[problem.id] ?? [];
            for (const sub of subs) {
                globalTotalSubs += 1;
                if (sub.status === 'Accepted' || sub.status === 'Simulated Pass') {
                    acceptedSubmissions += 1;
                    globalAccepted += 1;
                }
                else {
                    failedSubmissions += 1;
                }
            }
        }
        const totalProblems = Math.max(1, topicProblems.length);
        const topicCompleted = completedTopicsSet.has(topic.id);
        const totalSubs = acceptedSubmissions + failedSubmissions;
        const accuracyPct = totalSubs > 0 ? Math.round((acceptedSubmissions / totalSubs) * 100) : null;
        // Composite mastery score (0..100)
        const solveRatio = solvedCount / totalProblems;
        const engagedCount = solvedCount + attemptedCount;
        const completionRatio = engagedCount > 0 ? solvedCount / engagedCount : 0;
        let masteryScore = Math.round(Math.min(100, solveRatio * 60 +
            (topicCompleted ? 25 : 0) +
            (accuracyPct !== null ? (accuracyPct / 100) * 15 : completionRatio * 15)));
        if (selfStrongSet.has(topic.id) && masteryScore < 65) {
            masteryScore = 65;
        }
        const hasActivity = engagedCount > 0 || totalSubs > 0 || topicCompleted;
        let status = 'unstarted';
        let reason = 'Not started yet — explore the topic guide and starter problems.';
        const isStrongByData = (solvedCount >= 2 && (accuracyPct === null || accuracyPct >= 65) && attemptedCount <= solvedCount) ||
            (topicCompleted && solvedCount >= 1 && (accuracyPct === null || accuracyPct >= 60)) ||
            (solvedCount >= 1 && attemptedCount === 0 && failedSubmissions === 0 && (accuracyPct === null || accuracyPct >= 80));
        const isWeakByData = (attemptedCount > 0 && solvedCount === 0) ||
            (failedSubmissions >= 2 && (accuracyPct ?? 100) < 55) ||
            (engagedCount >= 2 && completionRatio < 0.45);
        if (selfWeakSet.has(topic.id) && !isStrongByData) {
            status = 'weak';
            reason =
                attemptedCount > 0
                    ? `Pinned focus area · ${attemptedCount} unsolved attempt${attemptedCount === 1 ? '' : 's'}`
                    : 'Pinned as a weak area to strengthen next';
        }
        else if (isStrongByData || selfStrongSet.has(topic.id)) {
            status = 'strong';
            if (solvedCount > 0 && accuracyPct !== null) {
                reason = `${solvedCount} solved · ${accuracyPct}% submission accuracy`;
            }
            else if (solvedCount > 0) {
                reason = `${solvedCount}/${totalProblems} problems solved cleanly`;
            }
            else if (topicCompleted) {
                reason = 'Topic guide mastered';
            }
            else {
                reason = 'Marked as a strong area in your profile';
            }
        }
        else if (isWeakByData) {
            status = 'weak';
            if (attemptedCount > 0 && solvedCount === 0) {
                reason = `${attemptedCount} attempted problem${attemptedCount === 1 ? '' : 's'} not yet solved`;
            }
            else if (accuracyPct !== null && accuracyPct < 55) {
                reason = `Low submission accuracy (${accuracyPct}%) — review patterns`;
            }
            else {
                reason = `Low completion ratio (${solvedCount}/${engagedCount} solved)`;
            }
        }
        else if (hasActivity) {
            status = 'developing';
            reason = `${solvedCount} solved · keep building depth in ${topic.shortName}`;
        }
        return {
            topicId: topic.id,
            topicName: topic.name,
            shortName: topic.shortName,
            solvedCount,
            attemptedCount,
            totalProblems: topicProblems.length,
            acceptedSubmissions,
            failedSubmissions,
            accuracyPct,
            topicCompleted,
            masteryScore,
            status,
            reason,
        };
    });
    const strongAreas = allTopics
        .filter((t) => t.status === 'strong')
        .sort((a, b) => b.masteryScore - a.masteryScore || b.solvedCount - a.solvedCount)
        .slice(0, 5);
    const activeWeakAreas = allTopics
        .filter((t) => t.status === 'weak')
        .sort((a, b) => a.masteryScore - b.masteryScore || b.attemptedCount - a.attemptedCount);
    // If the learner hasn't triggered data-backed weak areas yet, suggest high-impact core topics to tackle next
    const fallbackWeakAreas = activeWeakAreas.length >= 3
        ? activeWeakAreas
        : [
            ...activeWeakAreas,
            ...CORE_PRIORITY_TOPICS.map((id) => allTopics.find((t) => t.topicId === id))
                .filter((t) => {
                if (!t)
                    return false;
                return (t.status !== 'strong' &&
                    !activeWeakAreas.some((w) => w.topicId === t.topicId));
            })
                .map((t) => t.status === 'unstarted'
                ? {
                    ...t,
                    reason: `Core interview topic (${t.totalProblems} problems) — start practicing`,
                }
                : t),
        ];
    const weakAreas = fallbackWeakAreas.slice(0, 5);
    const overallAccuracyPct = globalTotalSubs > 0 ? Math.round((globalAccepted / globalTotalSubs) * 100) : null;
    const recommendedTopic = activeWeakAreas[0] ??
        weakAreas[0] ??
        allTopics.find((t) => t.status !== 'strong') ??
        allTopics[0];
    return {
        strongAreas,
        weakAreas,
        allTopics,
        overallAccuracyPct,
        recommendedTopic,
    };
}
