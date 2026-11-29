export const LESSONS = [
    // ===================== C++ TRACK =====================
    {
        id: 'cpp-variables',
        language: 'cpp',
        track: 'fundamentals',
        order: 1,
        title: 'Variables, Types & Output',
        subtitle: 'Static typing, memory sizes, and stream output with std::cout',
        durationMinutes: 6,
        xp: 60,
        summary: 'C++ is statically typed: every variable declares the exact kind of data it holds so the compiler allocates precise memory upfront.',
        keyPoints: [
            'Use int for whole numbers, double for decimals, bool for true/false, and std::string for text.',
            'std::cout streams values to standard output using the insertion operator <<.',
            'Type inference with auto lets the compiler deduce the type from the initializer.',
        ],
        syntaxRows: [
            { construct: 'Integer', example: 'int score = 95;', purpose: '32-bit signed whole number' },
            { construct: 'Decimal', example: 'double ratio = 3.14;', purpose: '64-bit floating-point value' },
            { construct: 'String', example: 'std::string name = "Ada";', purpose: 'Dynamic character sequence' },
            { construct: 'Output', example: 'std::cout << name << std::endl;', purpose: 'Prints value with newline' },
        ],
        diagramTitle: 'Stack Frame Memory Allocation',
        diagramNodes: [
            { label: 'int level', value: '4', detail: '4 bytes · 0x7ffe10a0', accent: 'sky' },
            { label: 'double speed', value: '9.81', detail: '8 bytes · 0x7ffe10a4', accent: 'emerald' },
            { label: 'std::string hero', value: '"Nova"', detail: 'Heap buffer · len 4', accent: 'amber' },
        ],
        starterCode: `#include <iostream>
#include <string>

int main() {
    std::string craft = "Orbiter";
    int thrust = 420;
    double efficiency = 0.94;

    std::cout << "Craft: " << craft << std::endl;
    std::cout << "Output: " << thrust * efficiency << std::endl;
    return 0;
}`,
        challengePrompt: 'Change thrust to 500 and run the program to verify the new output includes 470.',
        expectedOutputContains: '470',
        solutionCode: `#include <iostream>
#include <string>

int main() {
    std::string craft = "Orbiter";
    int thrust = 500;
    double efficiency = 0.94;

    std::cout << "Craft: " << craft << std::endl;
    std::cout << "Output: " << thrust * efficiency << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-control-flow',
        language: 'cpp',
        track: 'fundamentals',
        order: 2,
        title: 'Control Flow & Loops',
        subtitle: 'Branching conditions and deterministic iteration with for and while',
        durationMinutes: 8,
        xp: 75,
        summary: 'Control structures steer program execution based on boolean conditions and repeat computations efficiently without code duplication.',
        keyPoints: [
            'if / else if / else evaluates boolean expressions top to bottom.',
            'for loops combine initialization, condition, and step in one compact header.',
            'Use modulo (%) to test divisibility and alternating patterns.',
        ],
        syntaxRows: [
            { construct: 'Branch', example: 'if (x > 10) { ... } else { ... }', purpose: 'Conditional execution' },
            { construct: 'Counted Loop', example: 'for (int i = 1; i <= 5; i++)', purpose: 'Fixed iteration range' },
            { construct: 'Condition Loop', example: 'while (energy > 0) { ... }', purpose: 'Repeats while true' },
        ],
        diagramTitle: 'For-Loop Execution Cycle',
        diagramNodes: [
            { label: '1. Initialize', value: 'int i = 1', detail: 'Runs once before loop', accent: 'sky' },
            { label: '2. Condition', value: 'i <= 5', detail: 'Checked each pass', accent: 'amber' },
            { label: '3. Body & Step', value: 'sum += i; i++', detail: 'Accumulates & advances', accent: 'emerald' },
        ],
        starterCode: `#include <iostream>

int main() {
    int sum = 0;
    for (int i = 1; i <= 6; i++) {
        if (i % 2 == 0) {
            sum += i;
        }
    }
    std::cout << "Even sum: " << sum << std::endl;
    return 0;
}`,
        challengePrompt: 'Update the loop upper bound from 6 to 10 so the even sum prints 30.',
        expectedOutputContains: '30',
        solutionCode: `#include <iostream>

int main() {
    int sum = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) {
            sum += i;
        }
    }
    std::cout << "Even sum: " << sum << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-functions',
        language: 'cpp',
        track: 'fundamentals',
        order: 3,
        title: 'Functions & Decomposition',
        subtitle: 'Reusable typed functions, parameters, and return values',
        durationMinutes: 8,
        xp: 80,
        summary: 'Functions isolate logic into named, testable units with explicit input parameter types and a declared return type.',
        keyPoints: [
            'Declare the return type before the function name (or void when returning nothing).',
            'Pass large containers by reference (&) in production C++ to avoid unnecessary copies.',
            'Pure functions produce deterministic outputs from their arguments alone.',
        ],
        syntaxRows: [
            { construct: 'Signature', example: 'int square(int n)', purpose: 'Accepts int, returns int' },
            { construct: 'Reference Param', example: 'void scale(vector<int>& v)', purpose: 'Modifies caller container' },
            { construct: 'Return', example: 'return n * n;', purpose: 'Exits function with value' },
        ],
        diagramTitle: 'Call Stack Frame',
        diagramNodes: [
            { label: 'main()', value: 'calls power(2, 5)', detail: 'Pushes caller frame', accent: 'sky' },
            { label: 'power(2, 5)', value: 'result = 32', detail: 'Computes locally', accent: 'amber' },
            { label: 'Return', value: '32 -> main()', detail: 'Frame popped cleanly', accent: 'emerald' },
        ],
        starterCode: `#include <iostream>

int power(int base, int exp) {
    int result = 1;
    for (int i = 0; i < exp; i++) {
        result *= base;
    }
    return result;
}

int main() {
    std::cout << "2^5 = " << power(2, 5) << std::endl;
    std::cout << "3^3 = " << power(3, 3) << std::endl;
    return 0;
}`,
        challengePrompt: 'Call power(2, 8) and print it so the console output contains 256.',
        expectedOutputContains: '256',
        solutionCode: `#include <iostream>

int power(int base, int exp) {
    int result = 1;
    for (int i = 0; i < exp; i++) {
        result *= base;
    }
    return result;
}

int main() {
    std::cout << "2^5 = " << power(2, 5) << std::endl;
    std::cout << "2^8 = " << power(2, 8) << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-vectors',
        language: 'cpp',
        track: 'fundamentals',
        order: 4,
        title: 'Vectors & STL Containers',
        subtitle: 'Dynamic contiguous arrays with std::vector and range loops',
        durationMinutes: 9,
        xp: 90,
        summary: 'std::vector is the workhorse sequence container in modern C++. It grows dynamically while keeping elements contiguous in memory for cache speed.',
        keyPoints: [
            'Append items in amortized O(1) time with .push_back(value).',
            'Inspect length with .size() and iterate cleanly with range-based for (auto x : vec).',
            'Sort vectors in place with std::sort(vec.begin(), vec.end()).',
        ],
        syntaxRows: [
            { construct: 'Initialize', example: 'vector<int> v = {4, 1, 9};', purpose: 'Dynamic integer array' },
            { construct: 'Append', example: 'v.push_back(12);', purpose: 'Adds element at end' },
            { construct: 'Range Loop', example: 'for (int x : v) { ... }', purpose: 'Visits each element' },
            { construct: 'Sort', example: 'sort(v.begin(), v.end());', purpose: 'Ascending order in-place' },
        ],
        diagramTitle: 'Contiguous Vector Buffer',
        diagramNodes: [
            { label: 'v[0]', value: '12', detail: 'Base pointer + 0', accent: 'sky' },
            { label: 'v[1]', value: '25', detail: 'Base pointer + 4B', accent: 'sky' },
            { label: 'v[2]', value: '40', detail: 'push_back() target', accent: 'emerald' },
        ],
        starterCode: `#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> scores = {42, 18, 95, 64};
    scores.push_back(77);
    std::sort(scores.begin(), scores.end());

    int total = 0;
    for (int s : scores) {
        total += s;
    }
    std::cout << "Count: " << scores.size() << std::endl;
    std::cout << "Highest: " << scores.back() << std::endl;
    std::cout << "Total: " << total << std::endl;
    return 0;
}`,
        challengePrompt: 'Push 100 into scores before sorting so the Highest output prints 100.',
        expectedOutputContains: '100',
        solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> scores = {42, 18, 95, 64};
    scores.push_back(77);
    scores.push_back(100);
    std::sort(scores.begin(), scores.end());

    int total = 0;
    for (int s : scores) {
        total += s;
    }
    std::cout << "Count: " << scores.size() << std::endl;
    std::cout << "Highest: " << scores.back() << std::endl;
    std::cout << "Total: " << total << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-pointers',
        language: 'cpp',
        track: 'fundamentals',
        order: 5,
        title: 'Pointers & Memory Addresses',
        subtitle: 'Addressing memory with & and dereferencing with *',
        durationMinutes: 10,
        xp: 100,
        summary: 'Pointers store the memory address of another variable. Mastering pointers unlocks zero-copy data structures and direct systems programming.',
        keyPoints: [
            'The address-of operator (&x) retrieves where variable x lives in memory.',
            'A pointer declaration (int* ptr) holds an address pointing to an int.',
            'The dereference operator (*ptr) reads or mutates the value stored at that address.',
        ],
        syntaxRows: [
            { construct: 'Address-Of', example: 'int* ptr = &signal;', purpose: 'Stores address of signal' },
            { construct: 'Read Value', example: 'cout << *ptr;', purpose: 'Reads pointed integer' },
            { construct: 'Mutate Target', example: '*ptr = 128;', purpose: 'Updates original variable' },
        ],
        diagramTitle: 'Pointer Indirection Map',
        diagramNodes: [
            { label: 'int signal', value: '64 -> 128', detail: 'Address 0x7ffe10a0', accent: 'emerald' },
            { label: 'int* ptr', value: '0x7ffe10a0', detail: 'Points directly to signal', accent: 'sky' },
            { label: '*ptr = 128', value: 'In-place write', detail: 'Mutates signal via address', accent: 'amber' },
        ],
        starterCode: `#include <iostream>

