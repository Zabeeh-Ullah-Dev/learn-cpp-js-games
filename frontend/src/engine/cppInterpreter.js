function formatValue(val) {
    if (val === null)
        return 'null';
    if (val === undefined)
        return 'undefined';
    if (typeof val === 'string')
        return JSON.stringify(val);
    if (Array.isArray(val))
        return JSON.stringify(val);
    if (typeof val === 'object')
        return JSON.stringify(val);
    return String(val);
}
function deepEqual(a, b) {
    if (Object.is(a, b))
        return true;
    if (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-6)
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
function splitStreamSegments(expr) {
    const parts = [];
    let current = '';
    let depth = 0;
    let inString = null;
    for (let i = 0; i < expr.length; i++) {
        const ch = expr[i];
        const prev = i > 0 ? expr[i - 1] : '';
        if (inString) {
            current += ch;
            if (ch === inString && prev !== '\\')
                inString = null;
            continue;
        }
        if (ch === '"' || ch === "'") {
            inString = ch;
            current += ch;
            continue;
        }
        if (ch === '(' || ch === '[' || ch === '{')
            depth++;
        if (ch === ')' || ch === ']' || ch === '}')
            depth = Math.max(0, depth - 1);
        if (depth === 0 && ch === '<' && expr[i + 1] === '<') {
            parts.push(current.trim());
            current = '';
            i++;
            continue;
        }
        current += ch;
    }
    if (current.trim().length > 0)
        parts.push(current.trim());
    return parts;
}
function stripCppComments(source) {
    let out = '';
    let inString = null;
    for (let i = 0; i < source.length; i++) {
        const ch = source[i];
        const next = source[i + 1];
        const prev = i > 0 ? source[i - 1] : '';
        if (inString) {
            out += ch;
            if (ch === inString && prev !== '\\')
                inString = null;
            continue;
        }
        if (ch === '"' || ch === "'") {
            inString = ch;
            out += ch;
            continue;
        }
        if (ch === '/' && next === '/') {
            while (i < source.length && source[i] !== '\n')
                i++;
            out += '\n';
            continue;
        }
        if (ch === '/' && next === '*') {
            i += 2;
            while (i < source.length && !(source[i] === '*' && source[i + 1] === '/'))
                i++;
            i++;
            continue;
        }
        out += ch;
    }
    return out;
}
const GENERIC_TYPE = '(?:vector|unordered_map|map|stack|queue|priority_queue|set|unordered_set|pair)\\s*<(?:[^<>]|<[^<>]*>)+>';
const CPP_TYPE_ATOM = `(?:(?:const|unsigned|signed|static|inline|virtual)\\s+)*(?:std::)?(?:long\\s+long|long|int|double|float|bool|char|string|auto|void|size_t|${GENERIC_TYPE})\\s*(?:&|\\*)?`;
function transformParamList(paramList) {
    if (!paramList.trim())
        return '';
    const parts = [];
    let depth = 0;
    let cur = '';
    for (const ch of paramList) {
        if (ch === '<' || ch === '(')
            depth++;
        else if (ch === '>' || ch === ')')
            depth = Math.max(0, depth - 1);
        if (ch === ',' && depth === 0) {
            parts.push(cur.trim());
            cur = '';
        }
        else {
            cur += ch;
        }
    }
    if (cur.trim())
        parts.push(cur.trim());
    return parts
        .map((p) => {
        const eqIdx = p.indexOf('=');
        const decl = eqIdx >= 0 ? p.slice(0, eqIdx).trim() : p.trim();
        const def = eqIdx >= 0 ? p.slice(eqIdx).trim() : '';
        const tokens = decl.split(/\s+/);
        const last = (tokens[tokens.length - 1] ?? '').replace(/^[&*]+/, '').replace(/\[\]$/, '');
        return def ? `${last} ${def}` : last;
    })
        .filter(Boolean)
        .join(', ');
}
function transformClassOrStruct(code) {
    const headerRe = /(struct|class)\s+([A-Za-z_]\w*)(?:\s*:\s*(?:public|protected|private)\s+([A-Za-z_]\w*))?\s*\{/g;
    let result = '';
    let lastIndex = 0;
    let match;
    while ((match = headerRe.exec(code)) !== null) {
        const startIdx = match.index;
        const bodyStart = headerRe.lastIndex;
        let depth = 1;
        let i = bodyStart;
        while (i < code.length && depth > 0) {
            if (code[i] === '{')
                depth++;
            else if (code[i] === '}')
                depth--;
            i++;
        }
        if (depth !== 0)
            break;
        const bodyEnd = i - 1;
        let endIdx = i;
        if (code[endIdx] === ';')
            endIdx++;
        result += code.slice(lastIndex, startIdx);
        const name = match[2];
        const baseName = match[3];
        const body = code.slice(bodyStart, bodyEnd);
        const cleanedBody = body.replace(/\b(public|private|protected)\s*:/g, '');
        const lines = cleanedBody.split('\n');
        const outLines = [];
        let braceDepth = 0;
        for (const rawLine of lines) {
            const trimmed = rawLine.trim();
            if (!trimmed)
                continue;
            if (braceDepth === 0) {
                // Constructor: ClassName(params) : Base(x), a(y) { ... }
                const ctorMatch = trimmed.match(new RegExp(`^${name}\\s*\\(([^)]*)\\)\\s*(?::\\s*([^{]+))?\\s*\\{(.*)$`));
                if (ctorMatch) {
                    const params = transformParamList(ctorMatch[1]);
                    const initList = ctorMatch[2] ? ctorMatch[2].trim() : '';
                    const rest = ctorMatch[3] ?? '';
                    let superCall = '';
                    const fieldInits = [];
                    if (initList) {
                        const parts = initList.split(',');
                        for (const item of parts) {
                            const m = item.trim().match(/^([A-Za-z_]\w*)\s*\((.*)\)$/);
                            if (!m)
                                continue;
                            if (baseName && m[1] === baseName) {
                                superCall = `super(${m[2]});`;
                            }
                            else {
                                fieldInits.push(`this.${m[1]} = ${m[2]};`);
                            }
                        }
                    }
                    if (baseName && !superCall)
                        superCall = 'super();';
                    const outLine = `constructor(${params}) { ${superCall} ${fieldInits.join(' ')} ${rest}`;
                    outLines.push(outLine);
                    for (const ch of trimmed) {
                        if (ch === '{')
                            braceDepth++;
                        else if (ch === '}')
                            braceDepth = Math.max(0, braceDepth - 1);
                    }
                    continue;
                }
                // Static or instance method declaration
                const isStatic = /^static\s+/.test(trimmed);
                const methodMatch = trimmed.match(new RegExp(`^${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(?:const\\s*)?(?:override\\s*)?\\{(.*)$`));
                if (methodMatch) {
                    const methodName = methodMatch[1];
                    const params = transformParamList(methodMatch[2]);
                    const rest = methodMatch[3] ?? '';
                    outLines.push(`${isStatic ? 'static ' : ''}${methodName}(${params}) { ${rest}`);
                    for (const ch of trimmed) {
                        if (ch === '{')
                            braceDepth++;
                        else if (ch === '}')
                            braceDepth = Math.max(0, braceDepth - 1);
                    }
                    continue;
                }
                // Top-level field declaration (braceDepth === 0 only)
                const fieldMatch = trimmed.match(new RegExp(`^${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)(?:\\s*=\\s*([^;]+))?;$`));
                if (fieldMatch) {
                    const fieldName = fieldMatch[1];
                    const isVec = /\bvector\s*</.test(trimmed);
                    const initVal = fieldMatch[2]
                        ? fieldMatch[2].trim().replace(/^\{\s*\}$/, '[]')
                        : isVec
                            ? '[]'
                            : 'undefined';
                    outLines.push(`${isStatic ? 'static ' : ''}${fieldName} = ${initVal};`);
                    continue;
                }
            }
            outLines.push(rawLine);
            for (const ch of trimmed) {
                if (ch === '{')
                    braceDepth++;
                else if (ch === '}')
                    braceDepth = Math.max(0, braceDepth - 1);
            }
        }
        const ext = baseName ? ` extends ${baseName}` : '';
        result += `class ${name}${ext} {\n${outLines.join('\n')}\n}`;
        lastIndex = endIdx;
        headerRe.lastIndex = endIdx;
    }
    result += code.slice(lastIndex);
    return result;
}
function injectLoopGuards(jsCode) {
    return jsCode
        .replace(/\b(for\s*\([^)]*\)\s*\{)/g, '$1 __guard();')
        .replace(/\b(while\s*\([^)]*\)\s*\{)/g, '$1 __guard();');
}
export function transpileCppToJs(source) {
    let code = stripCppComments(source);
    code = code
        .replace(/^\s*#include\s*[<"][^>"]+[>"].*$/gm, '')
        .replace(/^\s*#define\s+.*$/gm, '')
        .replace(/\busing\s+namespace\s+std\s*;/g, '');
    // Transform classes & structs first
    code = transformClassOrStruct(code);
    // Normalize std:: prefixes, static scope calls Class::method -> Class.method, and pointer member ->
    code = code.replace(/\bstd::/g, '');
    code = code.replace(/\bstring::npos\b/g, '-1');
    code = code.replace(/([A-Z][A-Za-z0-9_]*)::([A-Za-z_]\w*)/g, '$1.$2');
    code = code.replace(/([A-Za-z_]\w*)\s*->\s*([A-Za-z_]\w*)/g, '$1.$2');
    // Empty brace-list assignment on existing member/var: this.data = {}; -> this.data = [];
    code = code.replace(/(\b(?:this\.)?[A-Za-z_]\w*)\s*=\s*\{\s*\}\s*;/g, '$1 = [];');
    // Normalize .size() and .length() early so vector<int> v(arr.size(), 0) matches cleanly
    code = code
        .replace(/\.size\s*\(\s*\)/g, '.length')
        .replace(/\.length\s*\(\s*\)/g, '.length');
    // Pointer simulation: int* p = &x;
    const pointerTargets = new Map();
    code = code.replace(/\b(?:int|double|float|string|bool|char|auto)\s*\*\s*([A-Za-z_]\w*)\s*=\s*&([A-Za-z_]\w*)\s*;/g, (_m, ptrName, targetName) => {
        pointerTargets.set(ptrName, targetName);
        return `let ${ptrName} = __ptr("${targetName}", () => ${targetName}, (__v) => { ${targetName} = __v; });`;
    });
    for (const ptrName of pointerTargets.keys()) {
        const assignRe = new RegExp(`\\*\\s*${ptrName}\\s*([+\\-*/]?=)\\s*([^;]+);`, 'g');
        code = code.replace(assignRe, (_m, op, rhs) => {
            if (op === '=')
                return `${ptrName}.set(${rhs});`;
            return `${ptrName}.set(${ptrName}.get() ${op[0]} (${rhs}));`;
        });
        const readRe = new RegExp(`\\*\\s*${ptrName}\\b`, 'g');
        code = code.replace(readRe, `${ptrName}.get()`);
    }
    // Address-of &var
    code = code.replace(/(?<![&\w])&([A-Za-z_]\w*)\b/g, '__addr("$1")');
    // Transform cout statements
    code = code.replace(/\bcout\s*<<([\s\S]*?);/g, (_match, expr) => {
        const segments = splitStreamSegments(expr);
        return `__cout(${segments.join(', ')});`;
    });
    // Transform function definitions
    const fnRegex = new RegExp(`(^|\\n)\\s*(${CPP_TYPE_ATOM})\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
    code = code.replace(fnRegex, (_m, prefix, _retType, fnName, params) => {
        if (['if', 'for', 'while', 'switch', 'catch'].includes(fnName))
            return _m;
        return `${prefix}function ${fnName}(${transformParamList(params)}) {`;
    });
    // Range-based for loop
    code = code.replace(new RegExp(`for\\s*\\(\\s*${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)\\s*:\\s*([^)]+)\\)`, 'g'), 'for (let $1 of $2)');
    // 2D vector: vector<vector<int>> dp(r, vector<int>(c, val));
    code = code.replace(/\bvector\s*<\s*vector\s*<[^>]+>\s*>\s+([A-Za-z_]\w*)\s*\(\s*([^,]+)\s*,\s*vector\s*<[^>]+>\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*\)\s*;/g, 'let $1 = Array.from({ length: $2 }, () => new Array($3).fill($4));');
    code = code.replace(/\bvector\s*<\s*vector\s*<[^>]+>\s*>\s+([A-Za-z_]\w*)\s*\(\s*([^)]+)\s*\)\s*;/g, 'let $1 = Array.from({ length: $2 }, () => []);');
    code = code.replace(/\bvector\s*<\s*vector\s*<[^>]+>\s*>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = [];');
    code = code.replace(/\bvector\s*<\s*vector\s*<[^>]+>\s*>\s+([A-Za-z_]\w*)\s*=/g, 'let $1 =');
    // 1D vector declarations
    code = code.replace(/\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = [];');
    code = code.replace(/\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;/g, 'let $1 = new Array($2).fill($3);');
    code = code.replace(/\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*\(\s*([^)]+)\s*\)\s*;/g, 'let $1 = new Array($2).fill(0);');
    code = code.replace(/\b(?:const\s+)?vector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g, 'let $1 = [$2];');
    code = code.replace(/\b(?:const\s+)?vector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*=/g, 'let $1 =');
    // Map, stack, queue, priority_queue, set declarations
    code = code.replace(/\b(?:unordered_map|map)\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = __cppMap();');
    code = code.replace(/\bstack\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = __cppStack();');
    code = code.replace(/\bqueue\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = __cppQueue();');
    code = code.replace(/\bpriority_queue\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = __cppPQ();');
    code = code.replace(/\b(?:unordered_set|set)\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = __cppSet();');
    // Object instantiation: ClassName obj(args); and ClassName obj; (supports inline `{ Class obj(x); }`)
    code = code.replace(/(^|[{;\n]\s*)([A-Z][A-Za-z0-9_]*)\s+([a-z_]\w*)\s*\(([^;]*)\)\s*;/g, '$1let $3 = new $2($4);');
    code = code.replace(/(^|[{;\n]\s*)([A-Z][A-Za-z0-9_]*)\s+([a-z_]\w*)\s*;/g, '$1let $3 = new $2();');
    // Integer declarations with truncation on division
    code = code.replace(/\b(?:const\s+)?(?:unsigned\s+|signed\s+)?(?:long\s+long|long|int|size_t)\s+([A-Za-z_]\w*)\s*=\s*([^;]+);/g, (_m, name, expr) => {
        if (expr.includes('/'))
            return `let ${name} = Math.trunc(${expr});`;
        return `let ${name} = ${expr};`;
    });
    // General primitive declarations
    code = code.replace(/\b(?:const\s+)?(?:unsigned\s+|signed\s+)?(?:long\s+long|long|int|double|float|bool|char|string|auto|size_t)\s+([A-Za-z_]\w*)\s*=/g, 'let $1 =');
    code = code.replace(/\bstring\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = "";');
    code = code.replace(/\b(?:int|long|double|float)\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = 0;');
    code = code.replace(/\bbool\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = false;');
    // Return brace initializer list: return {i, j};
    code = code.replace(/\breturn\s*\{([^}]*)\}\s*;/g, 'return [$1];');
    // Common STL helpers (supporting dotted & indexed containers like this.data, adj[u], grid[0])
    const EXPR_TARGET = '((?:this\\.)?[A-Za-z_]\\w*(?:\\[[^\\]]+\\])*)';
    code = code
        .replace(/\bsort\s*\(\s*([A-Za-z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\)/g, '__sort($1)')
        .replace(/\breverse\s*\(\s*([A-Za-z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\)/g, '$1 = __reverse($1)')
        .replace(/\bswap\s*\(\s*([A-Za-z_]\w*)\[([^\]]+)\]\s*,\s*\1\[([^\]]+)\]\s*\)/g, '([$1[$2], $1[$3]] = [$1[$3], $1[$2]])')
        .replace(/\.push_back\s*\(\s*\{([^}]*)\}\s*\)/g, '.push([$1])')
        .replace(/\.push_back\s*\(/g, '.push(')
        .replace(/\.pop_back\s*\(\s*\)/g, '.pop()')
        .replace(new RegExp(`${EXPR_TARGET}\\.empty\\s*\\(\\s*\\)`, 'g'), '($1.length === 0)')
        .replace(new RegExp(`${EXPR_TARGET}\\.back\\s*\\(\\s*\\)`, 'g'), '$1[$1.length - 1]')
        .replace(new RegExp(`${EXPR_TARGET}\\.front\\s*\\(\\s*\\)`, 'g'), '(typeof $1.front === "function" ? $1.front() : $1[0])')
        .replace(/\bto_string\s*\(/g, 'String(')
        .replace(/\bmax\s*\(/g, 'Math.max(')
        .replace(/\bmin\s*\(/g, 'Math.min(')
        .replace(/\babs\s*\(/g, 'Math.abs(')
        .replace(/\bsqrt\s*\(/g, 'Math.sqrt(')
        .replace(/\bpow\s*\(/g, 'Math.pow(')
        .replace(/\bfloor\s*\(/g, 'Math.floor(')
        .replace(/\bceil\s*\(/g, 'Math.ceil(')
        .replace(/\btolower\s*\(/g, '__tolower(')
        .replace(/\btoupper\s*\(/g, '__toupper(')
        .replace(/\bisalnum\s*\(/g, '__isalnum(')
        .replace(/\bisalpha\s*\(/g, '__isalpha(')
        .replace(/\bisdigit\s*\(/g, '__isdigit(');
    code = injectLoopGuards(code);
    return code;
}
function buildRuntimeHelpers(stdoutLines) {
    let currentLine = '';
    let ops = 0;
    const addrMap = new Map();
    let nextAddr = 0x7ffe10a0;
    const flushLine = () => {
        stdoutLines.push(currentLine);
        currentLine = '';
    };
    const endl = '__CPP_ENDL__';
    const INT_MAX = 2147483647;
    const INT_MIN = -2147483648;
    const __cout = (...args) => {
        for (const arg of args) {
            if (arg === endl) {
                flushLine();
            }
            else if (typeof arg === 'string' && arg.includes('\n')) {
                const parts = arg.split('\n');
                currentLine += parts[0];
                for (let i = 1; i < parts.length; i++) {
                    flushLine();
                    currentLine += parts[i];
                }
            }
            else if (typeof arg === 'boolean') {
                currentLine += arg ? '1' : '0';
            }
            else if (Array.isArray(arg)) {
                currentLine += `[${arg.join(', ')}]`;
            }
            else if (arg &&
                typeof arg === 'object' &&
                '__isCppPtr' in arg &&
                'address' in arg &&
                typeof arg.address === 'string') {
                currentLine += arg.address;
            }
            else {
                currentLine += String(arg);
            }
        }
    };
    const __guard = () => {
        ops++;
        if (ops > 200000) {
            throw new Error('Execution halted: loop exceeded 200,000 iterations.');
        }
    };
    const __addr = (name) => {
        if (!addrMap.has(name)) {
            addrMap.set(name, `0x${nextAddr.toString(16)}`);
            nextAddr += 4;
        }
        return addrMap.get(name);
    };
    const __ptr = (targetName, getter, setter) => ({
        __isCppPtr: true,
        address: __addr(targetName),
        get: getter,
        set: setter,
    });
    const __pushBack = (target, val) => {
        if (Array.isArray(target)) {
            target.push(val);
            return target;
        }
        throw new Error('push_back() requires a vector container.');
    };
    const __sort = (arr) => {
        arr.sort((a, b) => {
            if (Array.isArray(a) && Array.isArray(b)) {
                return Number(a[0]) - Number(b[0]) || Number(a[1]) - Number(b[1]);
            }
            if (typeof a === 'string' && typeof b === 'string')
                return a.localeCompare(b);
            return Number(a) - Number(b);
        });
    };
    const __reverse = (target) => {
        if (typeof target === 'string')
            return target.split('').reverse().join('');
        if (Array.isArray(target))
            return [...target].reverse();
        return target;
    };
    const __tolower = (ch) => String(ch).toLowerCase();
    const __toupper = (ch) => String(ch).toUpperCase();
    const __isalnum = (ch) => /^[a-z0-9]$/i.test(String(ch));
    const __isalpha = (ch) => /^[a-z]$/i.test(String(ch));
    const __isdigit = (ch) => /^[0-9]$/.test(String(ch));
    const __cppMap = () => {
        const store = Object.create(null);
        return new Proxy(store, {
            get(target, prop) {
                if (prop === 'count') {
                    return (key) => Object.prototype.hasOwnProperty.call(target, String(key)) ? 1 : 0;
                }
                if (prop === 'length' || prop === 'size')
                    return Object.keys(target).length;
                if (prop === 'find') {
                    return (key) => Object.prototype.hasOwnProperty.call(target, String(key)) ? String(key) : '__END__';
                }
                if (prop === 'end')
                    return () => '__END__';
                if (prop === 'erase') {
                    return (key) => {
                        delete target[String(key)];
                    };
                }
                return target[String(prop)];
            },
            set(target, prop, value) {
                target[String(prop)] = value;
                return true;
            },
        });
    };
    const __cppStack = () => {
        const items = [];
        return {
            push: (v) => items.push(v),
            pop: () => items.pop(),
            top: () => items[items.length - 1],
            get length() {
                return items.length;
            },
        };
    };
    const __cppQueue = () => {
        const items = [];
        return {
            push: (v) => items.push(v),
            pop: () => items.shift(),
            front: () => items[0],
            get length() {
                return items.length;
            },
        };
    };
    const __cppPQ = () => {
        const items = [];
        return {
            push: (v) => {
                items.push(v);
                items.sort((a, b) => a - b);
            },
            pop: () => items.pop(),
            top: () => items[items.length - 1],
            get length() {
                return items.length;
            },
        };
    };
    const __cppSet = () => {
        const s = new Set();
        return {
            insert: (v) => s.add(v),
            erase: (v) => s.delete(v),
            count: (v) => (s.has(v) ? 1 : 0),
            get length() {
                return s.size;
            },
        };
    };
    return {
        endl,
        INT_MAX,
        INT_MIN,
        __cout,
        __guard,
        __addr,
        __ptr,
        __pushBack,
        __sort,
        __reverse,
        __tolower,
        __toupper,
        __isalnum,
        __isalpha,
        __isdigit,
        __cppMap,
        __cppStack,
        __cppQueue,
        __cppPQ,
        __cppSet,
        flushRemaining: () => {
            if (currentLine.length > 0)
                flushLine();
        },
    };
}
const RUNTIME_PARAM_NAMES = [
    'endl',
    'INT_MAX',
    'INT_MIN',
    '__cout',
    '__guard',
    '__addr',
    '__ptr',
    '__pushBack',
    '__sort',
    '__reverse',
    '__tolower',
    '__toupper',
    '__isalnum',
    '__isalpha',
    '__isdigit',
    '__cppMap',
    '__cppStack',
    '__cppQueue',
    '__cppPQ',
    '__cppSet',
];
function runtimeArgs(rt) {
    return RUNTIME_PARAM_NAMES.map((k) => rt[k]);
}
export function runCppCode(source) {
    const start = performance.now();
    const stdout = [];
    try {
        const jsBody = transpileCppToJs(source);
        const rt = buildRuntimeHelpers(stdout);
        const wrapped = `
      "use strict";
      ${jsBody}
      if (typeof main === 'function') {
        main();
      }
    `;
        const fn = new Function(...RUNTIME_PARAM_NAMES, wrapped);
        fn(...runtimeArgs(rt));
        rt.flushRemaining();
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
export function runCppProblemTests(source, functionName, testCases) {
    const start = performance.now();
    const stdout = [];
    try {
        const jsBody = transpileCppToJs(source);
        const rt = buildRuntimeHelpers(stdout);
        const wrapped = `
      "use strict";
      ${jsBody}
      if (typeof ${functionName} !== 'function') {
        throw new Error('Function "${functionName}" was not found. Keep the expected function signature.');
      }
      return ${functionName};
    `;
        const factory = new Function(...RUNTIME_PARAM_NAMES, wrapped);
        const userFn = factory(...runtimeArgs(rt));
        const results = testCases.map((tc) => {
            try {
                const clonedArgs = tc.args.map((arg) => structuredClone(arg));
                const actual = userFn(...clonedArgs);
                const passed = deepEqual(actual, tc.expected);
                return {
                    id: tc.id,
                    inputLabel: tc.inputLabel,
                    expected: formatValue(tc.expected),
                    actual: formatValue(actual),
                    passed,
                };
            }
            catch (err) {
                return {
                    id: tc.id,
                    inputLabel: tc.inputLabel,
                    expected: formatValue(tc.expected),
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
