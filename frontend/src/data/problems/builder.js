export function buildProblemList(specs, startNumber) {
    return specs.map((s, idx) => {
        const xp = s.difficulty === 'Hard' ? 180 : s.difficulty === 'Medium' ? 130 : 85;
        const testCases = s.cases.map(([inputLabel, args, expected], cIdx) => ({
            id: `${s.id}-c${cIdx + 1}`,
            inputLabel,
            args,
            expected,
        }));
        return {
            id: s.id,
            number: startNumber + idx,
            track: s.track,
            topic: s.topic,
            title: s.title,
            difficulty: s.difficulty,
            category: s.topic,
            xp,
            functionName: s.functionName,
            description: s.description,
            constraints: [
                `Implement ${s.functionName}() without modifying its signature`,
                'Return the exact expected type and value for all edge cases',
            ],
            examples: [{ input: s.exampleInput, output: s.exampleOutput }],
            hints: [s.hint],
            starterCode: {
                javascript: s.jsStarter,
                cpp: s.cppStarter,
            },
            solutionCode: {
                javascript: s.jsSolution,
                cpp: s.cppSolution,
            },
            testCases,
        };
    });
}
