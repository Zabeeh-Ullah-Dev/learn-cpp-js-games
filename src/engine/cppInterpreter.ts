import type { ExecutionResult, ProblemRunResult, ProblemTestCase, TestCaseResult } from '../types';

function formatValue(val: unknown): string {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'string') return JSON.stringify(val);
  if (Array.isArray(val)) return JSON.stringify(val);
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a as Record<string, unknown>);
    const kb = Object.keys(b as Record<string, unknown>);
    if (ka.length !== kb.length) return false;
    return ka.every((k) =>
      deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    );
  }
  return false;
}

/**
 * Split an expression by top-level `<<` stream operators outside strings and parens.
 */
function splitStreamSegments(expr: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let inString: '"' | "'" | null = null;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    const prev = i > 0 ? expr[i - 1] : '';

    if (inString) {
      current += ch;
      if (ch === inString && prev !== '\\') {
        inString = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      current += ch;
      continue;
    }

    if (ch === '(' || ch === '[' || ch === '{') depth++;
    if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);

    if (depth === 0 && ch === '<' && expr[i + 1] === '<') {
      parts.push(current.trim());
      current = '';
      i++;
      continue;
    }

    current += ch;
  }

  if (current.trim().length > 0) {
    parts.push(current.trim());
  }
  return parts;
}

function stripCppComments(source: string): string {
  let out = '';
  let inString: '"' | "'" | null = null;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    const prev = i > 0 ? source[i - 1] : '';

    if (inString) {
      out += ch;
      if (ch === inString && prev !== '\\') inString = null;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = ch;
      out += ch;
      continue;
    }

    if (ch === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i++;
      out += '\n';
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i++;
      continue;
    }

    out += ch;
  }
  return out;
}

const CPP_TYPE_ATOM =
  '(?:(?:const|unsigned|signed|static|inline)\\s+)*(?:std::)?(?:long\\s+long|long|int|double|float|bool|char|string|auto|void|size_t|vector\\s*<[^>{}]+>|unordered_map\\s*<[^>{}]+>|map\\s*<[^>{}]+>|stack\\s*<[^>{}]+>|set\\s*<[^>{}]+>)\\s*(?:&|\\*)?';

function transformParamList(paramList: string): string {
  if (!paramList.trim()) return '';
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of paramList) {
    if (ch === '<' || ch === '(') depth++;
    else if (ch === '>' || ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());

  return parts
    .map((p) => {
      const cleaned = p.replace(/=\s*[^,]+$/, '').trim();
      const tokens = cleaned.split(/\s+/);
      const last = tokens[tokens.length - 1] ?? '';
      return last.replace(/^[&*]+/, '').replace(/\[\]$/, '');
    })
    .filter(Boolean)
    .join(', ');
}

function transformClassOrStruct(code: string): string {
  // Convert simple C++ struct/class blocks to JS classes
  const classRegex = /(struct|class)\s+([A-Za-z_]\w*)\s*\{([\s\S]*?)\};/g;
  return code.replace(classRegex, (_match, _kind, name: string, body: string) => {
    const cleanedBody = body.replace(/\b(public|private|protected)\s*:/g, '');
    const lines = cleanedBody.split('\n');
    const outLines: string[] = [];

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      // Constructor: ClassName(params) : a(x), b(y) { ... } or ClassName(params) {
      const ctorMatch = trimmed.match(
        new RegExp(`^${name}\\s*\\(([^)]*)\\)\\s*(?::\\s*([^{]+))?\\s*\\{(.*)$`)
      );
      if (ctorMatch) {
        const params = transformParamList(ctorMatch[1]);
        const initList = ctorMatch[2] ? ctorMatch[2].trim() : '';
        const rest = ctorMatch[3] ?? '';
        let inits = '';
        if (initList) {
          inits = initList
            .split(',')
            .map((item) => {
              const m = item.trim().match(/^([A-Za-z_]\w*)\s*\((.+)\)$/);
              return m ? `this.${m[1]} = ${m[2]};` : '';
            })
            .filter(Boolean)
            .join(' ');
        }
        outLines.push(`constructor(${params}) { ${inits} ${rest}`);
        continue;
      }

      // Method declaration: ReturnType methodName(params) [const] {
      const methodMatch = trimmed.match(
        new RegExp(`^${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(?:const\\s*)?\\{(.*)$`)
      );
      if (methodMatch) {
        const methodName = methodMatch[1];
        const params = transformParamList(methodMatch[2]);
        const rest = methodMatch[3] ?? '';
        outLines.push(`${methodName}(${params}) { ${rest}`);
        continue;
      }

      // Field declaration: int health = 100; or string name;
      const fieldMatch = trimmed.match(
        new RegExp(`^${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)(?:\\s*=\\s*([^;]+))?;$`)
      );
      if (fieldMatch) {
        const fieldName = fieldMatch[1];
        const initVal = fieldMatch[2] ? fieldMatch[2].trim() : 'undefined';
        outLines.push(`${fieldName} = ${initVal};`);
        continue;
      }

      outLines.push(rawLine);
    }

    // Rewrite bare field references inside class methods? We rely on explicit `this.` or keep simple fields.
    return `class ${name} {\n${outLines.join('\n')}\n}`;
  });
}

