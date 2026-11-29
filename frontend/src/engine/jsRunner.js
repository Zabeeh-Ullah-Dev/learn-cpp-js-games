function formatOutput(value) {
    if (typeof value === 'string')
        return value;
    if (value === undefined)
        return 'undefined';
    if (value === null)
        return 'null';
    if (typeof value === 'object') {
        try {
            return JSON.stringify(value);
        }
        catch {
            return String(value);
        }
    }
    return String(value);
}
function formatTestValue(value) {
    if (typeof value === 'string')
        return JSON.stringify(value);
    return formatOutput(value);
}
function deepEqual(a, b) {
    if (Object.is(a, b))
        return true;
    if (typeof a !== typeof b || a === null || b === null)
        return false;
    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length)
            return false;
        for (let i = 0; i < a.length; i++) {
            if (!deepEqual(a[i], b[i]))
                return false;
        }
        return true;
    }
    if (typeof a === 'object' && typeof b === 'object') {
        const ka = Object.keys(a);
        const kb = Object.keys(b);
        if (ka.length !== kb.length)
            return false;
        return ka.every((k) => deepEqual(a[k], b[k]));
    }
    return false;
}
const SANDBOX_SHADOWED_GLOBALS = [
    'window',
    'document',
    'globalThis',
    'self',
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'localStorage',
    'sessionStorage',
    'indexedDB',
];
export function injectLoopGuard(code) {
    return code
        .replace(/\b(for\s*\([^)]*\)\s*\{)/g, '$1 __guard();')
        .replace(/\b(while\s*\([^)]*\)\s*\{)/g, '$1 __guard();')
        .replace(/\b(do\s*\{)/g, '$1 __guard();');
}
export function runJsCode(code) {
    const start = performance.now();
    const stdout = [];
    let ops = 0;
    const __guard = () => {
        ops++;
        if (ops > 150000) {
            throw new Error('Execution halted: loop exceeded 150,000 iterations.');
        }
    };
    const mockConsole = {
        log: (...args) => {
            stdout.push(args.map(formatOutput).join(' '));
        },
        warn: (...args) => {
            stdout.push(`[warn] ${args.map(formatOutput).join(' ')}`);
        },
        error: (...args) => {
            stdout.push(`[error] ${args.map(formatOutput).join(' ')}`);
        },
    };
    try {
        const guarded = injectLoopGuard(code);
        const runner = new Function('console', '__guard', ...SANDBOX_SHADOWED_GLOBALS, `"use strict";\n${guarded}`);
        runner(mockConsole, __guard);
        return {
            stdout,
            error: null,
            durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
        };
    }
    catch (err) {
        return {
            stdout,
            error: err instanceof Error ? err.message : String(err),
            durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
        };
    }
}
export function runJsProblemTests(code, functionName, testCases) {
    const start = performance.now();
    let ops = 0;
    const __guard = () => {
        ops++;
        if (ops > 150000) {
            throw new Error('Execution halted: loop exceeded 150,000 iterations.');
        }
    };
    try {
        const safeFnName = /^[a-zA-Z_$][\w$]*$/.test(functionName) ? functionName : 'solve';
        const guarded = injectLoopGuard(code);
        const factory = new Function('__guard', ...SANDBOX_SHADOWED_GLOBALS, `"use strict";
      ${guarded}
      if (typeof ${safeFnName} !== 'function') {
        throw new Error('Function "${safeFnName}" is not defined. Keep the required function name.');
      }
      return ${safeFnName};`);
        const userFn = factory(__guard);
        const results = testCases.map((tc) => {
            ops = 0;
            try {
                const clonedArgs = tc.args.map((a) => structuredClone(a));
                const actual = userFn(...clonedArgs);
                const passed = deepEqual(actual, tc.expected);
                return {
                    id: tc.id,
                    inputLabel: tc.inputLabel,
                    expected: formatTestValue(tc.expected),
                    actual: formatTestValue(actual),
                    passed,
                };
            }
            catch (err) {
                return {
                    id: tc.id,
                    inputLabel: tc.inputLabel,
                    expected: formatTestValue(tc.expected),
                    actual: 'Runtime Error',
                    passed: false,
                    error: err instanceof Error ? err.message : String(err),
                };
            }
        });
        return {
            results,
            allPassed: results.length > 0 && results.every((r) => r.passed),
            error: null,
            durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
        };
    }
    catch (err) {
        return {
            results: [],
            allPassed: false,
            error: err instanceof Error ? err.message : String(err),
            durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
        };
    }
}
