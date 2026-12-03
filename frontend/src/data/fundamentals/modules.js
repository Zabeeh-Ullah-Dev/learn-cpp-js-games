import { FUNDAMENTALS_EXTRA_QUESTIONS } from './extraQuestions';
const BASE_FUNDAMENTALS_MODULES = [
    {
        id: 'fund-01-intro',
        path: 'fundamentals',
        number: 1,
        title: 'Introduction to Programming',
        difficulty: 'Easy',
        estimatedMinutes: 20,
        subtopics: [
            'How computers execute code',
            'Compilers vs Interpreters',
            'Algorithms & flowcharts',
            'How programs run in memory',
        ],
        explanation: 'A computer processor only executes binary machine instructions (0s and 1s). Programming languages let engineers write structured logic that is either compiled ahead-of-time into native machine code (like C++) or parsed and JIT-compiled at runtime by a virtual machine (like JavaScript in V8). When a program starts, the operating system allocates memory regions: Code (instructions), Stack (function calls & local variables), and Heap (dynamic objects).',
        definitions: [
            { term: 'Algorithm', meaning: 'A finite, unambiguous step-by-step procedure that transforms valid inputs into a desired output.' },
            { term: 'Compiler', meaning: 'Translates an entire source file into standalone machine binary before execution (e.g., g++, clang++).' },
            { term: 'Interpreter / JIT', meaning: 'Reads and executes code line-by-line or compiles hot paths on the fly at runtime (e.g., Node.js / V8).' },
            { term: 'Call Stack', meaning: 'LIFO memory region storing active function frames, return addresses, and local variables.' },
        ],
        realWorldExamples: [
            'ATM withdrawal flowchart: Verify PIN -> Check Balance -> Dispense Cash -> Update Ledger.',
            'Browser rendering pipeline: JavaScript engine interprets UI logic while native C++ engine paints pixels.',
        ],
        cppExample: `#include <iostream>
using namespace std;

int main() {
    // Compiled ahead-of-time into machine instructions
    int steps = 3;
    cout << "Pipeline initialized with " << steps << " stages.\\n";
    return 0; // Exit code 0 signals normal termination to the OS
}`,
        jsExample: `// Executed by V8 (Ignition interpreter + TurboFan JIT compiler)
function runPipeline(stages) {
  console.log(\`Pipeline initialized with \${stages} stages.\`);
}

runPipeline(3);`,
        lineByLine: [
            { line: '#include <iostream>', note: 'Imports standard input/output stream definitions at compile time.' },
            { line: 'int main()', note: 'Mandatory entry point where the OS begins executing a C++ binary.' },
            { line: 'return 0;', note: 'Signals successful completion back to the operating system shell.' },
        ],
        expectedOutput: 'Pipeline initialized with 3 stages.',
        commonMistakes: [
            'Forgetting semicolons in C++ statements, which causes compile-time syntax failures.',
            'Confusing compile-time errors (syntax/type mismatches) with runtime errors (division by zero, out-of-bounds).',
        ],
        mcqs: [
            {
                id: 'fund-01-q1',
                question: 'Which memory region stores active function call frames and local variables?',
                options: ['The Heap', 'The Call Stack', 'Read-only ROM', 'Disk Swap'],
                correctIndex: 1,
                explanation: 'Each function invocation pushes a stack frame containing parameters, locals, and the return address.',
            },
            {
                id: 'fund-01-q2',
                question: 'What is the primary difference between a C++ compiler and a pure interpreter?',
                options: [
                    'A compiler translates the full program to machine code before running',
                    'An interpreter cannot run loops',
                    'Compilers do not check syntax',
                    'Interpreters require manual memory freeing',
                ],
                correctIndex: 0,
                explanation: 'C++ compiles ahead-of-time into native binary, yielding fast startup and execution.',
            },
            {
                id: 'fund-01-q3',
                question: 'What does returning 0 from main() in C++ communicate to the operating system?',
                options: ['Program crashed', 'Zero bytes were allocated', 'Program exited successfully', 'Loop terminated'],
                correctIndex: 2,
                explanation: 'By POSIX/ISO convention, exit status 0 indicates clean execution with no errors.',
            },
        ],
        exercises: [
            {
                id: 'fund-01-ex1',
                level: 'Short',
                title: 'Execution Trace Output',
                prompt: 'Write a program that prints three sequential startup phases: Fetch, Decode, Execute on separate lines.',
                expectedOutput: '1. Fetch\n2. Decode\n3. Execute',
                hint: 'Use std::cout with \\n in C++ or console.log in JavaScript.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    cout << "1. Fetch\\n2. Decode\\n3. Execute\\n";
    return 0;
}`,
                jsSolution: `console.log("1. Fetch\\n2. Decode\\n3. Execute");`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-01-ex2',
                level: 'Intermediate',
                title: 'Algorithm Step Counter',
                prompt: 'Given n = 5 tasks, print each task number and the final total executed.',
                expectedOutput: 'Task 1..5 completed. Total: 5',
                hint: 'Iterate from 1 to n and accumulate a counter.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 5, done = 0;
    for (int i = 1; i <= n; i++) done++;
    cout << "Task 1.." << n << " completed. Total: " << done << "\\n";
    return 0;
}`,
                jsSolution: `let n = 5, done = 0;
for (let i = 1; i <= n; i++) done++;
console.log(\`Task 1..\${n} completed. Total: \${done}\`);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-01-ex3',
                level: 'Advanced',
                title: 'Simulated CPU Instruction Pipeline',
                prompt: 'Given an array of instructions ["LOAD A", "ADD 5", "STORE A"], output the cycle count required for a 3-stage pipeline: (n + 2) cycles.',
                expectedOutput: 'Cycles required: 5',
                hint: 'A k-stage pipeline finishes n instructions in n + (k - 1) cycles.',
                cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
int main() {
    vector<string> ops = {"LOAD A", "ADD 5", "STORE A"};
    cout << "Cycles required: " << ops.size() + 2 << "\\n";
    return 0;
}`,
                jsSolution: `const ops = ["LOAD A", "ADD 5", "STORE A"];
console.log("Cycles required:", ops.length + 2);`,
                complexity: 'Time: O(1) | Space: O(n)',
            },
        ],
    },
    {
        id: 'fund-02-variables',
        path: 'fundamentals',
        number: 2,
        title: 'Variables & Data Types',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'Primitive data types',
            'Constants',
            'Type conversion & casting',
            'Memory basics',
        ],
        explanation: 'Variables name specific memory cells that store typed values. C++ is statically typed: you declare exact storage widths (int = 4 bytes, double = 8 bytes, char = 1 byte, bool = 1 byte) at compile time, enabling compact memory layout. JavaScript is dynamically typed with primitives (number, string, boolean, bigint, null, undefined) and uses const/let for block-scoped bindings.',
        definitions: [
            { term: 'Primitive Type', meaning: 'Built-in atomic data representation stored directly as a value (integers, floats, booleans, characters).' },
            { term: 'Constant (const)', meaning: 'A binding whose value cannot be reassigned after initialization, preventing accidental mutation.' },
            { term: 'Explicit Type Casting', meaning: 'Deliberately converting one data type into another, e.g., static_cast<double>(a) / b.' },
        ],
        realWorldExamples: [
            'Storing financial cents as 64-bit integers (long long) instead of binary floats to avoid 0.1 + 0.2 precision drift.',
            'Declaring const TAX_RATE = 0.08 so pricing formulas cannot corrupt global configuration.',
        ],
        cppExample: `#include <iostream>
using namespace std;

int main() {
    const double PI = 3.14159;
    int radius = 5;
    double area = PI * static_cast<double>(radius * radius);
    cout << "Area = " << area << " | sizeof(int)=" << sizeof(int) << "B\\n";
    return 0;
}`,
        jsExample: `const PI = 3.14159;
const radius = 5;
const area = PI * radius * radius;
console.log(\`Area = \${area.toFixed(2)} | type = \${typeof area}\`);`,
        lineByLine: [
            { line: 'const double PI = 3.14159;', note: 'Declares an immutable 64-bit floating-point constant.' },
            { line: 'static_cast<double>(...)', note: 'Safe, explicit C++ conversion avoiding implicit integer truncation.' },
            { line: 'sizeof(int)', note: 'Compile-time operator returning the exact byte width of a type.' },
        ],
        expectedOutput: 'Area = 78.5397 | sizeof(int)=4B',
        commonMistakes: [
            'Integer division trap in C++: 5 / 2 produces 2 instead of 2.5 unless at least one operand is double.',
            'Integer overflow: adding two 32-bit ints > 2,147,483,647 wraps around unless promoted to long long.',
        ],
        mcqs: [
            {
                id: 'fund-02-q1',
                question: 'In C++, what is the result of `int x = 7 / 2;`?',
                options: ['3.5', '3', '4', 'Compile error'],
                correctIndex: 1,
                explanation: 'Dividing two ints performs integer division and truncates the fractional remainder.',
            },
            {
                id: 'fund-02-q2',
                question: 'Which JavaScript declaration should be your default when a variable will not be reassigned?',
                options: ['var', 'let', 'const', 'static'],
                correctIndex: 2,
                explanation: 'const enforces immutability of the binding and communicates intent clearly.',
            },
            {
                id: 'fund-02-q3',
                question: 'Which C++ type safely holds integers up to 10^18?',
                options: ['short', 'int', 'long long', 'char'],
                correctIndex: 2,
                explanation: 'A 64-bit signed long long holds values up to ~9.22 × 10^18.',
            },
        ],
        exercises: [
            {
                id: 'fund-02-ex1',
                level: 'Short',
                title: 'Celsius to Fahrenheit Converter',
                prompt: 'Convert celsius = 25 to Fahrenheit using F = (C * 9.0 / 5.0) + 32 without integer truncation.',
                expectedOutput: '77',
                hint: 'Use 9.0 / 5.0 instead of 9 / 5 in C++.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    double c = 25.0;
    cout << (c * 9.0 / 5.0) + 32.0 << "\\n";
    return 0;
}`,
                jsSolution: `const c = 25;
console.log((c * 9) / 5 + 32);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-02-ex2',
                level: 'Intermediate',
                title: 'Swap Two Variables Without a Temp',
                prompt: 'Swap a = 12 and b = 35 using arithmetic or XOR without allocating a third variable.',
                expectedOutput: 'a = 35, b = 12',
                hint: 'Use a = a ^ b; b = a ^ b; a = a ^ b;.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int a = 12, b = 35;
    a ^= b; b ^= a; a ^= b;
    cout << "a = " << a << ", b = " << b << "\\n";
    return 0;
}`,
                jsSolution: `let a = 12, b = 35;