function injectLoopGuards(jsCode: string): string {
  return jsCode
    .replace(/\b(for\s*\([^)]*\)\s*\{)/g, '$1 __guard();')
    .replace(/\b(while\s*\([^)]*\)\s*\{)/g, '$1 __guard();');
}

/**
 * Transpiles educational & algorithmic C++17 subsets into executable JavaScript
 * backed by an STL runtime shim.
 */
export function transpileCppToJs(source: string): string {
  let code = stripCppComments(source);

  // Remove preprocessor directives and using namespace std
  code = code
    .replace(/^\s*#include\s*[<"][^>"]+[>"].*$/gm, '')
    .replace(/^\s*#define\s+.*$/gm, '')
    .replace(/\busing\s+namespace\s+std\s*;/g, '');

  // Transform simple classes/structs
  code = transformClassOrStruct(code);

  // Normalize std:: prefixes
  code = code.replace(/\bstd::/g, '');

  // Handle simple pointer simulation: `int* p = &x;` and `*p = val;` and `*p` reads
  // Collect pointer variable names mapped to their target identifier
  const pointerTargets = new Map<string, string>();
  code = code.replace(
    /\b(?:int|double|float|string|bool|char|auto)\s*\*\s*([A-Za-z_]\w*)\s*=\s*&([A-Za-z_]\w*)\s*;/g,
    (_m, ptrName: string, targetName: string) => {
      pointerTargets.set(ptrName, targetName);
      return `let ${ptrName} = __ptr("${targetName}", () => ${targetName}, (__v) => { ${targetName} = __v; });`;
    }
  );

  // Rewrite dereference writes (*ptr = expr) and reads (*ptr)
  for (const ptrName of pointerTargets.keys()) {
    const assignRe = new RegExp(`\\*\\s*${ptrName}\\s*([+\\-*/]?=)\\s*([^;]+);`, 'g');
    code = code.replace(assignRe, (_m, op: string, rhs: string) => {
      if (op === '=') return `${ptrName}.set(${rhs});`;
      const baseOp = op[0];
      return `${ptrName}.set(${ptrName}.get() ${baseOp} (${rhs}));`;
    });
    const readRe = new RegExp(`\\*\\s*${ptrName}\\b`, 'g');
    code = code.replace(readRe, `${ptrName}.get()`);
  }

  // Convert address-of `&var` inside cout or expressions (when not && or bitwise inside parens)
  code = code.replace(/(?<![&\w])&([A-Za-z_]\w*)\b/g, '__addr("$1")');

  // Transform cout statements (handling multi-line or single-line cout << ... ;)
  code = code.replace(/\bcout\s*<<([\s\S]*?);/g, (_match, expr: string) => {
    const segments = splitStreamSegments(expr);
    return `__cout(${segments.join(', ')});`;
  });

  // Transform function definitions (top-level or nested)
  // Match: ReturnType funcName(params) {
  const fnRegex = new RegExp(
    `(^|\\n)\\s*(${CPP_TYPE_ATOM})\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`,
    'g'
  );
  code = code.replace(fnRegex, (_m, prefix: string, _retType: string, fnName: string, params: string) => {
    if (['if', 'for', 'while', 'switch', 'catch'].includes(fnName)) {
      return _m;
    }
    return `${prefix}function ${fnName}(${transformParamList(params)}) {`;
  });

  // Range-based for loop: for (auto x : vec) or for (int& x : vec)
  code = code.replace(
    new RegExp(`for\\s*\\(\\s*${CPP_TYPE_ATOM}\\s+([A-Za-z_]\\w*)\\s*:\\s*([^)]+)\\)`, 'g'),
    'for (let $1 of $2)'
  );

  // Container declarations without initializer:
  // vector<int> v; -> let v = [];
  code = code.replace(
    /\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g,
    'let $1 = [];'
  );
  // vector<int> v(n, val); -> let v = new Array(n).fill(val);
  code = code.replace(
    /\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)\s*;/g,
    'let $1 = new Array($2).fill($3);'
  );
  // vector<int> v(n); -> let v = new Array(n).fill(0);
  code = code.replace(
    /\bvector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*\(\s*([^)]+)\s*\)\s*;/g,
    'let $1 = new Array($2).fill(0);'
  );
  // vector<int> v = {1, 2, 3}; -> let v = [1, 2, 3];
  code = code.replace(
    /\b(?:const\s+)?vector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g,
    'let $1 = [$2];'
  );
  // vector<int> v = expr;
  code = code.replace(
    /\b(?:const\s+)?vector\s*<[^>]+>\s+([A-Za-z_]\w*)\s*=/g,
    'let $1 ='
  );

  // unordered_map / map declarations -> __cppMap()
  code = code.replace(
    /\b(?:unordered_map|map)\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g,
    'let $1 = __cppMap();'
  );

  // stack declarations -> __cppStack()
  code = code.replace(
    /\bstack\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g,
    'let $1 = __cppStack();'
  );

  // set declarations -> __cppSet()
  code = code.replace(
    /\b(?:unordered_set|set)\s*<[^>]+>\s+([A-Za-z_]\w*)\s*;/g,
    'let $1 = __cppSet();'
  );

  // Class object instantiation: ClassName obj(args); -> let obj = new ClassName(args);
  code = code.replace(
    /(^|[;\n]\s*)([A-Z][A-Za-z0-9_]*)\s+([a-z_]\w*)\s*\(([^;]*)\)\s*;/g,
    '$1let $3 = new $2($4);'
  );

  // Integer variable declarations with division truncation: int mid = (l + r) / 2;
  code = code.replace(
    /\b(?:const\s+)?(?:unsigned\s+|signed\s+)?(?:long\s+long|long|int|size_t)\s+([A-Za-z_]\w*)\s*=\s*([^;]+);/g,
    (_m, name: string, expr: string) => {
      if (expr.includes('/')) {
        return `let ${name} = Math.trunc(${expr});`;
      }
      return `let ${name} = ${expr};`;
    }
  );

  // Remaining primitive / string / auto declarations (including inside `for (int i = 0; ...)`)
  code = code.replace(
    /\b(?:const\s+)?(?:unsigned\s+|signed\s+)?(?:long\s+long|long|int|double|float|bool|char|string|auto|size_t)\s+([A-Za-z_]\w*)\s*=/g,
    'let $1 ='
  );

  // Uninitialized primitive/string declarations: string res; -> let res = ""; int x; -> let x = 0;
  code = code.replace(/\bstring\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = "";');
  code = code.replace(/\b(?:int|long|double|float)\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = 0;');
  code = code.replace(/\bbool\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = false;');

  // Return brace initializer list: return {i, j}; -> return [i, j];
  code = code.replace(/\breturn\s*\{([^}]*)\}\s*;/g, 'return [$1];');

  // Common C++ STL calls
  code = code
    .replace(/\bsort\s*\(\s*([A-Za-z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\)/g, '__sort($1)')
    .replace(/\breverse\s*\(\s*([A-Za-z_]\w*)\.begin\(\)\s*,\s*\1\.end\(\)\s*\)/g, '$1 = __reverse($1)')
    .replace(/\bswap\s*\(\s*([A-Za-z_]\w*)\[([^\]]+)\]\s*,\s*\1\[([^\]]+)\]\s*\)/g, '([$1[$2], $1[$3]] = [$1[$3], $1[$2]])')
    .replace(/\b([A-Za-z_]\w*)\.push_back\s*\(/g, '__pushBack($1, ')
    .replace(/\b([A-Za-z_]\w*)\.pop_back\s*\(\s*\)/g, '$1.pop()')
    .replace(/\b([A-Za-z_]\w*)\.size\s*\(\s*\)/g, '$1.length')
    .replace(/\b([A-Za-z_]\w*)\.length\s*\(\s*\)/g, '$1.length')
    .replace(/\b([A-Za-z_]\w*)\.empty\s*\(\s*\)/g, '($1.length === 0)')
    .replace(/\b([A-Za-z_]\w*)\.back\s*\(\s*\)/g, '$1[$1.length - 1]')
    .replace(/\b([A-Za-z_]\w*)\.front\s*\(\s*\)/g, '$1[0]')
    .replace(/\bto_string\s*\(/g, 'String(')
    .replace(/\bmax\s*\(/g, 'Math.max(')
    .replace(/\bmin\s*\(/g, 'Math.min(')
    .replace(/\babs\s*\(/g, 'Math.abs(')
    .replace(/\btolower\s*\(/g, '__tolower(')
    .replace(/\bisalnum\s*\(/g, '__isalnum(');

  // Fix string push_back edge case (`res += ch` when target is string via helper)
  // Handle `__pushBack(s, ch)` for both Array and string (if array mutate; for string advise += or handle)
  code = injectLoopGuards(code);
  return code;
}

function buildRuntimeHelpers(stdoutLines: string[]) {
  let currentLine = '';
  let ops = 0;
  const addrMap = new Map<string, string>();
  let nextAddr = 0x7ffe10a0;

  const flushLine = () => {
    stdoutLines.push(currentLine);
    currentLine = '';
  };

  const endl = '__CPP_ENDL__';

  const __cout = (...args: unknown[]) => {
    for (const arg of args) {
      if (arg === endl) {
        flushLine();
      } else if (typeof arg === 'string' && arg.includes('\n')) {
        const parts = arg.split('\n');
        currentLine += parts[0];
        for (let i = 1; i < parts.length; i++) {
          flushLine();
          currentLine += parts[i];
        }
      } else if (typeof arg === 'boolean') {
        currentLine += arg ? '1' : '0';
      } else if (Array.isArray(arg)) {
        currentLine += `[${arg.join(', ')}]`;
      } else if (arg && typeof arg === 'object' && '__isCppPtr' in arg) {
        currentLine += (arg as { address: string }).address;
      } else {
        currentLine += String(arg);
      }
    }
  };

  const __guard = () => {
    ops++;
    if (ops > 150000) {
      throw new Error('Execution halted: loop exceeded 150,000 iterations.');
    }
  };

  const __addr = (name: string) => {
    if (!addrMap.has(name)) {
      addrMap.set(name, `0x${nextAddr.toString(16)}`);
      nextAddr += 4;
    }
    return addrMap.get(name)!;
  };

  const __ptr = <T,>(targetName: string, getter: () => T, setter: (v: T) => void) => ({
    __isCppPtr: true,
    address: __addr(targetName),
    get: getter,
    set: setter,
  });

  const __pushBack = (target: unknown, val: unknown) => {
    if (Array.isArray(target)) {
      target.push(val);
      return target;
    }
    throw new Error('push_back() requires a vector container.');
  };

  const __sort = (arr: unknown[]) => {
    arr.sort((a, b) => (Number(a) > Number(b) ? 1 : Number(a) < Number(b) ? -1 : 0));
  };

  const __reverse = (target: unknown) => {
    if (typeof target === 'string') return target.split('').reverse().join('');
    if (Array.isArray(target)) return [...target].reverse();
    return target;
  };

  const __tolower = (ch: string) => String(ch).toLowerCase();
  const __isalnum = (ch: string) => /^[a-z0-9]$/i.test(String(ch));

  const __cppMap = () => {
    const store: Record<string, unknown> = Object.create(null);
    return new Proxy(store, {
      get(target, prop) {
        if (prop === 'count') {
          return (key: string | number) => (Object.prototype.hasOwnProperty.call(target, String(key)) ? 1 : 0);
        }
        if (prop === 'length' || prop === 'size') {
          return Object.keys(target).length;
        }
        if (prop === 'find') {
          return (key: string | number) =>
            Object.prototype.hasOwnProperty.call(target, String(key)) ? String(key) : '__END__';
        }
        if (prop === 'end') {
          return () => '__END__';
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
    const items: unknown[] = [];
    return {
      push: (v: unknown) => items.push(v),
      pop: () => items.pop(),
      top: () => items[items.length - 1],
      get length() {
        return items.length;
      },
    };
  };

  const __cppSet = () => {
    const s = new Set<unknown>();
    return {
      insert: (v: unknown) => s.add(v),
      count: (v: unknown) => (s.has(v) ? 1 : 0),
      get length() {
        return s.size;
      },
    };
  };

  return {
    endl,
    __cout,
    __guard,
    __addr,
    __ptr,
    __pushBack,
    __sort,
    __reverse,
    __tolower,
    __isalnum,
    __cppMap,
    __cppStack,
    __cppSet,
    flushRemaining: () => {
      if (currentLine.length > 0) flushLine();
    },
  };
}

export function runCppCode(source: string): ExecutionResult {
  const start = performance.now();
  const stdout: string[] = [];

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

    const fn = new Function(
      'endl',
      '__cout',
      '__guard',
      '__addr',
      '__ptr',
      '__pushBack',
      '__sort',
      '__reverse',
      '__tolower',
      '__isalnum',
      '__cppMap',
      '__cppStack',
      '__cppSet',
      wrapped
    );

    fn(
      rt.endl,
      rt.__cout,
      rt.__guard,
      rt.__addr,
      rt.__ptr,
      rt.__pushBack,
      rt.__sort,
      rt.__reverse,
      rt.__tolower,
      rt.__isalnum,
      rt.__cppMap,
      rt.__cppStack,
      rt.__cppSet
    );

    rt.flushRemaining();
    return {
      stdout,
      error: null,
      durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
    };
  } catch (err) {
    return {
      stdout,
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
    };
  }
}

export function runCppProblemTests(
  source: string,
  functionName: string,
  testCases: ProblemTestCase[]
): ProblemRunResult {
  const start = performance.now();
  const stdout: string[] = [];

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

    const factory = new Function(
      'endl',
      '__cout',
      '__guard',
      '__addr',
      '__ptr',
      '__pushBack',
      '__sort',
      '__reverse',
      '__tolower',
      '__isalnum',
      '__cppMap',
      '__cppStack',
      '__cppSet',
      wrapped
    );

    const userFn = factory(
      rt.endl,
      rt.__cout,
      rt.__guard,
      rt.__addr,
      rt.__ptr,
      rt.__pushBack,
      rt.__sort,
      rt.__reverse,
      rt.__tolower,
      rt.__isalnum,
      rt.__cppMap,
      rt.__cppStack,
      rt.__cppSet
    ) as (...args: unknown[]) => unknown;

    const results: TestCaseResult[] = testCases.map((tc) => {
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
      } catch (err) {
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
  } catch (err) {
    return {
      results: [],
      allPassed: false,
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
    };
  }
}
