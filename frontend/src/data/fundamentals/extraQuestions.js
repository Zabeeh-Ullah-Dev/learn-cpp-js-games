export const FUNDAMENTALS_EXTRA_QUESTIONS = {
    'fund-01-intro': {
        mcqs: [
            {
                id: 'fund-01-q4',
                question: 'Which phase of a compiler checks that variable types and expressions obey language grammar before producing machine code?',
                options: ['Garbage collection', 'Parsing & Semantic Analysis', 'OS Scheduling', 'Disk Paging'],
                correctIndex: 1,
                explanation: 'Compilers parse tokens into an AST and run semantic/type checks before code generation.',
            },
            {
                id: 'fund-01-q5',
                question: 'What is the main advantage of a JIT (Just-In-Time) compiler inside modern JavaScript engines like V8?',
                options: [
                    'It compiles frequently executed hot functions to native machine code at runtime',
                    'It eliminates RAM usage completely',
                    'It converts JavaScript into C++ header files on disk',
                    'It prevents all syntax errors automatically',
                ],
                correctIndex: 0,
                explanation: 'JIT compilers profile hot code paths and optimize them to native instructions while keeping fast startup.',
            },
            {
                id: 'fund-01-q6',
                question: 'Which memory region grows dynamically when creating large objects or vectors at runtime?',
                options: ['CPU Register File', 'The Heap', 'Program Counter', 'Instruction Cache'],
                correctIndex: 1,
                explanation: 'The Heap serves dynamic allocations whose sizes or lifetimes are determined at runtime.',
            },
        ],
        exercises: [
            {
                id: 'fund-01-ex4',
                level: 'Short',
                title: 'Binary Representation Length',
                prompt: 'Given positive integer n = 19, print how many binary bits are required to represent it.',
                expectedOutput: '5',
                hint: 'Repeatedly divide n by 2 (or right-shift n >>= 1) until n becomes 0 and count the steps.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 19, bits = 0;
    while (n > 0) { bits++; n >>= 1; }
    cout << bits << "\\n";
    return 0;
}`,
                jsSolution: `let n = 19, bits = 0;
while (n > 0) { bits++; n >>= 1; }
console.log(bits);`,
                complexity: 'Time: O(log n) | Space: O(1)',
            },
            {
                id: 'fund-01-ex5',
                level: 'Intermediate',
                title: 'Execution Time Estimator',
                prompt: 'If a CPU executes 10^8 simple operations per second, print how many milliseconds 25,000,000 operations take.',
                expectedOutput: '250 ms',
                hint: 'Multiply (ops / 1e8) by 1000 to convert seconds into milliseconds.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    double ops = 25000000.0;
    double ms = (ops / 1e8) * 1000.0;
    cout << ms << " ms\\n";
    return 0;
}`,
                jsSolution: `const ops = 25_000_000;
const ms = (ops / 1e8) * 1000;
console.log(\`\${ms} ms\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'fund-02-variables': {
        mcqs: [
            {
                id: 'fund-02-q4',
                question: 'Why does `0.1 + 0.2 === 0.3` evaluate to `false` in IEEE 754 floating-point arithmetic?',
                options: [
                    'JavaScript rounds all floats down',
                    '0.1 and 0.2 are repeating fractions in base-2 binary representation',
                    'The + operator converts floats to strings',
                    'Numbers cannot be compared with ===',
                ],
                correctIndex: 1,
                explanation: 'Binary floating-point approximates 0.1 and 0.2 with tiny representation errors (~0.30000000000000004).',
            },
            {
                id: 'fund-02-q5',
                question: 'In C++, what happens if you read a local uninitialized `int x;` before assigning it?',
                options: ['It is guaranteed to be 0', 'Undefined behavior (indeterminate garbage value)', 'It defaults to -1', 'It throws a runtime exception'],
                correctIndex: 1,
                explanation: 'Local automatic variables in C++ are not zero-initialized by default; always initialize them explicitly.',
            },
            {
                id: 'fund-02-q6',
                question: 'What does `typeof null` return in JavaScript (a famous historical quirk)?',
                options: ['"null"', '"undefined"', '"object"', '"boolean"'],
                correctIndex: 2,
                explanation: 'Due to a legacy type-tag bit in early JS, `typeof null` returns `"object"`; check `val === null` directly.',
            },
        ],
        exercises: [
            {
                id: 'fund-02-ex4',
                level: 'Short',
                title: 'ASCII Offset Character Shift',
                prompt: 'Shift lowercase character `\'c\'` forward by 4 positions in the alphabet using integer character arithmetic.',
                expectedOutput: 'g',
                hint: 'Add 4 to the char value in C++ or use charCodeAt / String.fromCharCode in JS.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    char ch = 'c';
    char shifted = static_cast<char>(ch + 4);
    cout << shifted << "\\n";
    return 0;
}`,
                jsSolution: `const ch = 'c';
console.log(String.fromCharCode(ch.charCodeAt(0) + 4));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-02-ex5',
                level: 'Intermediate',
                title: 'Exact Currency Addition in Cents',
                prompt: 'Add prices $19.99 and $5.01 using integer cents to avoid floating-point drift and print "$25.00".',
                expectedOutput: '$25.00',
                hint: 'Store 1999 + 501 = 2500 cents, then format dollars = cents / 100 and rem = cents % 100.',
                cppSolution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    long long cents = 1999 + 501;
    cout << "$" << cents / 100 << "." << setw(2) << setfill('0') << cents % 100 << "\\n";
    return 0;
}`,
                jsSolution: `const cents = 1999 + 501;
const dollars = Math.floor(cents / 100);
const rem = String(cents % 100).padStart(2, '0');
console.log(\`$\${dollars}.\${rem}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'fund-03-operators': {
        mcqs: [
            {
                id: 'fund-03-q4',
                question: 'What is the difference between pre-increment `++i` and post-increment `i++` inside an expression?',
                options: [
                    'There is no difference in any expression',
                    '`++i` increments first and yields the new value; `i++` yields the old value before incrementing',
                    '`i++` increments by 2',
                    '`++i` only works on floating-point numbers',
                ],
                correctIndex: 1,
                explanation: 'Pre-increment updates before evaluating; post-increment returns a copy of the prior value.',
            },
            {
                id: 'fund-03-q5',
                question: 'In JavaScript, what does the nullish coalescing operator `0 ?? 42` evaluate to?',
                options: ['42', '0', 'false', 'undefined'],
                correctIndex: 1,
                explanation: '`??` only falls back when the left side is `null` or `undefined`, preserving valid falsy values like `0` or `""`.',
            },
            {
                id: 'fund-03-q6',
                question: 'What does `x & (x - 1)` accomplish for any positive integer `x`?',
                options: [
                    'Doubles x',
                    'Clears the lowest set (rightmost 1) bit of x',
                    'Sets all bits of x to 1',
                    'Reverses all bits of x',
                ],
                correctIndex: 1,
                explanation: 'Brian Kernighan’s trick clears the rightmost 1-bit in O(1), useful for counting set bits and power-of-2 checks.',
            },
        ],
        exercises: [
            {
                id: 'fund-03-ex4',
                level: 'Short',
                title: 'Count Set Bits (Popcount)',
                prompt: 'Count how many 1-bits appear in the binary form of n = 29 (11101_2).',
                expectedOutput: '4',
                hint: 'Loop while n > 0 doing n &= (n - 1) and incrementing a counter.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 29, cnt = 0;
    while (n > 0) { n &= (n - 1); cnt++; }
    cout << cnt << "\\n";
    return 0;
}`,
                jsSolution: `let n = 29, cnt = 0;
while (n > 0) { n &= (n - 1); cnt++; }
console.log(cnt);`,
                complexity: 'Time: O(set bits) | Space: O(1)',
            },
            {
                id: 'fund-03-ex5',
                level: 'Intermediate',
                title: 'Safe Modulo for Negative Numbers',
                prompt: 'Compute the positive mathematical modulo of `-3 mod 7` so the result lies strictly in `[0, 6]`.',
                expectedOutput: '4',
                hint: 'Use `((a % m) + m) % m` to normalize negative remainders.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int a = -3, m = 7;
    cout << ((a % m) + m) % m << "\\n";
    return 0;
}`,
                jsSolution: `const a = -3, m = 7;
console.log(((a % m) + m) % m);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'fund-04-io': {
        mcqs: [
            {
                id: 'fund-04-q4',
                question: 'Which standard stream is best suited for printing diagnostic warnings without corrupting piped stdout data?',
                options: ['stdin', 'stdout', 'stderr (std::cerr / console.error)', 'stdlog'],
                correctIndex: 2,
                explanation: 'Writing diagnostics to stderr keeps stdout clean for machine-readable output and shell pipes.',
            },
            {
                id: 'fund-04-q5',
                question: 'Why does `getline(cin, name)` return an empty string right after `cin >> age;`?',
                options: [
                    'getline cannot read alphabetic characters',
                    '`cin >> age` leaves the trailing newline `\\n` in the input buffer, which getline immediately consumes',
                    'age overwrites name in memory',
                    'cin closes automatically after reading an int',
                ],
                correctIndex: 1,
                explanation: 'Call `cin.ignore(numeric_limits<streamsize>::max(), \'\\n\')` or `cin >> ws` before `getline`.',
            },
            {
                id: 'fund-04-q6',
                question: 'What does `JSON.stringify({ id: 7, ok: true })` output in JavaScript?',
                options: ['[object Object]', '{"id":7,"ok":true}', '{id: 7, ok: true}', 'undefined'],
                correctIndex: 1,
                explanation: 'JSON.stringify serializes plain objects into standardized JSON text for logging, storage, or APIs.',
            },
        ],
        exercises: [
            {
                id: 'fund-04-ex4',
                level: 'Short',
                title: 'Zero-Padded Digital Clock Format',
                prompt: 'Format hours = 9, minutes = 5, seconds = 3 as `09:05:03`.',
                expectedOutput: '09:05:03',
                hint: 'Use `setw(2) << setfill(\'0\')` in C++ or `.padStart(2, "0")` in JS.',
                cppSolution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    int h = 9, m = 5, s = 3;
    cout << setfill('0') << setw(2) << h << ":" << setw(2) << m << ":" << setw(2) << s << "\\n";
    return 0;
}`,
                jsSolution: `const pad = (v) => String(v).padStart(2, '0');
console.log(\`\${pad(9)}:\${pad(5)}:\${pad(3)}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-04-ex5',
                level: 'Intermediate',
                title: 'CSV Row Field Extractor',
                prompt: 'Split the CSV line `"alice,28,engineer"` by commas and print `Name=alice | Role=engineer`.',
                expectedOutput: 'Name=alice | Role=engineer',
                hint: 'Use `getline(ss, token, \',\')` in C++ or `.split(",")` in JS.',
                cppSolution: `#include <iostream>
#include <sstream>
#include <vector>
#include <string>
using namespace std;
int main() {
    stringstream ss("alice,28,engineer");
    vector<string> cols; string tok;
    while (getline(ss, tok, ',')) cols.push_back(tok);
    cout << "Name=" << cols[0] << " | Role=" << cols[2] << "\\n";
    return 0;
}`,
                jsSolution: `const [name, , role] = "alice,28,engineer".split(',');
console.log(\`Name=\${name} | Role=\${role}\`);`,
                complexity: 'Time: O(L) | Space: O(L)',
            },
        ],
    },
    'fund-05-conditionals': {
        mcqs: [
            {
                id: 'fund-05-q4',
                question: 'Which JavaScript values are considered "falsy" in an `if (val)` condition?',
                options: [
                    'Only `false` and `null`',
                    '`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN`',
                    'Empty arrays `[]` and empty objects `{}`',
                    'Negative numbers like `-1`',
                ],
                correctIndex: 1,
                explanation: 'Notably, `[]` and `{}` are truthy in JavaScript; only those 8 specific values are falsy.',
            },
            {
                id: 'fund-05-q5',
                question: 'By De Morgan’s Law, `!(a && b)` is logically equivalent to which expression?',
                options: ['!a && !b', '!a || !b', 'a || !b', '!(a || b)'],
                correctIndex: 1,
                explanation: 'Negating a conjunction distributes the NOT and flips `&&` to `||`.',
            },
            {
                id: 'fund-05-q6',
                question: 'Why should `===` be preferred over `==` in JavaScript conditionals?',
                options: [
                    '`===` avoids surprising implicit type coercion like `"0" == false` being true',
                    '`==` does not work on numbers',
                    '`===` converts strings to lowercase automatically',
                    '`==` is deprecated and throws a SyntaxError',
                ],
                correctIndex: 0,
                explanation: 'Strict equality `===` checks both type and value without implicit coercion rules.',
            },
        ],
        exercises: [
            {
                id: 'fund-05-ex4',
                level: 'Short',
                title: 'HTTP Status Category Classifier',
                prompt: 'Given HTTP status code `404`, classify it as `Success` (2xx), `Redirect` (3xx), `Client Error` (4xx), or `Server Error` (5xx).',
                expectedOutput: 'Client Error',
                hint: 'Switch on `Math.floor(code / 100)` or use range checks.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
string statusGroup(int code) {
    switch (code / 100) {
        case 2: return "Success";
        case 3: return "Redirect";
        case 4: return "Client Error";
        case 5: return "Server Error";
        default: return "Other";
    }
}
int main() { cout << statusGroup(404) << "\\n"; return 0; }`,
                jsSolution: `function statusGroup(code) {
  switch (Math.floor(code / 100)) {
    case 2: return "Success";
    case 3: return "Redirect";
    case 4: return "Client Error";
    case 5: return "Server Error";
    default: return "Other";
  }
}
console.log(statusGroup(404));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-05-ex5',
                level: 'Intermediate',
                title: 'Progressive Tax Bracket Calculator',
                prompt: 'Tax income = 65000 at 0% on first 10k, 10% on 10k–40k, and 20% above 40k. Print total tax.',
                expectedOutput: '8000',
                hint: 'Compute each bracket slice cleanly: 0 + 30000*0.10 + 25000*0.20 = 8000.',
                cppSolution: `#include <iostream>
#include <algorithm>
using namespace std;
double calcTax(double inc) {
    double tax = 0;
    if (inc > 40000) tax += (inc - 40000) * 0.20;
    if (inc > 10000) tax += (min(inc, 40000.0) - 10000) * 0.10;
    return tax;
}
int main() { cout << calcTax(65000) << "\\n"; return 0; }`,
                jsSolution: `function calcTax(inc) {
  let tax = 0;
  if (inc > 40000) tax += (inc - 40000) * 0.2;
  if (inc > 10000) tax += (Math.min(inc, 40000) - 10000) * 0.1;
  return tax;
}
console.log(calcTax(65000));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'fund-06-loops': {
        mcqs: [
            {
                id: 'fund-06-q4',
                question: 'What is the time complexity of `for (int i = 1; i < n; i *= 2)`?',
                options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(sqrt(n))'],
                correctIndex: 1,
                explanation: 'Doubling `i` on every iteration reaches `n` in at most `ceil(log2(n))` steps.',
            },
            {
                id: 'fund-06-q5',
                question: 'When breaking out of a deeply nested loop in C++ or JavaScript, which technique is cleanest and least error-prone?',
                options: [
                    'Writing a single `break` and hoping it exits both loops',
                    'Extracting the nested loops into a helper function and using `return`',
                    'Throwing an uncaught exception every time',
                    'Modifying the outer loop bound to -999',
                ],
                correctIndex: 1,
                explanation: '`break` only exits the innermost loop; a helper function with `return` exits cleanly and improves readability.',
            },
            {
                id: 'fund-06-q6',
                question: 'How many total iterations run in `for (i = 0; i < n; i++) for (j = i + 1; j < n; j++)`?',
                options: ['n', 'n * (n - 1) / 2', '2^n', 'n log n'],
                correctIndex: 1,
                explanation: 'It visits every unordered pair `(i, j)` with `i < j`, totaling `n(n-1)/2 = O(n^2)`.',
            },
        ],
        exercises: [
            {
                id: 'fund-06-ex4',
                level: 'Short',
                title: 'Collatz Sequence Step Count',
                prompt: 'Starting at n = 6, apply n/2 if even else 3n+1 until n becomes 1. Print the total number of steps.',
                expectedOutput: '8',
                hint: 'Loop while n !== 1 and increment steps each iteration: 6->3->10->5->16->8->4->2->1.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 6, steps = 0;
    while (n != 1) { n = (n % 2 == 0) ? n / 2 : 3 * n + 1; steps++; }
    cout << steps << "\\n";
    return 0;
}`,
                jsSolution: `let n = 6, steps = 0;
while (n !== 1) { n = n % 2 === 0 ? n / 2 : 3 * n + 1; steps++; }
console.log(steps);`,
                complexity: 'Time: O(steps) | Space: O(1)',
            },
            {
                id: 'fund-06-ex5',
                level: 'Intermediate',
                title: 'Armstrong Number Verification',
                prompt: 'Check if 153 equals the sum of cubes of its digits (1^3 + 5^3 + 3^3).',
                expectedOutput: 'true',
                hint: 'Extract each digit with `% 10`, cube it, accumulate, and compare against original `n`.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 153, tmp = n, sum = 0;
    while (tmp > 0) { int d = tmp % 10; sum += d * d * d; tmp /= 10; }
    cout << boolalpha << (sum == n) << "\\n";
    return 0;
}`,
                jsSolution: `const n = 153;
let tmp = n, sum = 0;
while (tmp > 0) { const d = tmp % 10; sum += d ** 3; tmp = Math.floor(tmp / 10); }
console.log(sum === n);`,
                complexity: 'Time: O(log n) | Space: O(1)',
            },
        ],
    },
    'fund-07-functions': {
        mcqs: [
            {
                id: 'fund-07-q4',
                question: 'What is a "pure function"?',
                options: [
                    'A function with zero parameters',
                    'A function that always returns the same output for the same inputs and causes no side effects',
                    'A function written only with arrow syntax',
                    'A function that calls itself recursively',
                ],
                correctIndex: 1,
                explanation: 'Pure functions are deterministic and side-effect free, making them trivial to test, cache, and parallelize.',
            },
            {
                id: 'fund-07-q5',
                question: 'In JavaScript, what does a closure capture?',
                options: [
                    'Only global variables',
                    'References to variables from its enclosing lexical scope even after the outer function returns',
                    'A frozen snapshot of the DOM',
                    'Only primitive numbers',
                ],
                correctIndex: 1,
                explanation: 'Closures retain live bindings to their outer lexical environment, enabling private state and factories.',
            },
            {
                id: 'fund-07-q6',
                question: 'How does memoization accelerate naive recursive Fibonacci from O(2^n) to O(n)?',
                options: [
                    'It skips the base case',
                    'It caches previously computed subproblem results so each fib(k) is computed only once',
                    'It runs on the GPU automatically',
                    'It uses smaller integer types',
                ],
                correctIndex: 1,
                explanation: 'Storing fib(k) in a table eliminates exponential re-computation of overlapping subtrees.',
            },
        ],
        exercises: [
            {
                id: 'fund-07-ex4',
                level: 'Short',
                title: 'Recursive Euclidean GCD',
                prompt: 'Compute the greatest common divisor of 48 and 18 recursively.',
                expectedOutput: '6',
                hint: 'Base case `b === 0` returns `a`; otherwise recurse with `gcd(b, a % b)`.',
                cppSolution: `#include <iostream>
using namespace std;
int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
int main() { cout << gcd(48, 18) << "\\n"; return 0; }`,
                jsSolution: `const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
console.log(gcd(48, 18));`,
                complexity: 'Time: O(log min(a, b)) | Space: O(log min(a, b))',
            },
            {
                id: 'fund-07-ex5',
                level: 'Intermediate',
                title: 'Closure-Based Step Counter Factory',
                prompt: 'Write `makeCounter(start)` returning a function that increments and returns the count on each call.',
                expectedOutput: '10 11 12',
                hint: 'Capture a local `let count = start` inside the outer function (or a lambda capture in C++).',
                cppSolution: `#include <iostream>
using namespace std;
auto makeCounter(int start) {
    return [c = start]() mutable { return c++; };
}
int main() {
    auto next = makeCounter(10);
    cout << next() << " " << next() << " " << next() << "\\n";
    return 0;
}`,
                jsSolution: `function makeCounter(start) {
  let c = start;
  return () => c++;
}
const next = makeCounter(10);
console.log(next(), next(), next());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    'fund-08-arrays': {
        mcqs: [
            {
                id: 'fund-08-q4',
                question: 'Why does iterating a 2D C++ matrix row-by-row outperform column-by-column traversal?',
                options: [
                    'Rows have fewer elements',
                    'Row-major layout keeps adjacent row elements contiguous in CPU L1 cache lines',
                    'Column loops cannot be unrolled',
                    'C++ forbids column-first indexing',
                ],
                correctIndex: 1,
                explanation: 'Row-major spatial locality dramatically lowers CPU cache misses.',
            },
            {
                id: 'fund-08-q5',
                question: 'What is the amortized time complexity of `push_back` on `std::vector` (or `Array.prototype.push` in JS)?',
                options: ['O(n)', 'O(log n)', 'O(1) amortized', 'O(n^2)'],
                correctIndex: 2,
                explanation: 'Geometric capacity doubling (e.g., 2x growth) spreads occasional O(n) reallocations to O(1) average per push.',
            },
            {
                id: 'fund-08-q6',
                question: 'In JavaScript, what does `[10, 2, 30].sort()` return if no comparator function is provided?',
                options: ['[2, 10, 30]', '[10, 2, 30]', '[30, 10, 2]', 'Throws TypeError'],
                correctIndex: 1,
                explanation: 'Default JS `.sort()` compares elements lexicographically as UTF-16 strings (`"10" < "2" < "30"`). Always pass `(a, b) => a - b`.',
            },
        ],
        exercises: [
            {
                id: 'fund-08-ex4',
                level: 'Short',
                title: 'Second Largest Distinct Element',
                prompt: 'Find the second largest distinct integer in `[12, 35, 1, 10, 34, 35]` in a single pass.',
                expectedOutput: '34',
                hint: 'Track `first` and `second` maximums simultaneously, skipping duplicates equal to `first`.',
                cppSolution: `#include <iostream>
#include <vector>
#include <climits>
using namespace std;
int main() {
    vector<int> a = {12, 35, 1, 10, 34, 35};
    int first = INT_MIN, second = INT_MIN;
    for (int x : a) {
        if (x > first) { second = first; first = x; }
        else if (x > second && x < first) second = x;
    }
    cout << second << "\\n";
    return 0;
}`,
                jsSolution: `let first = -Infinity, second = -Infinity;
for (const x of [12, 35, 1, 10, 34, 35]) {
  if (x > first) { second = first; first = x; }
  else if (x > second && x < first) second = x;
}
console.log(second);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-08-ex5',
                level: 'Intermediate',
                title: 'Matrix Main & Anti-Diagonal Sum',
                prompt: 'Compute the sum of both diagonals of `[[1,2,3],[4,5,6],[7,8,9]]` without double-counting the center cell.',
                expectedOutput: '25',
                hint: 'Add `m[i][i]` and `m[i][n-1-i]`, subtracting `m[mid][mid]` once if `n` is odd.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<vector<int>> m = {{1,2,3},{4,5,6},{7,8,9}};
    int n = m.size(), sum = 0;
    for (int i = 0; i < n; i++) sum += m[i][i] + m[i][n - 1 - i];
    if (n % 2 == 1) sum -= m[n / 2][n / 2];
    cout << sum << "\\n";
    return 0;
}`,
                jsSolution: `const m = [[1,2,3],[4,5,6],[7,8,9]];
let sum = 0, n = m.length;
for (let i = 0; i < n; i++) sum += m[i][i] + m[i][n - 1 - i];
if (n % 2 === 1) sum -= m[n >> 1][n >> 1];
console.log(sum);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
        ],
    },
    'fund-09-strings': {
        mcqs: [
            {
                id: 'fund-09-q4',
                question: 'Why are JavaScript strings described as immutable?',
                options: [
                    'You cannot reassign a `let` variable holding a string',
                    'Individual characters cannot be modified in place; operations return brand-new strings',
                    'Strings cannot be concatenated',
                    'Strings are stored on disk',
                ],
                correctIndex: 1,
                explanation: 'Attempting `s[0] = "X"` has no effect (or throws in strict mode); build arrays and `.join("")` for heavy mutation.',
            },
            {
                id: 'fund-09-q5',
                question: 'In C++, what is the time complexity of `s += ch;` inside a loop of `n` characters vs `s = s + ch;`?',
                options: [
                    'Both are O(n)',
                    '`s += ch` is amortized O(n) total; `s = s + ch` copies the whole string each time -> O(n^2)',
                    '`s = s + ch` is O(1) total',
                    'Both are O(n^2)',
                ],
                correctIndex: 1,
                explanation: '`operator+=` appends in place with geometric buffer growth, whereas `s = s + ch` allocates a full copy every step.',
            },
            {
                id: 'fund-09-q6',
                question: 'How can you count lowercase ASCII letter frequencies (`a`–`z`) without a hash map?',
                options: [
                    'A 26-slot integer array indexed by `ch - \'a\'`',
                    'A 2D boolean matrix',
                    'Sorting twice',
                    'Using recursion',
                ],
                correctIndex: 0,
                explanation: 'Fixed 26-element arrays offer O(1) indexing with zero hashing overhead and O(1) auxiliary space.',
            },
        ],
        exercises: [
            {
                id: 'fund-09-ex4',
                level: 'Short',
                title: 'Count Vowels & Consonants',
                prompt: 'Count vowels in `"CodeVerse"` case-insensitively and print the count.',
                expectedOutput: '4',
                hint: 'Lowercase each character and check membership in `"aeiou"`.',
                cppSolution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s = "CodeVerse", vowels = "aeiou";
    int cnt = 0;
    for (char c : s) if (vowels.find(tolower(c)) != string::npos) cnt++;
    cout << cnt << "\\n";
    return 0;
}`,
                jsSolution: `const s = "CodeVerse";
const cnt = [...s.toLowerCase()].filter((c) => "aeiou".includes(c)).length;
console.log(cnt);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-09-ex5',
                level: 'Intermediate',
                title: 'Title Case Sentence Formatter',
                prompt: 'Convert `"learn data structures"` to `"Learn Data Structures"`.',
                expectedOutput: 'Learn Data Structures',
                hint: 'Capitalize the first character of every whitespace-delimited word.',
                cppSolution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s = "learn data structures";
    bool start = true;
    for (char& c : s) {
        if (c == ' ') start = true;
        else if (start) { c = toupper(c); start = false; }
    }
    cout << s << "\\n";
    return 0;
}`,
                jsSolution: `const s = "learn data structures";
console.log(s.split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    'fund-10-pointers': {
        mcqs: [
            {
                id: 'fund-10-q4',
                question: 'What is a "dangling pointer" in C++?',
                options: [
                    'A pointer initialized to `nullptr`',
                    'A pointer that still holds the address of memory that has already been freed or gone out of scope',
                    'A pointer to a `const` variable',
                    'A smart pointer with 0 references',
                ],
                correctIndex: 1,
                explanation: 'Dereferencing a dangling pointer causes undefined behavior and security vulnerabilities (use-after-free).',
            },
            {
                id: 'fund-10-q5',
                question: 'Why does modern C++ strongly prefer `std::unique_ptr<T>` over raw `new` / `delete`?',
                options: [
                    'It runs on multiple threads automatically',
                    'It automatically frees heap memory when leaving scope (RAII), preventing leaks with zero overhead',
                    'It allows multiple owners without reference counting',
                    'It disables destructors',
                ],
                correctIndex: 1,
                explanation: '`unique_ptr` encodes single ownership and guarantees cleanup on normal returns and exceptions alike.',
            },
            {
                id: 'fund-10-q6',
                question: 'What is a key difference between a C++ reference (`int&`) and a pointer (`int*`)?',
                options: [
                    'References can be reseated to point to different variables later',
                    'References must be bound to a valid object at initialization and cannot be null',
                    'Pointers cannot hold array addresses',
                    'References always allocate on the heap',
                ],
                correctIndex: 1,
                explanation: 'A reference is a permanent, non-null alias to an existing object, while pointers can be null or reassigned.',
            },
        ],
        exercises: [
            {
                id: 'fund-10-ex4',
                level: 'Short',
                title: 'Null-Safe Pointer Dereference Helper',
                prompt: 'Write a function `readOrDefault(const int* ptr, int fallback)` returning `*ptr` if non-null else `fallback`.',
                expectedOutput: '42 -1',
                hint: 'Guard with `ptr != nullptr ? *ptr : fallback`.',
                cppSolution: `#include <iostream>
using namespace std;
int readOrDefault(const int* ptr, int fallback) { return ptr ? *ptr : fallback; }
int main() {
    int x = 42;
    cout << readOrDefault(&x, -1) << " " << readOrDefault(nullptr, -1) << "\\n";
    return 0;
}`,
                jsSolution: `const readOrDefault = (ref, fallback) => (ref !== null && ref !== undefined ? ref.value : fallback);
console.log(readOrDefault({ value: 42 }, -1), readOrDefault(null, -1));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-10-ex5',
                level: 'Intermediate',
                title: 'Two-Pointer Array Reversal via Pointers',
                prompt: 'Reverse `{1, 2, 3, 4, 5}` in place using left/right pointer traversal.',
                expectedOutput: '5 4 3 2 1',
                hint: 'Advance `l++` and decrement `r--` swapping `*l` and `*r` while `l < r`.',
                cppSolution: `#include <iostream>
#include <utility>
using namespace std;
int main() {
    int a[] = {1, 2, 3, 4, 5};
    int *l = a, *r = a + 4;
    while (l < r) swap(*l++, *r--);
    for (int x : a) cout << x << " ";
    return 0;
}`,
                jsSolution: `const a = [1, 2, 3, 4, 5];
let l = 0, r = a.length - 1;
while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; }
console.log(a.join(' '));`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
        ],
    },
    'fund-11-additional': {
        mcqs: [
            {
                id: 'fund-11-q4',
                question: 'Why does C++11 introduce `enum class Status { Ok, Fail };` over unscoped C-style `enum`?',
                options: [
                    'It prevents name collisions and forbids accidental implicit conversion to integers',
                    'It stores enum values on the heap',
                    'It supports floating-point enum values',
                    'It removes the need for switch statements',
                ],
                correctIndex: 0,
                explanation: 'Scoped `enum class` provides strong type safety and clean namespace scoping (`Status::Ok`).',
            },
            {
                id: 'fund-11-q5',
                question: 'In JavaScript `try { ... } catch (err) { ... } finally { ... }`, when does the `finally` block execute?',
                options: [
                    'Only if an error is thrown',
                    'Only if no error is thrown',
                    'Always — whether the try block succeeds, throws, or returns early',
                    'Only in async functions',
                ],
                correctIndex: 2,
                explanation: '`finally` is guaranteed to run for cleanup tasks like closing handles or resetting loading flags.',
            },
            {
                id: 'fund-11-q6',
                question: 'If an algorithm receives `n = 100,000` inputs and has a 1-second time limit, which complexity is safe?',
                options: ['O(n^2)', 'O(2^n)', 'O(n log n) or O(n)', 'O(n^3)'],
                correctIndex: 2,
                explanation: 'For `n = 10^5`, `n^2 = 10^10` times out, while `n log n ≈ 1.7 × 10^6` runs in well under 50ms.',
            },
        ],
        exercises: [
            {
                id: 'fund-11-ex4',
                level: 'Short',
                title: 'Scoped Enum State Machine Transition',
                prompt: 'Map order states `Pending -> Paid -> Shipped` and print the next state after `Paid`.',
                expectedOutput: 'Shipped',
                hint: 'Use `enum class` in C++ or `Object.freeze({...})` in JS with a transition helper.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
enum class State { Pending, Paid, Shipped };
string nextLabel(State s) {
    if (s == State::Pending) return "Paid";
    if (s == State::Paid) return "Shipped";
    return "Delivered";
}
int main() { cout << nextLabel(State::Paid) << "\\n"; return 0; }`,
                jsSolution: `const State = Object.freeze({ PENDING: 'Pending', PAID: 'Paid', SHIPPED: 'Shipped' });
const nextState = (s) => (s === State.PENDING ? State.PAID : s === State.PAID ? State.SHIPPED : 'Delivered');
console.log(nextState(State.PAID));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-11-ex5',
                level: 'Intermediate',
                title: 'Prefix Sum Range Query Precomputation',
                prompt: 'Given `[3, 1, 4, 1, 5, 9]`, build a prefix sum array and answer the sum of indices `[1..4]` in O(1).',
                expectedOutput: '11',
                hint: 'Prefix array `pref[i+1] = pref[i] + a[i]`; range sum `[l..r]` is `pref[r+1] - pref[l]`.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> a = {3, 1, 4, 1, 5, 9}, pref(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); i++) pref[i + 1] = pref[i] + a[i];
    cout << pref[5] - pref[1] << "\\n";
    return 0;
}`,
                jsSolution: `const a = [3, 1, 4, 1, 5, 9];
const pref = [0];
for (const x of a) pref.push(pref[pref.length - 1] + x);
console.log(pref[5] - pref[1]);`,
                complexity: 'Time: O(n) build, O(1) query | Space: O(n)',
            },
        ],
    },
};