a ^= b; b ^= a; a ^= b;
console.log(\`a = \${a}, b = \${b}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-02-ex3',
                level: 'Advanced',
                title: 'Safe 64-Bit Product Without Overflow',
                prompt: 'Multiply 100000 and 100000 safely in C++ (long long) and JavaScript (BigInt).',
                expectedOutput: '10000000000',
                hint: 'Cast to long long BEFORE multiplying in C++ so intermediate overflow never happens.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int a = 100000, b = 100000;
    long long prod = 1LL * a * b;
    cout << prod << "\\n";
    return 0;
}`,
                jsSolution: `const prod = 100000n * 100000n;
console.log(prod.toString());`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'fund-03-operators',
        path: 'fundamentals',
        number: 3,
        title: 'Operators & Expressions',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'Arithmetic operators',
            'Relational operators',
            'Logical operators',
            'Assignment operators',
            'Bitwise operators',
            'Precedence & associativity',
        ],
        explanation: 'Operators transform operands into new values. Mastering operator precedence (e.g., * and / before + and -, comparisons before && and ||, and bitwise & having LOWER precedence than == in C++!) eliminates subtle logic bugs. Short-circuit evaluation stops evaluating && as soon as the left side is false, and || as soon as the left side is true.',
        definitions: [
            { term: 'Short-Circuiting', meaning: 'Skipping evaluation of the right operand when the left operand already determines && or ||.' },
            { term: 'Bitwise Masking', meaning: 'Manipulating individual binary bits with &, |, ^, ~, <<, >> for compact flags and O(1) math.' },
            { term: 'Precedence', meaning: 'Binding priority determining which operator executes first when parentheses are omitted.' },
        ],
        realWorldExamples: [
            'Guard clauses: `if (user != nullptr && user->isActive)` relies on short-circuiting to prevent null dereference.',
            'Unix file permissions (`rwx` = 4 | 2 | 1 = 7) use bitwise OR to pack flags into one integer.',
        ],
        cppExample: `#include <iostream>
using namespace std;

int main() {
    int n = 14; // binary 1110
    bool isEven = (n & 1) == 0; // Parentheses required: == binds tighter than &
    int doubled = n << 1;       // Left shift multiplies by 2
    cout << "isEven=" << boolalpha << isEven << ", doubled=" << doubled << "\\n";
    return 0;
}`,
        jsExample: `const n = 14;
const isEven = (n & 1) === 0;
const doubled = n << 1;
console.log(\`isEven=\${isEven}, doubled=\${doubled}\`);`,
        lineByLine: [
            { line: '(n & 1) == 0', note: 'Tests the least-significant bit; parentheses prevent == from binding before &.' },
            { line: 'n << 1', note: 'Shifts all bits left by 1 slot, doubling the integer in 1 CPU cycle.' },
        ],
        expectedOutput: 'isEven=true, doubled=28',
        commonMistakes: [
            'Writing `n & 1 == 0` without parentheses — parses as `n & (1 == 0)` which is always 0!',
            'Using `=` (assignment) instead of `==` or `===` (equality comparison) inside an if condition.',
        ],
        mcqs: [
            {
                id: 'fund-03-q1',
                question: 'What does `5 ^ 5` evaluate to using bitwise XOR?',
                options: ['5', '10', '0', '1'],
                correctIndex: 2,
                explanation: 'Any value XORed with itself cancels every bit to 0.',
            },
            {
                id: 'fund-03-q2',
                question: 'In `arr.length > 0 && arr[0] === 10`, why is `arr[0]` safe when `arr` is empty?',
                options: ['JavaScript auto-pads arrays', 'Short-circuit evaluation skips the right side', '&& evaluates right-to-left', 'Comparison operators ignore bounds'],
                correctIndex: 1,
                explanation: 'When the left side of && is false, the right expression is never evaluated.',
            },
            {
                id: 'fund-03-q3',
                question: 'Which expression checks whether bit k (0-indexed) of integer x is set to 1?',
                options: ['(x & (1 << k)) !== 0', '(x | (1 << k)) === 0', 'x >> k === 0', 'x ^ k === 1'],
                correctIndex: 0,
                explanation: '1 << k places a single 1 at bit k; bitwise AND isolates that bit.',
            },
        ],
        exercises: [
            {
                id: 'fund-03-ex1',
                level: 'Short',
                title: 'Odd/Even Using Bitwise AND',
                prompt: 'Check if n = 27 is odd using only bitwise operators.',
                expectedOutput: 'Odd',
                hint: 'Test (n & 1) === 1.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 27;
    cout << ((n & 1) ? "Odd" : "Even") << "\\n";
    return 0;
}`,
                jsSolution: `const n = 27;
console.log((n & 1) ? "Odd" : "Even");`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-03-ex2',
                level: 'Intermediate',
                title: 'Permission Bitmask Checker',
                prompt: 'Define READ=1, WRITE=2, EXEC=4. Combine READ | EXEC into mask and verify WRITE is not granted.',
                expectedOutput: 'Has READ: true, Has WRITE: false',
                hint: 'Use | to grant permissions and & to test them.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    const int READ = 1, WRITE = 2, EXEC = 4;
    int mask = READ | EXEC;
    cout << boolalpha << "Has READ: " << ((mask & READ) != 0)
         << ", Has WRITE: " << ((mask & WRITE) != 0) << "\\n";
    return 0;
}`,
                jsSolution: `const READ = 1, WRITE = 2, EXEC = 4;
const mask = READ | EXEC;
console.log(\`Has READ: \${(mask & READ) !== 0}, Has WRITE: \${(mask & WRITE) !== 0}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-03-ex3',
                level: 'Advanced',
                title: 'Toggle Bit K',
                prompt: 'Toggle bit 2 (0-indexed) of x = 10 (1010_2) to produce 14 (1110_2).',
                expectedOutput: '14',
                hint: 'XOR with (1 << k) flips only bit k.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int x = 10, k = 2;
    cout << (x ^ (1 << k)) << "\\n";
    return 0;
}`,
                jsSolution: `const x = 10, k = 2;
console.log(x ^ (1 << k));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'fund-04-io',
        path: 'fundamentals',
        number: 4,
        title: 'Input & Output',
        difficulty: 'Easy',
        estimatedMinutes: 20,
        subtopics: [
            'Standard input / output',
            'Formatting output',
            'Working with user input',
        ],
        explanation: 'Programs communicate with users, files, and automated judges through standard streams: stdin (input), stdout (output), and stderr (diagnostics). In C++, `cin` extracts whitespace-delimited tokens while `getline` reads full lines including spaces; adding `ios::sync_with_stdio(false); cin.tie(nullptr);` dramatically speeds up competitive-programming I/O. Formatting tools like `std::fixed` + `setprecision(2)` or JS `toFixed(2)` ensure predictable numeric output.',
        definitions: [
            { term: 'Standard Streams', meaning: 'Abstract byte channels stdin, stdout, and stderr attached to every running process.' },
            { term: 'Buffered I/O', meaning: 'Collecting characters in memory before flushing to the OS to avoid slow per-character syscalls.' },
        ],
        realWorldExamples: [
            'CLI utilities piping stdout into another program’s stdin (e.g., `cat logs.txt | grep ERROR`).',
            'Online coding judges feeding test inputs via stdin and comparing stdout byte-for-byte.',
        ],
        cppExample: `#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string item = "Mechanical Keyboard";
    double price = 89.5;
    cout << item << ": $" << fixed << setprecision(2) << price << "\\n";
    return 0;
}`,
        jsExample: `const item = "Mechanical Keyboard";