int main() {
    int signal = 64;
    int* ptr = &signal;

    std::cout << "Address: " << ptr << std::endl;
    std::cout << "Before: " << *ptr << std::endl;

    *ptr = 128;
    std::cout << "After: " << signal << std::endl;
    return 0;
}`,
        challengePrompt: 'Update the value through the pointer (*ptr) to 256 and run to verify After: 256.',
        expectedOutputContains: '256',
        solutionCode: `#include <iostream>

int main() {
    int signal = 64;
    int* ptr = &signal;

    std::cout << "Address: " << ptr << std::endl;
    std::cout << "Before: " << *ptr << std::endl;

    *ptr = 256;
    std::cout << "After: " << signal << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-classes',
        language: 'cpp',
        track: 'oop',
        order: 6,
        title: 'Classes & Encapsulation',
        subtitle: 'Bundling state and behavior with constructors and member methods',
        durationMinutes: 10,
        xp: 110,
        summary: 'Classes let you model domain entities with clear invariants by pairing data members and the methods that operate on them.',
        keyPoints: [
            'Constructors initialize member variables when an object is created.',
            'Member methods operate on the object state via this->member.',
            'Separate public interface methods from internal state details.',
        ],
        syntaxRows: [
            { construct: 'Class Block', example: 'class Drone { public: ... };', purpose: 'Defines custom type' },
            { construct: 'Constructor', example: 'Drone(string id, int hp)', purpose: 'Initializes instance' },
            { construct: 'Instantiate', example: 'Drone unit("A-7", 100);', purpose: 'Constructs object' },
        ],
        diagramTitle: 'Object Instance Layout',
        diagramNodes: [
            { label: 'this.name', value: '"Scout-1"', detail: 'Instance string field', accent: 'sky' },
            { label: 'this.battery', value: '85', detail: 'Mutable numeric state', accent: 'emerald' },
            { label: 'charge(15)', value: 'battery = 100', detail: 'Member method mutation', accent: 'amber' },
        ],
        starterCode: `#include <iostream>
#include <string>

class Rover {
public:
    std::string name;
    int battery;

    Rover(std::string n, int b) {
        this->name = n;
        this->battery = b;
    }

    void charge(int amount) {
        this->battery += amount;
    }
};

int main() {
    Rover unit("Scout-1", 70);
    unit.charge(20);
    std::cout << unit.name << " battery: " << unit.battery << "%" << std::endl;
    return 0;
}`,
        challengePrompt: 'Charge the rover by 30 instead of 20 so the battery reaches 100%.',
        expectedOutputContains: '100%',
        solutionCode: `#include <iostream>
#include <string>

class Rover {
public:
    std::string name;
    int battery;

    Rover(std::string n, int b) {
        this->name = n;
        this->battery = b;
    }

    void charge(int amount) {
        this->battery += amount;
    }
};

int main() {
    Rover unit("Scout-1", 70);
    unit.charge(30);
    std::cout << unit.name << " battery: " << unit.battery << "%" << std::endl;
    return 0;
}`,
    },
    {
        id: 'cpp-dsa-patterns',
        language: 'cpp',
        track: 'dsa',
        order: 7,
        title: 'Two Pointers & Sliding Window in C++',
        subtitle: 'O(n) linear scans, hash tables, and STL algorithms for interviews',
        durationMinutes: 11,
        xp: 120,
        summary: 'High-frequency DSA problems shrink O(n^2) brute-force loops into O(n) single passes by combining two pointers, prefix sums, and unordered_map lookups.',
        keyPoints: [
            'Two pointers move inward or slide forward while maintaining a clear loop invariant.',
            'std::unordered_map gives O(1) average lookup for complement and frequency problems.',
            'Combine std::sort with two pointers to solve interval and pair-sum problems cleanly.',
        ],
        syntaxRows: [
            { construct: 'Hash Map', example: 'unordered_map<int, int> seen;', purpose: 'O(1) key-value lookup' },
            { construct: 'Two Pointers', example: 'int l = 0, r = n - 1;', purpose: 'In-place O(n) traversal' },
            { construct: 'Priority Queue', example: 'priority_queue<int> pq;', purpose: 'O(log n) max-heap ops' },
        ],
        diagramTitle: 'Sliding Window Invariant',
        diagramNodes: [
            { label: 'Window [l..r]', value: 'sum = 14', detail: 'Expands right each step', accent: 'sky' },
            { label: 'Shrink Left', value: 'sum -= nums[l++]', detail: 'Restores target bound', accent: 'amber' },
            { label: 'Best Answer', value: 'O(n) total ops', detail: 'Each index visited <= 2x', accent: 'emerald' },
        ],
        starterCode: `#include <iostream>
#include <vector>

int maxSubarraySum(std::vector<int> nums) {
    int cur = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.size(); i++) {
        cur = std::max(nums[i], cur + nums[i]);
        best = std::max(best, cur);
    }
    return best;
}

int main() {
    std::vector<int> data = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    std::cout << "Kadane Max: " << maxSubarraySum(data) << std::endl;
    return 0;
}`,
        challengePrompt: 'Append 5 to the end of data (after 4) so Kadane Max prints 10.',
        expectedOutputContains: 'Kadane Max: 10',
        solutionCode: `#include <iostream>
#include <vector>

int maxSubarraySum(std::vector<int> nums) {
    int cur = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.size(); i++) {
        cur = std::max(nums[i], cur + nums[i]);
        best = std::max(best, cur);
    }
    return best;
}

int main() {
    std::vector<int> data = {-2, 1, -3, 4, -1, 2, 1, -5, 4, 5};
    std::cout << "Kadane Max: " << maxSubarraySum(data) << std::endl;
    return 0;
}`,
    },
    // ===================== JAVASCRIPT TRACK =====================
    {
        id: 'js-bindings',
        language: 'javascript',
        track: 'fundamentals',
        order: 1,
        title: 'Bindings, Types & Templates',
        subtitle: 'Block-scoped const/let, strict equality, and template literals',
        durationMinutes: 6,
        xp: 60,
        summary: 'Modern JavaScript relies on const by default, let only when reassignment is necessary, and template literals for crisp string interpolation.',
        keyPoints: [
            'Prefer const to prevent accidental reassignment; use let for counters and accumulators.',
            'Always compare values with strict equality (===) to avoid unexpected type coercion.',
            'Backticks (`Hello ${name}`) embed expressions cleanly across multiple lines.',
        ],
        syntaxRows: [
            { construct: 'Constant', example: 'const maxSpeed = 120;', purpose: 'Non-reassignable binding' },
            { construct: 'Mutable', example: 'let attempts = 0;', purpose: 'Block-scoped variable' },
            { construct: 'Template', example: '`Score: ${pts * 2}`', purpose: 'Interpolated string' },
            { construct: 'Strict Check', example: 'status === "ready"', purpose: 'Value + type equality' },
        ],
        diagramTitle: 'Lexical Binding Scope',
        diagramNodes: [
            { label: 'const system', value: '"Axiom"', detail: 'Immutable binding', accent: 'sky' },
            { label: 'let power', value: '80 -> 95', detail: 'Reassignable let', accent: 'emerald' },
            { label: 'Template Eval', value: '"Axiom: 95%"', detail: 'Runtime interpolation', accent: 'amber' },
        ],
        starterCode: `const system = "Axiom";
let power = 80;
power += 15;

const ready = power >= 90;
console.log(\`\${system} status: \${ready ? "Ready" : "Charging"} (\${power}%)\`);`,
        challengePrompt: 'Add 20 instead of 15 to power so the logged output shows 100%.',
        expectedOutputContains: '100%',
        solutionCode: `const system = "Axiom";
let power = 80;
power += 20;

const ready = power >= 90;
console.log(\`\${system} status: \${ready ? "Ready" : "Charging"} (\${power}%)\`);`,
    },
    {
        id: 'js-closures',
        language: 'javascript',
        track: 'fundamentals',
        order: 2,
        title: 'Arrow Functions & Closures',
        subtitle: 'First-class functions and lexical scope retention',
        durationMinutes: 8,
        xp: 75,
        summary: 'Functions in JavaScript are first-class values. When an inner function references variables from its outer scope, it forms a closure that preserves private state.',
        keyPoints: [
            'Arrow functions provide concise syntax: const double = (x) => x * 2.',
            'A closure captures references to surrounding variables even after the outer function returns.',
            'Closures are ideal for counters, memoizers, and encapsulated factories.',
        ],
        syntaxRows: [
            { construct: 'Arrow Fn', example: 'const add = (a, b) => a + b;', purpose: 'Concise function value' },
            { construct: 'Factory', example: 'function makeCounter() { ... }', purpose: 'Returns stateful closure' },
            { construct: 'Default Arg', example: 'const greet = (n = "dev") => ...', purpose: 'Fallback parameter' },
        ],
        diagramTitle: 'Closure Environment Chain',
        diagramNodes: [
            { label: 'makeCounter(10)', value: 'let count = 10', detail: 'Captured private state', accent: 'sky' },
            { label: 'step()', value: 'count += 5', detail: 'Retains access to count', accent: 'amber' },
            { label: 'Returned Value', value: '15 -> 20', detail: 'Persists across calls', accent: 'emerald' },
        ],
        starterCode: `function createCounter(start, step = 1) {
  let count = start;
  return () => {
    count += step;
    return count;
  };
}

const nextTick = createCounter(10, 5);
console.log("Tick 1:", nextTick());
console.log("Tick 2:", nextTick());`,
        challengePrompt: 'Call nextTick() a third time and log it so the output includes 25.',
        expectedOutputContains: '25',
        solutionCode: `function createCounter(start, step = 1) {
  let count = start;
  return () => {
    count += step;
    return count;
  };
}

const nextTick = createCounter(10, 5);
console.log("Tick 1:", nextTick());
console.log("Tick 2:", nextTick());
console.log("Tick 3:", nextTick());`,
    },
    {
        id: 'js-arrays',
        language: 'javascript',
        track: 'fundamentals',
        order: 3,
        title: 'Array Pipelines: map, filter, reduce',
        subtitle: 'Declarative data transformations without mutating originals',
        durationMinutes: 9,
        xp: 85,
        summary: 'Higher-order array methods turn nested loops into readable, composable data pipelines that return fresh arrays and values.',
        keyPoints: [
            'filter(fn) keeps elements matching a predicate without modifying the source array.',
            'map(fn) transforms every item 1-to-1 into a new array of the same length.',
            'reduce(fn, init) folds an entire array down into a single number, object, or summary.',
        ],
        syntaxRows: [
            { construct: 'Filter', example: 'nums.filter((n) => n > 10)', purpose: 'Select matching items' },
            { construct: 'Map', example: 'nums.map((n) => n * 2)', purpose: 'Transform each element' },
            { construct: 'Reduce', example: 'nums.reduce((a, b) => a + b, 0)', purpose: 'Aggregate into 1 result' },
        ],
        diagramTitle: 'Functional Pipeline Flow',
        diagramNodes: [
            { label: 'Input', value: '[12, 5, 20, 8]', detail: 'Original array untouched', accent: 'sky' },
            { label: '.filter(>= 10)', value: '[12, 20]', detail: '2 items pass predicate', accent: 'amber' },
            { label: '.reduce(sum)', value: '32', detail: 'Final aggregated value', accent: 'emerald' },
        ],
        starterCode: `const readings = [12, 5, 20, 8, 15];

const valid = readings.filter((v) => v >= 10);
const boosted = valid.map((v) => v * 2);
const total = boosted.reduce((acc, v) => acc + v, 0);

console.log("Boosted:", boosted);
console.log("Total:", total);`,
        challengePrompt: 'Add 30 to the readings array so the Total prints 154.',
        expectedOutputContains: '154',
        solutionCode: `const readings = [12, 5, 20, 8, 15, 30];

const valid = readings.filter((v) => v >= 10);
const boosted = valid.map((v) => v * 2);
const total = boosted.reduce((acc, v) => acc + v, 0);

console.log("Boosted:", boosted);
console.log("Total:", total);`,
    },
    {
        id: 'js-destructuring',
        language: 'javascript',
        track: 'fundamentals',
        order: 4,
        title: 'Objects, Destructuring & Spread',
        subtitle: 'Ergonomic unpacking and immutable updates for nested data',
        durationMinutes: 8,
        xp: 90,
        summary: 'Destructuring extracts values cleanly from objects and arrays, while the spread operator (...) clones and merges structures immutably.',
        keyPoints: [
            'Unpack properties directly: const { name, role } = user.',
            'Clone and override fields cleanly with { ...config, theme: "dark" }.',
            'Combine arrays without push() mutation using [...first, ...second].',
        ],
        syntaxRows: [
            { construct: 'Object Unpack', example: 'const { id, level } = profile;', purpose: 'Extracts named keys' },
            { construct: 'Spread Merge', example: 'const next = { ...state, xp: 50 };', purpose: 'Shallow immutable copy' },
            { construct: 'Rest Params', example: 'const [head, ...tail] = items;', purpose: 'Captures remaining items' },
        ],
        diagramTitle: 'Immutable Object Merge',
        diagramNodes: [
            { label: 'baseConfig', value: '{ fps: 60, audio: true }', detail: 'Original object preserved', accent: 'sky' },
            { label: '...baseConfig', value: 'Shallow copy', detail: 'Spreads existing keys', accent: 'amber' },
            { label: 'updated', value: '{ fps: 120, audio: true }', detail: 'New reference returned', accent: 'emerald' },
        ],
        starterCode: `const profile = { handle: "Kira", track: "JavaScript", xp: 240 };
const updated = { ...profile, xp: profile.xp + 60 };
const { handle, xp } = updated;

console.log(\`\${handle} now has \${xp} XP\`);
console.log("Original XP untouched:", profile.xp);`,
        challengePrompt: 'Increase the bonus from 60 to 160 so the console shows 400 XP.',
        expectedOutputContains: '400 XP',
        solutionCode: `const profile = { handle: "Kira", track: "JavaScript", xp: 240 };
const updated = { ...profile, xp: profile.xp + 160 };
const { handle, xp } = updated;

console.log(\`\${handle} now has \${xp} XP\`);
console.log("Original XP untouched:", profile.xp);`,
    },
    {
        id: 'js-maps-sets',
        language: 'javascript',
        track: 'dsa',
        order: 5,
        title: 'Maps, Sets & Fast Lookups',
        subtitle: 'O(1) key-value hashing and deduplication for algorithms',
        durationMinutes: 9,
        xp: 95,
        summary: 'Set guarantees unique items and Map supports any key type with guaranteed O(1) average lookup—essential tools for coding interviews.',
        keyPoints: [
            'Convert an array into unique values in one line: [...new Set(items)].',
            'Map preserves insertion order and exposes .set(), .get(), .has(), and .size.',
            'Frequency maps turn O(n^2) nested loops into clean O(n) single passes.',
        ],
        syntaxRows: [
            { construct: 'Unique Set', example: 'const seen = new Set([1, 2, 2]);', purpose: 'Stores unique values' },
            { construct: 'Hash Map', example: 'const counts = new Map();', purpose: 'Fast O(1) key lookups' },
            { construct: 'Increment', example: 'counts.set(k, (counts.get(k) || 0) + 1)', purpose: 'Frequency counting' },
        ],
        diagramTitle: 'Frequency Hash Table',
        diagramNodes: [
            { label: '"js"', value: 'count: 3', detail: 'O(1) bucket lookup', accent: 'sky' },
            { label: '"cpp"', value: 'count: 2', detail: 'O(1) bucket lookup', accent: 'emerald' },
            { label: 'unique.size', value: '2 keys', detail: 'Deduplicated total', accent: 'amber' },
        ],
        starterCode: `const tags = ["cpp", "js", "js", "cpp", "js", "rust"];
const freq = new Map();

for (const tag of tags) {
  freq.set(tag, (freq.get(tag) || 0) + 1);
}

console.log("Unique count:", freq.size);
console.log("js frequency:", freq.get("js"));`,
        challengePrompt: 'Add one more "js" item to the tags array so js frequency prints 4.',
        expectedOutputContains: 'js frequency: 4',
        solutionCode: `const tags = ["cpp", "js", "js", "cpp", "js", "rust", "js"];
const freq = new Map();

for (const tag of tags) {
  freq.set(tag, (freq.get(tag) || 0) + 1);
}

console.log("Unique count:", freq.size);
console.log("js frequency:", freq.get("js"));`,
    },
    {
        id: 'js-classes',
        language: 'javascript',
        track: 'oop',
        order: 6,
        title: 'ES6 Classes & Clean State Models',
        subtitle: 'Structured objects, methods, getters, and inheritance',
        durationMinutes: 10,
        xp: 110,
        summary: 'JavaScript classes provide clean syntax over prototypes for modeling stateful components, game entities, and data structures like stacks or queues.',
        keyPoints: [
            'constructor() runs automatically when creating an instance with new.',
            'Getters (get size()) expose computed properties cleanly without extra method calls.',
            'Encapsulate invariants inside methods so state stays valid.',
        ],
        syntaxRows: [
            { construct: 'Class', example: 'class Stack { constructor() { ... } }', purpose: 'Blueprint for instances' },
            { construct: 'Getter', example: 'get size() { return this.items.length; }', purpose: 'Computed read property' },
            { construct: 'Method', example: 'push(val) { this.items.push(val); }', purpose: 'Prototype method' },
        ],
        diagramTitle: 'LIFO Stack Instance',
        diagramNodes: [
            { label: 'push("A")', value: '["A"]', detail: 'Bottom of stack', accent: 'sky' },
            { label: 'push("B")', value: '["A", "B"]', detail: 'Top element is "B"', accent: 'amber' },
            { label: 'pop()', value: 'Returns "B"', detail: 'Last-In, First-Out', accent: 'emerald' },
        ],
        starterCode: `class MiniStack {
  constructor() {
    this.items = [];
  }
  push(value) {
    this.items.push(value);
  }
  pop() {
    return this.items.pop();
  }
  get size() {
    return this.items.length;
  }
}

const stack = new MiniStack();
stack.push("parse");
stack.push("compile");
console.log("Popped:", stack.pop());
console.log("Remaining size:", stack.size);`,
        challengePrompt: 'Push "deploy" after "compile" so Popped prints deploy.',
        expectedOutputContains: 'Popped: deploy',
        solutionCode: `class MiniStack {
  constructor() {
    this.items = [];
  }
  push(value) {
    this.items.push(value);
  }
  pop() {
    return this.items.pop();
  }
  get size() {
    return this.items.length;
  }
}

const stack = new MiniStack();
stack.push("parse");
stack.push("compile");
stack.push("deploy");
console.log("Popped:", stack.pop());
console.log("Remaining size:", stack.size);`,
    },
    {
        id: 'js-dsa-patterns',
        language: 'javascript',
        track: 'dsa',
        order: 7,
        title: 'Dynamic Programming & Recursion in JS',
        subtitle: 'Memoization, bottom-up tabulation, and optimal substructure',
        durationMinutes: 11,
        xp: 120,
        summary: 'Dynamic Programming eliminates redundant recursive subproblems by storing computed answers in arrays or Maps, turning exponential trees into linear or polynomial time.',
        keyPoints: [
            'Define the state (what dp[i] means) and base cases before writing transitions.',
            'Bottom-up tabulation avoids call-stack limits and keeps memory predictable.',
            'Many 1D DP problems compress O(n) arrays down to O(1) rolling variables.',
        ],
        syntaxRows: [
            { construct: 'DP Table', example: 'const dp = new Array(n + 1).fill(0);', purpose: 'Bottom-up state table' },
            { construct: 'Memo Map', example: 'const memo = new Map();', purpose: 'Top-down cache' },
            { construct: 'Transition', example: 'dp[i] = dp[i - 1] + dp[i - 2];', purpose: 'Recurrence step' },
        ],
        diagramTitle: 'Bottom-Up DP State Flow',
        diagramNodes: [
            { label: 'Base Cases', value: 'dp[0]=1, dp[1]=1', detail: 'Known initial answers', accent: 'sky' },
            { label: 'Transition', value: 'dp[i-1] + dp[i-2]', detail: 'Builds each state once', accent: 'amber' },
            { label: 'Result', value: 'O(n) time', detail: 'Zero repeated work', accent: 'emerald' },
        ],
        starterCode: `function climbStairs(n) {
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}

console.log("Ways for 5 steps:", climbStairs(5));`,
        challengePrompt: 'Log climbStairs(7) so the console output includes 21.',
        expectedOutputContains: '21',
        solutionCode: `function climbStairs(n) {
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}

console.log("Ways for 5 steps:", climbStairs(5));
console.log("Ways for 7 steps:", climbStairs(7));`,
    },
];