const price = 89.5;
console.log(\`\${item}: $\${price.toFixed(2)}\`);`,
        lineByLine: [
            { line: 'ios::sync_with_stdio(false);', note: 'Unties C++ streams from C stdio for up to 5x faster competitive I/O.' },
            { line: 'fixed << setprecision(2)', note: 'Forces exactly 2 digits after the decimal point.' },
        ],
        expectedOutput: 'Mechanical Keyboard: $89.50',
        commonMistakes: [
            'Calling getline() right after `cin >> x` without `cin.ignore()`, causing getline() to read the leftover newline.',
            'Using `endl` inside tight loops in C++ — `endl` flushes the buffer every line; use `"\\n"` instead.',
        ],
        mcqs: [
            {
                id: 'fund-04-q1',
                question: 'Why should competitive programmers prefer `"\\n"` over `std::endl` in C++ loops?',
                options: [
                    '"\\n" supports Unicode while endl does not',
                    'std::endl flushes the output buffer on every call, hurting performance',
                    'std::endl only works on Windows',
                    '"\\n" automatically formats decimals',
                ],
                correctIndex: 1,
                explanation: 'Flushing stdout thousands of times causes heavy syscall overhead.',
            },
            {
                id: 'fund-04-q2',
                question: 'Which C++ function reads an entire line of text including spaces?',
                options: ['cin >> str', 'scanf("%s")', 'getline(cin, str)', 'cin.get()'],
                correctIndex: 2,
                explanation: 'getline reads until the newline delimiter instead of stopping at the first space.',
            },
            {
                id: 'fund-04-q3',
                question: 'In JavaScript, what does `(12.3).toFixed(2)` return?',
                options: ['12.3', '"12.30"', '12.30 (number)', '12'],
                correctIndex: 1,
                explanation: 'toFixed returns a formatted string padded with trailing zeros.',
            },
        ],
        exercises: [
            {
                id: 'fund-04-ex1',
                level: 'Short',
                title: 'Formatted Invoice Line',
                prompt: 'Print "Total Due: $149.90" using formatted decimal output.',
                expectedOutput: 'Total Due: $149.90',
                hint: 'Use setprecision(2) in C++ or .toFixed(2) in JS.',
                cppSolution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    cout << "Total Due: $" << fixed << setprecision(2) << 149.9 << "\\n";
    return 0;
}`,
                jsSolution: `console.log(\`Total Due: $\${(149.9).toFixed(2)}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-04-ex2',
                level: 'Intermediate',
                title: 'Right-Aligned Table Column',
                prompt: 'Format values [7, 42, 1024] right-aligned in a 6-character column.',
                expectedOutput: '     7\n    42\n  1024',
                hint: 'Use setw(6) in C++ or String(x).padStart(6, " ") in JS.',
                cppSolution: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    for (int x : {7, 42, 1024}) cout << setw(6) << x << "\\n";
    return 0;
}`,
                jsSolution: `for (const x of [7, 42, 1024]) console.log(String(x).padStart(6, " "));`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-04-ex3',
                level: 'Advanced',
                title: 'Parse Space-Separated Integers & Compute Mean',
                prompt: 'Parse the line "10 25 40 25" into integers and print their mean to 2 decimal places.',
                expectedOutput: '25.00',
                hint: 'Use istringstream in C++ or .trim().split(/\\s+/).map(Number) in JS.',
                cppSolution: `#include <iostream>
#include <sstream>
#include <iomanip>
using namespace std;
int main() {
    istringstream iss("10 25 40 25");
    double x, sum = 0; int cnt = 0;
    while (iss >> x) { sum += x; cnt++; }
    cout << fixed << setprecision(2) << (sum / cnt) << "\\n";
    return 0;
}`,
                jsSolution: `const nums = "10 25 40 25".trim().split(/\\s+/).map(Number);
console.log((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    {
        id: 'fund-05-conditionals',
        path: 'fundamentals',
        number: 5,
        title: 'Conditional Statements',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'if & if-else',
            'else-if ladder',
            'nested if',
            'switch statement',
            'ternary operator',
        ],
        explanation: 'Conditionals direct control flow down mutually exclusive execution paths based on boolean expressions. Prefer flat guard clauses (early returns) over deeply nested if-blocks for readability, use `switch` with explicit `break` for discrete multi-way dispatch, and keep ternary operators (`cond ? a : b`) short and unnested.',
        definitions: [
            { term: 'Guard Clause', meaning: 'An early return handling edge or invalid cases up front to avoid deep indentation.' },
            { term: 'Fall-Through', meaning: 'In switch statements, omitting break causes execution to continue into the next case.' },
        ],
        realWorldExamples: [
            'HTTP status routing: 200 OK, 401 Unauthorized, 404 Not Found, 500 Internal Error.',
            'Tiered shipping discounts based on cart subtotal and membership tier.',
        ],
        cppExample: `#include <iostream>
using namespace std;

char gradeFor(int score) {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    return score >= 60 ? 'D' : 'F';
}

int main() {
    cout << "Grade: " << gradeFor(86) << "\\n";
    return 0;
}`,
        jsExample: `function gradeFor(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return score >= 60 ? 'D' : 'F';
}
console.log("Grade:", gradeFor(86));`,
        lineByLine: [
            { line: 'if (score >= 90) return \'A\';', note: 'Early return eliminates unnecessary else nesting.' },
            { line: 'score >= 60 ? \'D\' : \'F\'', note: 'Concise ternary expression for the final binary branch.' },
        ],
        expectedOutput: 'Grade: B',
        commonMistakes: [
            'Forgetting `break;` inside a switch case, unintentionally executing subsequent cases.',
            'Writing `if (score >= 60)` before `if (score >= 90)` in an else-if ladder, shadowing higher grades.',
        ],
        mcqs: [
            {
                id: 'fund-05-q1',
                question: 'What happens if you omit `break` at the end of a matched `switch` case?',
                options: ['Syntax error', 'Execution falls through into the next case', 'Loop restarts', 'Returns undefined'],
                correctIndex: 1,
                explanation: 'Both C++ and JavaScript fall through to subsequent cases until a break or return is hit.',
            },
            {
                id: 'fund-05-q2',
                question: 'In a leap year check, which condition accurately identifies a leap year y?',
                options: [
                    'y % 4 === 0',
                    '(y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0)',
                    'y % 400 === 0 && y % 100 !== 0',
                    'y % 4 === 0 || y % 100 === 0',
                ],
                correctIndex: 1,
                explanation: 'Century years like 1900 are NOT leap years unless divisible by 400 (like 2000).',
            },
            {
                id: 'fund-05-q3',
                question: 'Why are guard clauses preferred over 4 levels of nested `if` statements?',
                options: ['They run 10x faster', 'They flatten indentation and isolate failure paths clearly', 'They use less RAM', 'Compilers disallow nested ifs'],
                correctIndex: 1,
                explanation: 'Flat early returns make complex business logic significantly easier to verify and maintain.',
            },
        ],
        exercises: [
            {
                id: 'fund-05-ex1',
                level: 'Short',
                title: 'Leap Year Validator',
                prompt: 'Determine whether year = 2024 and year = 1900 are leap years.',
                expectedOutput: '2024: true, 1900: false',
                hint: 'Check divisible by 400 OR (divisible by 4 AND not 100).',
                cppSolution: `#include <iostream>
using namespace std;
bool isLeap(int y) { return (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0); }
int main() {
    cout << boolalpha << "2024: " << isLeap(2024) << ", 1900: " << isLeap(1900) << "\\n";
    return 0;
}`,
                jsSolution: `const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
console.log(\`2024: \${isLeap(2024)}, 1900: \${isLeap(1900)}\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-05-ex2',
                level: 'Intermediate',
                title: 'Switch Calculator Dispatch',
                prompt: 'Implement a calculator function accepting (a, op, b) using switch for +, -, *, / (guard divide-by-zero).',
                expectedOutput: '24',
                hint: 'Switch on op and handle b === 0 safely.',
                cppSolution: `#include <iostream>
using namespace std;
double calc(double a, char op, double b) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b != 0 ? a / b : 0;
        default: return 0;
    }
}
int main() { cout << calc(6, '*', 4) << "\\n"; return 0; }`,
                jsSolution: `function calc(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b !== 0 ? a / b : 0;
    default: return 0;
  }
}
console.log(calc(6, '*', 4));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-05-ex3',
                level: 'Advanced',
                title: 'Triangle Classification Engine',
                prompt: 'Given sides (3, 4, 5), verify triangle inequality first, then classify Equilateral, Isosceles, or Scalene.',
                expectedOutput: 'Scalene',
                hint: 'Check a+b>c && a+c>b && b+c>a before comparing side equality.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
string classify(int a, int b, int c) {
    if (a + b <= c || a + c <= b || b + c <= a) return "Invalid";
    if (a == b && b == c) return "Equilateral";
    if (a == b || b == c || a == c) return "Isosceles";
    return "Scalene";
}
int main() { cout << classify(3, 4, 5) << "\\n"; return 0; }`,
                jsSolution: `function classify(a, b, c) {
  if (a + b <= c || a + c <= b || b + c <= a) return "Invalid";
  if (a === b && b === c) return "Equilateral";
  if (a === b || b === c || a === c) return "Isosceles";
  return "Scalene";
}
console.log(classify(3, 4, 5));`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
        ],
    },
    {
        id: 'fund-06-loops',
        path: 'fundamentals',
        number: 6,
        title: 'Loops & Iteration Patterns',
        difficulty: 'Easy',
        estimatedMinutes: 30,
        subtopics: [
            'for loop',
            'while loop',
            'do-while loop',
            'break & continue',
            'nested loops & pattern printing',
        ],
        explanation: 'Loops repeat a block of work while an invariant holds. Use `for` when the iteration count or bounds are known up front, `while` when termination depends on a dynamic state transition, and `do-while` when the body must execute at least once. Nested loops naturally model 2D matrices, coordinate grids, and geometric patterns, typically running in O(r * c) time.',
        definitions: [
            { term: 'Loop Invariant', meaning: 'A logical property true before and after every iteration that proves correctness.' },
            { term: 'break / continue', meaning: 'break exits the innermost loop immediately; continue skips the rest of the current iteration.' },
        ],
        realWorldExamples: [
            'Polling a network retry loop with exponential backoff (`while (attempts < 5)`).',
            'Rendering rows and columns of pixels in an image filter using nested loops.',
        ],
        cppExample: `#include <iostream>
using namespace std;

int main() {
    int rows = 4;
    for (int r = 1; r <= rows; r++) {
        for (int c = 1; c <= r; c++) cout << "*";
        cout << "\\n";
    }
    return 0;
}`,
        jsExample: `const rows = 4;
for (let r = 1; r <= rows; r++) {
  let line = '';
  for (let c = 1; c <= r; c++) line += '*';
  console.log(line);
}`,
        lineByLine: [
            { line: 'for (int r = 1; r <= rows; r++)', note: 'Outer loop controls which row is being printed.' },
            { line: 'for (int c = 1; c <= r; c++)', note: 'Inner loop prints exactly r stars on row r.' },
        ],
        expectedOutput: '*\n**\n***\n****',
        commonMistakes: [
            'Off-by-one errors: using `<= n` instead of `< n` on 0-indexed arrays.',
            'Forgetting to update the loop control variable in a `while` loop, creating an infinite loop.',
        ],
        mcqs: [
            {
                id: 'fund-06-q1',
                question: 'Which loop guarantees its body executes at least once even if the condition is initially false?',
                options: ['for', 'while', 'do-while', 'for-of'],
                correctIndex: 2,
                explanation: 'do-while checks its continuation condition at the end of the body.',
            },
            {
                id: 'fund-06-q2',
                question: 'How many times does the inner statement run in `for(i=0; i<n; i++) for(j=0; j<n; j++)`?',
                options: ['2n', 'n log n', 'n^2', 'n(n+1)/2'],
                correctIndex: 2,
                explanation: 'Each of the n outer iterations runs n inner iterations -> n * n = n^2.',
            },
            {
                id: 'fund-06-q3',
                question: 'What does `continue` do inside a `for` loop?',
                options: ['Terminates the entire function', 'Exits the loop completely', 'Jumps to the loop increment step for the next iteration', 'Resets i to 0'],
                correctIndex: 2,
                explanation: 'continue skips remaining body statements and advances to the next iteration.',
            },
        ],
        exercises: [
            {
                id: 'fund-06-ex1',
                level: 'Short',
                title: 'Reverse Digits of an Integer',
                prompt: 'Reverse the digits of n = 12345 using a while loop.',
                expectedOutput: '54321',
                hint: 'Repeatedly extract n % 10, append rev = rev * 10 + digit, and divide n by 10.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 12345, rev = 0;
    while (n > 0) { rev = rev * 10 + (n % 10); n /= 10; }
    cout << rev << "\\n";
    return 0;
}`,
                jsSolution: `let n = 12345, rev = 0;
while (n > 0) { rev = rev * 10 + (n % 10); n = Math.floor(n / 10); }
console.log(rev);`,
                complexity: 'Time: O(log n) | Space: O(1)',
            },
            {
                id: 'fund-06-ex2',
                level: 'Intermediate',
                title: 'Centered Number Pyramid',
                prompt: 'Print a 3-row centered pyramid of asterisks.',
                expectedOutput: '  *\n ***\n*****',
                hint: 'Row r (1-indexed) prints (rows - r) spaces followed by (2*r - 1) stars.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int rows = 3;
    for (int r = 1; r <= rows; r++)
        cout << string(rows - r, ' ') << string(2 * r - 1, '*') << "\\n";
    return 0;
}`,
                jsSolution: `const rows = 3;
for (let r = 1; r <= rows; r++)
  console.log(' '.repeat(rows - r) + '*'.repeat(2 * r - 1));`,
                complexity: 'Time: O(rows^2) | Space: O(rows)',
            },
            {
                id: 'fund-06-ex3',
                level: 'Advanced',
                title: 'Prime Factor Decomposition',
                prompt: 'Print all prime factors of n = 84 in ascending order.',
                expectedOutput: '2 2 3 7',
                hint: 'Test divisors d from 2 while d * d <= n, dividing out d repeatedly; if n > 1 print remaining n.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int n = 84;
    for (int d = 2; d * d <= n; d++) {
        while (n % d == 0) { cout << d << " "; n /= d; }
    }
    if (n > 1) cout << n;
    return 0;
}`,
                jsSolution: `let n = 84, out = [];
for (let d = 2; d * d <= n; d++) {
  while (n % d === 0) { out.push(d); n /= d; }
}
if (n > 1) out.push(n);
console.log(out.join(' '));`,
                complexity: 'Time: O(sqrt(n)) | Space: O(1)',
            },
        ],
    },
    {
        id: 'fund-07-functions',
        path: 'fundamentals',
        number: 7,
        title: 'Functions, Scope & Recursion',
        difficulty: 'Medium',
        estimatedMinutes: 30,
        subtopics: [
            'Function declaration & definition',
            'Parameters & arguments',
            'Return values',
            'Scope & lifetime',
            'Pass by value vs pass by reference',
            'Recursion basics',
        ],
        explanation: 'Functions decompose complex systems into cohesive, testable units. In C++, parameters pass by value (copy) by default unless marked with `&` (pass by reference), which lets you mutate caller variables or avoid expensive copies of large vectors (`const vector<int>&`). In JavaScript, primitives pass by value while objects and arrays pass by reference to the underlying object. Recursion solves self-similar problems by combining a clear base case with a smaller recursive call.',
        definitions: [
            { term: 'Pass by Value', meaning: 'Copies the argument into the parameter; mutating the parameter does not alter the caller’s variable.' },
            { term: 'Pass by Reference (&)', meaning: 'Aliases the caller’s memory directly in C++, enabling zero-copy reads (`const T&`) or in-place mutation.' },
            { term: 'Base Case', meaning: 'The non-recursive stopping condition that prevents infinite recursion and stack overflow.' },
        ],
        realWorldExamples: [
            'Passing `const vector<int>&` to avoid O(n) copying inside recursive algorithms.',
            'Traversing nested JSON trees or directory hierarchies with recursion.',
        ],
        cppExample: `#include <iostream>
using namespace std;

void scaleInPlace(int& value, int factor) { value *= factor; }

int factorial(int n) {
    if (n <= 1) return 1; // Base case
    return n * factorial(n - 1);
}

int main() {
    int x = 5;
    scaleInPlace(x, 2);
    cout << "scaled=" << x << ", 5!=" << factorial(5) << "\\n";
    return 0;
}`,
        jsExample: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
const state = { value: 5 };
const scaleInPlace = (obj, factor) => { obj.value *= factor; };
scaleInPlace(state, 2);
console.log(\`scaled=\${state.value}, 5!=\${factorial(5)}\`);`,
        lineByLine: [
            { line: 'void scaleInPlace(int& value, int factor)', note: 'Reference & modifies x directly in caller memory.' },
            { line: 'if (n <= 1) return 1;', note: 'Mandatory base case stopping the call stack.' },
        ],
        expectedOutput: 'scaled=10, 5!=120',
        commonMistakes: [
            'Forgetting the base case in a recursive function, triggering Stack Overflow.',
            'Passing large C++ vectors by value inside a loop or recursion, silently turning O(n) into O(n^2).',
        ],
        mcqs: [
            {
                id: 'fund-07-q1',
                question: 'Why should read-only vector parameters in C++ use `const vector<int>&`?',
                options: [
                    'It allows modifying elements inside the function',
                    'It avoids copying the entire vector while preventing accidental mutation',
                    'It allocates the vector on the stack',
                    'It is required for return statements',
                ],
                correctIndex: 1,
                explanation: 'const reference gives O(1) pass-by-reference speed with compile-time immutability.',
            },
            {
                id: 'fund-07-q2',
                question: 'What happens when a recursive function omits its base case?',
                options: ['Returns 0 automatically', 'Compiles into a loop', 'Exhausts the call stack (Stack Overflow)', 'Skips execution'],
                correctIndex: 2,
                explanation: 'Unbounded recursive calls push stack frames until process stack memory is exhausted.',
            },
            {
                id: 'fund-07-q3',
                question: 'What is the scope of a `let` variable declared inside an `if { ... }` block?',
                options: ['Global scope', 'Function-wide scope', 'Block-scoped to that if block', 'File-wide scope'],
                correctIndex: 2,
                explanation: 'Both `let` and `const` are strictly block-scoped.',
            },
        ],
        exercises: [
            {
                id: 'fund-07-ex1',
                level: 'Short',
                title: 'Recursive Sum of Digits',
                prompt: 'Compute the sum of digits of 947 recursively.',
                expectedOutput: '20',
                hint: 'Base case n === 0 returns 0; else (n % 10) + sumDigits(floor(n / 10)).',
                cppSolution: `#include <iostream>
using namespace std;
int sumDigits(int n) { return n == 0 ? 0 : (n % 10) + sumDigits(n / 10); }
int main() { cout << sumDigits(947) << "\\n"; return 0; }`,
                jsSolution: `const sumDigits = (n) => (n === 0 ? 0 : (n % 10) + sumDigits(Math.floor(n / 10)));
console.log(sumDigits(947));`,
                complexity: 'Time: O(log n) | Space: O(log n)',
            },
            {
                id: 'fund-07-ex2',
                level: 'Intermediate',
                title: 'In-Place Min & Max via Output References',
                prompt: 'Write a function returning both min and max of [8, 3, 15, 1, 9].',
                expectedOutput: 'min=1, max=15',
                hint: 'Use out-references in C++ or return [min, max] in JS.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
void minMax(const vector<int>& a, int& mn, int& mx) {
    mn = mx = a[0];
    for (int x : a) { if (x < mn) mn = x; if (x > mx) mx = x; }
}
int main() {
    int mn, mx; minMax({8,3,15,1,9}, mn, mx);
    cout << "min=" << mn << ", max=" << mx << "\\n";
    return 0;
}`,
                jsSolution: `function minMax(a) {
  let mn = a[0], mx = a[0];
  for (const x of a) { if (x < mn) mn = x; if (x > mx) mx = x; }
  return [mn, mx];
}
const [mn, mx] = minMax([8, 3, 15, 1, 9]);
console.log(\`min=\${mn}, max=\${mx}\`);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-07-ex3',
                level: 'Advanced',
                title: 'Recursive Binary Power',
                prompt: 'Implement power(2, 10) recursively in O(log n) calls.',
                expectedOutput: '1024',
                hint: 'Compute half = power(b, Math.floor(e / 2)) once; return half * half * (e % 2 ? b : 1).',
                cppSolution: `#include <iostream>
using namespace std;
long long power(long long b, int e) {
    if (e == 0) return 1;
    long long h = power(b, e / 2);
    return (e % 2 == 0) ? h * h : h * h * b;
}
int main() { cout << power(2, 10) << "\\n"; return 0; }`,
                jsSolution: `function power(b, e) {
  if (e === 0) return 1;
  const h = power(b, e >> 1);
  return e % 2 === 0 ? h * h : h * h * b;
}
console.log(power(2, 10));`,
                complexity: 'Time: O(log e) | Space: O(log e)',
            },
        ],
    },
    {
        id: 'fund-08-arrays',
        path: 'fundamentals',
        number: 8,
        title: 'Arrays & Matrices',
        difficulty: 'Easy',
        estimatedMinutes: 30,
        subtopics: [
            '1D arrays',
            '2D arrays / matrices',
            'Traversal',
            'Searching & sorting basics',
            'Common array operations',
        ],
        explanation: 'Arrays store elements in contiguous memory slots, providing O(1) random access by index (`base + i * elementSize`) and outstanding CPU cache locality. 2D matrices store rows of arrays for grids, images, and tables. Inserting or deleting in the middle costs O(n) because trailing elements must shift.',
        definitions: [
            { term: 'Contiguous Memory', meaning: 'Elements sit back-to-back in RAM, allowing O(1) pointer arithmetic indexing.' },
            { term: 'Row-Major Order', meaning: 'Storing each matrix row sequentially in memory — iterate rows outside, columns inside for cache speed.' },
        ],
        realWorldExamples: [
            'Time-series sensor readings stored in contiguous buffers for fast rolling averages.',
            '2D game maps and spreadsheet grids represented as m × n matrices.',
        ],
        cppExample: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> a = {42, 17, 93, 8, 25};
    sort(a.begin(), a.end());
    for (int x : a) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
        jsExample: `const a = [42, 17, 93, 8, 25];
// Always supply numeric comparator in JavaScript!
a.sort((x, y) => x - y);
console.log(a.join(" "));`,
        lineByLine: [
            { line: 'a.sort((x, y) => x - y);', note: 'Without a comparator, JS sorts numbers alphabetically ("17" before "8")!' },
            { line: 'for (int x : a)', note: 'C++ range-based for loop eliminates index-bounds typos.' },
        ],
        expectedOutput: '8 17 25 42 93',
        commonMistakes: [
            'Calling `[10, 2, 1].sort()` in JavaScript without `(a, b) => a - b` — produces `[1, 10, 2]`!',
            'Accessing `arr[n]` in C++ (undefined behavior) instead of `arr[n - 1]`.',
        ],
        mcqs: [
            {
                id: 'fund-08-q1',
                question: 'What is the time complexity of reading `arr[index]` in a contiguous array?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                correctIndex: 0,
                explanation: 'Memory address is computed directly via base + index * stride in O(1).',
            },
            {
                id: 'fund-08-q2',
                question: 'What does `[10, 2, 30].sort()` return in JavaScript when no comparator is passed?',
                options: ['[2, 10, 30]', '[10, 2, 30]', '[10, 30, 2]', '[30, 10, 2]'],
                correctIndex: 1,
                explanation: 'Default Array.prototype.sort compares elements as UTF-16 strings: "10" < "2" < "30" because "1" < "2" < "3", yielding [10, 2, 30]. Always pass (a, b) => a - b for numeric sorting.',
            },
            {
                id: 'fund-08-q3',
                question: 'What is the worst-case time complexity of inserting an element at index 0 of a dynamic array?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
                correctIndex: 2,
                explanation: 'All n existing elements must shift one slot to the right.',
            },
        ],
        exercises: [
            {
                id: 'fund-08-ex1',
                level: 'Short',
                title: 'Reverse Array In-Place',
                prompt: 'Reverse [1, 2, 3, 4, 5] in-place using two pointers.',
                expectedOutput: '[5,4,3,2,1]',
                hint: 'Swap arr[l] and arr[r] while l < r.',
                cppSolution: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;
int main() {
    vector<int> a = {1,2,3,4,5};
    for (int l = 0, r = a.size() - 1; l < r; l++, r--) swap(a[l], a[r]);
    for (int x : a) cout << x << " ";
    return 0;
}`,
                jsSolution: `const a = [1, 2, 3, 4, 5];
for (let l = 0, r = a.length - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
console.log(JSON.stringify(a));`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-08-ex2',
                level: 'Intermediate',
                title: 'Matrix Main & Secondary Diagonal Sum',
                prompt: 'Compute the sum of both diagonals of [[1,2,3],[4,5,6],[7,8,9]] without double-counting the center.',
                expectedOutput: '25',
                hint: 'Add mat[i][i] and mat[i][n-1-i]; subtract center once if n is odd.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<vector<int>> m = {{1,2,3},{4,5,6},{7,8,9}};
    int n = m.size(), s = 0;
    for (int i = 0; i < n; i++) s += m[i][i] + m[i][n - 1 - i];
    if (n % 2) s -= m[n/2][n/2];
    cout << s << "\\n";
    return 0;
}`,
                jsSolution: `const m = [[1,2,3],[4,5,6],[7,8,9]], n = m.length;
let s = 0;
for (let i = 0; i < n; i++) s += m[i][i] + m[i][n - 1 - i];
if (n % 2 === 1) s -= m[n >> 1][n >> 1];
console.log(s);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-08-ex3',
                level: 'Advanced',
                title: 'Prefix Sum Range Queries',
                prompt: 'Build a prefix sum array over [2, 4, 6, 8, 10] and answer range sum [1..3] in O(1).',
                expectedOutput: '18',
                hint: 'pre[r + 1] - pre[l] gives sum(l..r) cleanly.',
                cppSolution: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> a = {2,4,6,8,10}, pre(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); i++) pre[i + 1] = pre[i] + a[i];
    cout << pre[4] - pre[1] << "\\n";
    return 0;
}`,
                jsSolution: `const a = [2, 4, 6, 8, 10], pre = [0];
for (const x of a) pre.push(pre[pre.length - 1] + x);
console.log(pre[4] - pre[1]);`,
                complexity: 'Build: O(n) | Query: O(1)',
            },
        ],
    },
    {
        id: 'fund-09-strings',
        path: 'fundamentals',
        number: 9,
        title: 'Strings & Text Processing',
        difficulty: 'Easy',
        estimatedMinutes: 25,
        subtopics: [
            'String creation & manipulation',
            'String traversal',
            'Common string operations',
            'C++ std::string vs JS strings',
        ],
        explanation: 'Strings represent sequences of characters. A crucial architectural difference: `std::string` in C++ is MUTABLE (`s[0] = \'A\'` edits in-place in O(1)), whereas JavaScript strings are IMMUTABLE (modifying a character or concatenating inside a loop allocates a new string copy; collect chunks in an array and `.join(\'\')` for O(n) performance).',
        definitions: [
            { term: 'Immutable String (JS)', meaning: 'Once created, characters cannot be changed in-place; transformations return brand-new strings.' },
            { term: 'Mutable Buffer (C++ std::string)', meaning: 'Dynamically resized contiguous char buffer supporting O(1) amortized push_back and in-place mutation.' },
        ],
        realWorldExamples: [
            'Sanitizing user inputs, slugifying URLs, and tokenizing search queries.',
            'Checking character frequency histograms in O(n) for spell-checkers and anagram detectors.',
        ],
        cppExample: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s = "codeverse";
    s[0] = 'C'; // Mutable in-place in C++
    reverse(s.begin(), s.end());
    cout << s << " (len=" << s.size() << ")\\n";
    return 0;
}`,
        jsExample: `const s = "codeverse";
const capitalized = "C" + s.slice(1); // Immutable in JS
const reversed = capitalized.split('').reverse().join('');
console.log(\`\${reversed} (len=\${reversed.length})\`);`,
        lineByLine: [
            { line: 's[0] = \'C\';', note: 'Mutates the first character directly in C++ memory.' },
            { line: 'capitalized.split(\'\').reverse().join(\'\')', note: 'Standard JS idiom since strings are immutable.' },
        ],
        expectedOutput: 'esrevedoC (len=9)',
        commonMistakes: [
            'Attempting `str[0] = "C"` in JavaScript and wondering why `str` did not change.',
            'Writing `s = s + ch` instead of `s += ch` in C++ loops — `s + ch` copies the whole string every iteration (O(n^2))!',
        ],
        cppVsJsNote: 'C++ std::string is mutable and supports O(1) push_back/in-place edits; JS strings are immutable UTF-16 sequences.',
        mcqs: [
            {
                id: 'fund-09-q1',
                question: 'In C++, why is `s += c` vastly faster than `s = s + c` inside a loop of 100,000 characters?',
                options: [
                    '+= mutates in-place in O(1) amortized, while + creates a full copy every time (O(n^2))',
                    '+ does not support chars',
                    '+= uses recursion',
                    'They have identical complexity',
                ],
                correctIndex: 0,
                explanation: 'Appending in-place avoids copying the growing prefix on every single iteration.',
            },
            {
                id: 'fund-09-q2',
                question: 'What is `s` after running `let s = "hi"; s[0] = "H";` in JavaScript?',
                options: ['"Hi"', '"hi"', '"H"', 'Throws SyntaxError'],
                correctIndex: 1,
                explanation: 'JS strings are immutable; index assignment is silently ignored in sloppy mode (or throws TypeError in strict mode).',
            },
            {
                id: 'fund-09-q3',
                question: 'What is the ASCII code of lowercase letter \'a\'?',
                options: ['65', '97', '48', '32'],
                correctIndex: 1,
                explanation: '\'A\' is 65, \'a\' is 97, and \'0\' is 48.',
            },
        ],
        exercises: [
            {
                id: 'fund-09-ex1',
                level: 'Short',
                title: 'Count Vowels',
                prompt: 'Count the vowels (a, e, i, o, u, case-insensitive) in "CodeVerse Engineering".',
                expectedOutput: '8',
                hint: 'Lowercase each character and check membership in "aeiou".',
                cppSolution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s = "CodeVerse Engineering", v = "aeiou";
    int cnt = 0;
    for (char c : s) if (v.find(tolower(c)) != string::npos) cnt++;
    cout << cnt << "\\n";
    return 0;
}`,
                jsSolution: `const s = "CodeVerse Engineering";
const cnt = [...s.toLowerCase()].filter((c) => "aeiou".includes(c)).length;
console.log(cnt);`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-09-ex2',
                level: 'Intermediate',
                title: 'Title Case Sentence',
                prompt: 'Capitalize the first character of every word in "master data structures today".',
                expectedOutput: 'Master Data Structures Today',
                hint: 'Capitalize index 0 and every character preceded by a space.',
                cppSolution: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s = "master data structures today";
    for (size_t i = 0; i < s.size(); i++)
        if (i == 0 || s[i - 1] == ' ') s[i] = toupper(s[i]);
    cout << s << "\\n";
    return 0;
}`,
                jsSolution: `const s = "master data structures today";
console.log(s.split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
            {
                id: 'fund-09-ex3',
                level: 'Advanced',
                title: 'Check String Rotation',
                prompt: 'Determine if "erbottlewat" is a rotation of "waterbottle" in O(n) time.',
                expectedOutput: 'true',
                hint: 'b is a rotation of a iff a.length === b.length and (a + a).includes(b)!',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string a = "waterbottle", b = "erbottlewat";
    bool ok = a.size() == b.size() && (a + a).find(b) != string::npos;
    cout << boolalpha << ok << "\\n";
    return 0;
}`,
                jsSolution: `const a = "waterbottle", b = "erbottlewat";
console.log(a.length === b.length && (a + a).includes(b));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    {
        id: 'fund-10-pointers',
        path: 'fundamentals',
        number: 10,
        title: 'Pointers & References (C++)',
        difficulty: 'Medium',
        estimatedMinutes: 35,
        subtopics: [
            'Memory addresses (&)',
            'Pointer variables (*)',
            'Dereferencing',
            'Dynamic memory basics (new/delete & smart pointers)',
            'References vs pointers',
        ],
        explanation: 'Pointers give C++ direct, low-level control over RAM. Every variable lives at a numeric memory address obtainable with `&x`. A pointer `int* ptr = &x` stores that address, and dereferencing `*ptr` reads or writes the value stored there. Modern C++ prefers references (`int&`) when nullability is not needed and RAII smart pointers (`std::unique_ptr`) over raw `new`/`delete` to eliminate memory leaks.',
        definitions: [
            { term: 'Pointer (T*)', meaning: 'A variable holding the memory address of another object; can be null (`nullptr`) and reseated.' },
            { term: 'Dereference (*ptr)', meaning: 'Follows a stored memory address to read or mutate the underlying target object.' },
            { term: 'Reference (T&)', meaning: 'A non-null, non-reseatable alias bound directly to an existing variable.' },
            { term: 'RAII / unique_ptr', meaning: 'Smart pointer that automatically frees heap memory when leaving scope.' },
        ],
        realWorldExamples: [
            'Linked lists and binary trees link heap-allocated nodes together via `Node* next` pointers.',
            'Game engines pass large mesh buffers by pointer/reference without duplicating gigabytes of vertex data.',
        ],
        cppExample: `#include <iostream>
#include <memory>
using namespace std;

int main() {
    int score = 42;
    int* ptr = &score;   // Stores address of score
    int& ref = score;    // Direct alias to score
    *ptr = 90;           // Mutates score via pointer
    ref += 10;           // Mutates score via reference
    auto heapVal = make_unique<int>(256); // Auto-freed RAII heap memory
    cout << "score=" << score << ", heap=" << *heapVal << "\\n";
    return 0;
}`,
        jsExample: `// JavaScript hides raw memory addresses; objects live on the garbage-collected Heap
const box = { score: 42 };
const alias = box; // Both variables reference the same Heap object
alias.score = 100;
console.log("score=" + box.score);`,
        lineByLine: [
            { line: 'int* ptr = &score;', note: '& extracts the memory address; int* declares a pointer to int.' },
            { line: '*ptr = 90;', note: 'Dereferencing writes 90 directly into score’s memory cell.' },
            { line: 'make_unique<int>(256)', note: 'Allocates on the Heap and guarantees automatic cleanup (zero leaks).' },
        ],
        expectedOutput: 'score=100, heap=256',
        commonMistakes: [
            'Dereferencing a `nullptr` or uninitialized wild pointer — causes immediate Segmentation Fault.',
            'Returning a pointer or reference to a local stack variable (dangling pointer after the function returns).',
        ],
        cppVsJsNote: 'C++ exposes raw pointers, manual/RAII heap control, and references; JS manages all heap references automatically via Garbage Collection.',
        mcqs: [
            {
                id: 'fund-10-q1',
                question: 'What does `*ptr` do when `int* ptr = &x;`?',
                options: ['Multiplies ptr', 'Returns the memory address of ptr', 'Accesses the integer value stored at address ptr', 'Frees ptr'],
                correctIndex: 2,
                explanation: 'The unary * operator dereferences a pointer to access the pointee value.',
            },
            {
                id: 'fund-10-q2',
                question: 'How does a C++ reference (`int&`) differ from a pointer (`int*`)?',
                options: [
                    'A reference must be initialized when declared and cannot be null or rebound',
                    'A reference allocates on the heap',
                    'A pointer cannot be null',
                    'References are slower than pointers',
                ],
                correctIndex: 0,
                explanation: 'References are safer non-null aliases; pointers support nullptr and reassignment.',
            },
            {
                id: 'fund-10-q3',
                question: 'Which modern C++ tool prevents forgetting `delete` on heap allocations?',
                options: ['malloc()', 'std::unique_ptr', 'goto', 'void*'],
                correctIndex: 1,
                explanation: 'std::unique_ptr follows RAII and destroys the heap object automatically when it leaves scope.',
            },
        ],
        exercises: [
            {
                id: 'fund-10-ex1',
                level: 'Short',
                title: 'Pointer Swap',
                prompt: 'Write `swapPtr(int* a, int* b)` to swap x = 10 and y = 20 via pointers.',
                expectedOutput: '20 10',
                hint: 'Check `if (!a || !b) return;`, then swap `*a` and `*b`.',
                cppSolution: `#include <iostream>
using namespace std;
void swapPtr(int* a, int* b) { int t = *a; *a = *b; *b = t; }
int main() {
    int x = 10, y = 20; swapPtr(&x, &y);
    cout << x << " " << y << "\\n";
    return 0;
}`,
                jsSolution: `const box = { x: 10, y: 20 };
[box.x, box.y] = [box.y, box.x];
console.log(box.x, box.y);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-10-ex2',
                level: 'Intermediate',
                title: 'Pointer Arithmetic Array Sum',
                prompt: 'Sum elements of `{3, 6, 9, 12}` by advancing a pointer `p` from `arr` to `arr + 4`.',
                expectedOutput: '30',
                hint: 'Loop `for (int* p = arr; p < arr + 4; ++p) sum += *p;`.',
                cppSolution: `#include <iostream>
using namespace std;
int main() {
    int arr[] = {3, 6, 9, 12}, sum = 0;
    for (int* p = arr; p < arr + 4; ++p) sum += *p;
    cout << sum << "\\n";
    return 0;
}`,
                jsSolution: `const arr = [3, 6, 9, 12];
console.log(arr.reduce((a, b) => a + b, 0));`,
                complexity: 'Time: O(n) | Space: O(1)',
            },
            {
                id: 'fund-10-ex3',
                level: 'Advanced',
                title: 'Dynamic RAII Buffer Allocation',
                prompt: 'Allocate a heap array of size n = 5 using `std::unique_ptr<int[]>`, fill squares 1..25, and sum them.',
                expectedOutput: '55',
                hint: 'Use `auto buf = make_unique<int[]>(n);` in C++.',
                cppSolution: `#include <iostream>
#include <memory>
using namespace std;
int main() {
    int n = 5, sum = 0;
    auto buf = make_unique<int[]>(n);
    for (int i = 0; i < n; i++) { buf[i] = (i + 1) * (i + 1); sum += buf[i]; }
    cout << sum << "\\n";
    return 0;
}`,
                jsSolution: `const buf = Int32Array.from({ length: 5 }, (_, i) => (i + 1) ** 2);
console.log(buf.reduce((a, b) => a + b, 0));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
    {
        id: 'fund-11-additional',
        path: 'fundamentals',
        number: 11,
        title: 'Structures, Enums, Exceptions & Problem-Solving',
        difficulty: 'Medium',
        estimatedMinutes: 35,
        subtopics: [
            'Structures & Enums',
            'File handling basics',
            'Exception handling basics',
            'Debugging basics',
            'Basic memory management',
            'Problem-solving techniques',
        ],
        explanation: 'Production code combines structured records (`struct`, `enum class`), resilient error handling (`try / catch / throw`), file persistence, systematic debugging (rubber-ducking, assertions, dry-run tracing), and structured problem-solving (Clarify Constraints -> Brute Force -> Bottleneck Analysis -> Optimal Pattern -> Edge Cases).',
        definitions: [
            { term: 'struct / enum class', meaning: 'Composite record grouping related fields and strongly-typed named constants.' },
            { term: 'Exception Handling', meaning: 'Separating normal execution from error recovery via `try`, `throw`, and `catch`.' },
            { term: 'Invariant Assertion', meaning: 'Explicit runtime check confirming assumptions during debugging before corruption spreads.' },
        ],
        realWorldExamples: [
            'Parsing configuration files inside a `try/catch` block so malformed lines surface clear errors instead of crashing.',
            'Using scoped enums (`enum class Status { Pending, Active, Failed }`) to eliminate magic numbers.',
        ],
        cppExample: `#include <iostream>
#include <stdexcept>
using namespace std;

enum class Status { Ready, Failed };
struct Job { int id; Status state; };

double safeDivide(double a, double b) {
    if (b == 0) throw invalid_argument("Division by zero");
    return a / b;
}

int main() {
    Job j{101, Status::Ready};
    try {
        cout << "Job #" << j.id << " -> " << safeDivide(10, 2) << "\\n";
    } catch (const exception& e) {
        cerr << "Error: " << e.what() << "\\n";
    }
    return 0;
}`,
        jsExample: `const Status = Object.freeze({ READY: 'READY', FAILED: 'FAILED' });
const job = { id: 101, state: Status.READY };

function safeDivide(a, b) {
  if (b === 0) throw new Error('Division by zero');
  return a / b;
}

try {
  console.log(\`Job #\${job.id} -> \${safeDivide(10, 2)}\`);
} catch (err) {
  console.error('Error:', err.message);
}`,
        lineByLine: [
            { line: 'enum class Status { Ready, Failed };', note: 'Scoped enum prevents implicit int collisions.' },
            { line: 'throw invalid_argument(...)', note: 'Propagates structured error up to the nearest catch handler.' },
        ],
        expectedOutput: 'Job #101 -> 5',
        commonMistakes: [
            'Swallowing exceptions with an empty `catch {}` block, hiding root causes during debugging.',
            'Jumping straight into coding before testing edge cases (empty array, 0, negatives, duplicates) on paper.',
        ],
        mcqs: [
            {
                id: 'fund-11-q1',
                question: 'Why is `enum class` preferred over plain `enum` in modern C++?',
                options: [
                    'It prevents naming collisions and blocks unsafe implicit integer conversion',
                    'It runs on the GPU',
                    'It replaces all loops',
                    'It automatically writes to disk',
                ],
                correctIndex: 0,
                explanation: 'Scoped enums require `EnumName::Value` qualification and strong typing.',
            },
            {
                id: 'fund-11-q2',
                question: 'What is the best FIRST step when tackling an unfamiliar coding problem?',
                options: [
                    'Immediately write nested loops',
                    'Read constraints, clarify edge cases, and trace small examples by hand',
                    'Copy random template code',
                    'Optimize memory before correctness',
                ],
                correctIndex: 1,
                explanation: 'Input constraints (e.g., n <= 10^5 implies O(n log n) or O(n)) immediately guide algorithm choice.',
            },
            {
                id: 'fund-11-q3',
                question: 'In a try-catch-finally block in JavaScript, when does `finally` run?',
                options: ['Only on error', 'Only when no error occurs', 'Always, whether an exception was thrown or not', 'Never in async functions'],
                correctIndex: 2,
                explanation: 'finally is ideal for releasing file handles, timers, or locks deterministically.',
            },
        ],
        exercises: [
            {
                id: 'fund-11-ex1',
                level: 'Short',
                title: 'Structured Record Summary',
                prompt: 'Define a Student struct/object with name="Ali" and gpa=3.85 and print a formatted record.',
                expectedOutput: 'Ali (GPA: 3.85)',
                hint: 'Group name and gpa into a struct in C++ or object literal in JS.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
struct Student { string name; double gpa; };
int main() {
    Student s{"Ali", 3.85};
    cout << s.name << " (GPA: " << s.gpa << ")\\n";
    return 0;
}`,
                jsSolution: `const student = { name: "Ali", gpa: 3.85 };
console.log(\`\${student.name} (GPA: \${student.gpa})\`);`,
                complexity: 'Time: O(1) | Space: O(1)',
            },
            {
                id: 'fund-11-ex2',
                level: 'Intermediate',
                title: 'Safe JSON / Integer Parser with Try-Catch',
                prompt: 'Write a helper parsing "42a" safely, returning fallback -1 on invalid input.',
                expectedOutput: '-1',
                hint: 'Catch conversion exceptions or validate NaN/trailing characters.',
                cppSolution: `#include <iostream>
#include <string>
using namespace std;
int safeParse(const string& s) {
    try {
        size_t pos = 0;
        int v = stoi(s, &pos);
        return pos == s.size() ? v : -1;
    } catch (...) { return -1; }
}
int main() { cout << safeParse("42a") << "\\n"; return 0; }`,
                jsSolution: `function safeParse(s) {
  return /^-?\\d+$/.test(s.trim()) ? Number(s) : -1;
}
console.log(safeParse("42a"));`,
                complexity: 'Time: O(L) | Space: O(1)',
            },
            {
                id: 'fund-11-ex3',
                level: 'Advanced',
                title: 'Constraint-Driven Bottleneck Upgrade',
                prompt: 'Explain and code how replacing O(n^2) pair search with a Hash Set solves duplicate detection for n = 10^5.',
                expectedOutput: 'true',
                hint: 'Insert elements into a Set and return true on first collision.',
                cppSolution: `#include <iostream>
#include <vector>
#include <unordered_set>
using namespace std;
bool hasDup(const vector<int>& a) {
    unordered_set<int> s;
    for (int x : a) if (!s.insert(x).second) return true;
    return false;
}
int main() { cout << boolalpha << hasDup({4,1,7,4,9}) << "\\n"; return 0; }`,
                jsSolution: `const hasDup = (a) => new Set(a).size !== a.length;
console.log(hasDup([4, 1, 7, 4, 9]));`,
                complexity: 'Time: O(n) | Space: O(n)',
            },
        ],
    },
];

export const FUNDAMENTALS_MODULES = BASE_FUNDAMENTALS_MODULES.map((mod) => {
    const extra = FUNDAMENTALS_EXTRA_QUESTIONS[mod.id];
    if (!extra) return mod;
    return {
        ...mod,
        mcqs: [...mod.mcqs, ...extra.mcqs],
        exercises: [...mod.exercises, ...extra.exercises],
    };
});
