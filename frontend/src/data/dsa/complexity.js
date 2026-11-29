import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'sum-of-natural-numbers',
        title: 'Sum of Natural Numbers (O(1) vs O(n))',
        difficulty: 'Easy',
        tags: ['Math', 'Time Complexity', 'O(1)'],
        statement: 'Given a non-negative integer n, compute the sum of all integers from 1 to n in O(1) time without iterating.',
        inputFormat: 'A single non-negative integer n.',
        outputFormat: 'Return the integer sum 1 + 2 + ... + n.',
        constraints: ['0 <= n <= 10^7'],
        samples: [
            { input: 'n = 10', output: '55', explanation: '1 + 2 + ... + 10 = 10 * 11 / 2 = 55.', jsArgs: [10] },
            { input: 'n = 100', output: '5050', explanation: '100 * 101 / 2 = 5050.', jsArgs: [100] },
        ],
        hints: [
            'A loop takes O(n) steps, which grows linearly with n.',
            'Pair the first and last terms: (1 + n), (2 + n - 1), and notice every pair has the same sum.',
            'Use Gauss’s closed-form formula: n * (n + 1) / 2 in O(1) time and O(1) space.',
        ],
        fnName: 'sumNatural',
        jsParams: 'n',
        jsSolution: `function sumNatural(n) {
  return (n * (n + 1)) / 2;
}`,
        cppSolution: `#include <iostream>
using namespace std;

long long sumNatural(long long n) {
    return n * (n + 1) / 2;
}

int main() {
    long long n;
    cin >> n;
    cout << sumNatural(n) << "\\n";
    return 0;
}`,
        explanation: 'Gauss’s arithmetic series identity computes the sum directly using one multiplication, one addition, and one division, eliminating the O(n) loop completely.',
        dryRun: 'n = 10 -> 10 * (10 + 1) / 2 = 110 / 2 = 55. Operations executed: 3 constant-time instructions.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'count-digits-logarithmic',
        title: 'Count Digits in an Integer',
        difficulty: 'Easy',
        tags: ['Math', 'Logarithmic', 'Complexity'],
        statement: 'Given an integer n (which may be negative or zero), return the total number of base-10 digits in n.',
        inputFormat: 'An integer n.',
        outputFormat: 'Return the count of digits.',
        constraints: ['-10^15 <= n <= 10^15'],
        samples: [
            { input: 'n = 94025', output: '5', explanation: '94025 has 5 digits.', jsArgs: [94025] },
            { input: 'n = 0', output: '1', explanation: 'Zero consists of 1 digit.', jsArgs: [0] },
        ],
        hints: [
            'Handle 0 explicitly because log10(0) is undefined.',
            'Take Math.abs(n) so negative signs are not counted.',
            'Use Math.floor(Math.log10(absN)) + 1 or divide by 10 repeatedly (O(log10 n)).',
        ],
        fnName: 'countDigits',
        jsParams: 'n',
        jsSolution: `function countDigits(n) {
  const abs = Math.abs(n);
  if (abs === 0) return 1;
  return Math.floor(Math.log10(abs)) + 1;
}`,
        cppSolution: `#include <iostream>
#include <cmath>
using namespace std;

int countDigits(long long n) {
    n = llabs(n);
    if (n == 0) return 1;
    int count = 0;
    while (n > 0) {
        n /= 10;
        count++;
    }
    return count;
}

int main() {
    long long n;
    cin >> n;
    cout << countDigits(n) << "\\n";
    return 0;
}`,
        explanation: 'Dividing by 10 shrinks the number by a factor of 10 each step, taking O(log10 n) steps; Math.log10 computes the digit count directly in O(1).',
        dryRun: 'n = 94025 -> log10(94025) ≈ 4.973 -> floor(4.973) + 1 = 5.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'check-power-of-two',
        title: 'Check Power of Two in O(1)',
        difficulty: 'Easy',
        tags: ['Bit Manipulation', 'O(1)', 'Math'],
        statement: 'Given an integer n, return true if it is a power of two (2^k for some integer k >= 0), otherwise return false.',
        inputFormat: 'An integer n.',
        outputFormat: 'Boolean true or false.',
        constraints: ['-2^31 <= n <= 2^31 - 1'],
        samples: [
            { input: 'n = 16', output: 'true', explanation: '16 = 2^4.', jsArgs: [16] },
            { input: 'n = 18', output: 'false', explanation: '18 is not a power of 2.', jsArgs: [18] },
        ],
        hints: [
            'A power of two must be strictly positive (n > 0).',
            'In binary, every power of two has exactly one set bit (e.g., 8 = 1000, 16 = 10000).',
            'Subtracting 1 flips that bit and all lower bits, so (n & (n - 1)) === 0 uniquely identifies powers of two.',
        ],
        fnName: 'isPowerOfTwo',
        jsParams: 'n',
        jsSolution: `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}`,
        cppSolution: `#include <iostream>
using namespace std;

bool isPowerOfTwo(long long n) {
    return n > 0 && (n & (n - 1)) == 0;
}

int main() {
    long long n;
    cin >> n;
    cout << (isPowerOfTwo(n) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'The bit trick n & (n - 1) clears the lowest set bit. If n is positive and clearing one bit yields 0, n had exactly one 1-bit and is a power of two.',
        dryRun: 'n = 16 (10000_2), n - 1 = 15 (01111_2) -> 10000 & 01111 = 0 -> true.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'fast-exponentiation',
        title: 'Fast Exponentiation (Binary Power)',
        difficulty: 'Medium',
        tags: ['Binary Exponentiation', 'Divide & Conquer', 'O(log n)'],
        statement: 'Compute base^exp modulo 1,000,000,007 efficiently in O(log exp) time using binary exponentiation.',
        inputFormat: 'Two non-negative integers base and exp.',
        outputFormat: 'Return (base^exp) % 1000000007.',
        constraints: ['0 <= base <= 10^9', '0 <= exp <= 10^9'],
        samples: [
            { input: 'base = 2, exp = 10', output: '1024', explanation: '2^10 = 1024.', jsArgs: [2, 10] },
            { input: 'base = 3, exp = 13', output: '1594323', explanation: '3^13 = 1594323.', jsArgs: [3, 13] },
        ],
        hints: [
            'Multiplying base exp times takes O(exp), which times out for exp = 10^9.',
            'Use x^n = (x^2)^(n/2) when n is even, and x * x^(n-1) when n is odd.',
            'Iterate over bits of exp: whenever the lowest bit is 1 multiply ans by base, then square base and halve exp using BigInt to avoid JS overflow.',
        ],
        fnName: 'modPow',
        jsParams: 'base, exp',
        jsSolution: `function modPow(base, exp) {
  const MOD = 1000000007n;
  let b = BigInt(base) % MOD;
  let e = BigInt(exp);
  let res = 1n;
  while (e > 0n) {
    if (e & 1n) res = (res * b) % MOD;
    b = (b * b) % MOD;
    e >>= 1n;
  }
  return Number(res);
}`,
        cppSolution: `#include <iostream>
using namespace std;

long long modPow(long long base, long long exp) {
    const long long MOD = 1000000007LL;
    long long res = 1;
    base %= MOD;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % MOD;
        base = (base * base) % MOD;
        exp >>= 1;
    }
    return res;
}

int main() {
    long long b, e;
    cin >> b >> e;
    cout << modPow(b, e) << "\\n";
    return 0;
}`,
        explanation: 'Binary exponentiation decomposes exp into powers of 2, reducing O(exp) multiplications to at most floor(log2(exp)) + 1 steps.',
        dryRun: 'base=2, exp=10 (1010_2): bit0=0 (b=4), bit1=1 (res=4, b=16), bit2=0 (b=256), bit3=1 (res=1024).',
        timeComplexity: 'O(log exp)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'euclidean-gcd',
        title: 'Greatest Common Divisor (Euclidean Algorithm)',
        difficulty: 'Easy',
        tags: ['Number Theory', 'Logarithmic', 'Math'],
        statement: 'Given two non-negative integers a and b, return their Greatest Common Divisor (GCD) in O(log min(a, b)) time.',
        inputFormat: 'Two non-negative integers a and b.',
        outputFormat: 'Return gcd(a, b).',
        constraints: ['0 <= a, b <= 10^9', 'Not both zero'],
        samples: [
            { input: 'a = 48, b = 18', output: '6', explanation: 'Largest divisor of both 48 and 18 is 6.', jsArgs: [48, 18] },
            { input: 'a = 101, b = 10', output: '1', explanation: '101 and 10 are coprime.', jsArgs: [101, 10] },
        ],
        hints: [
            'Testing all divisors up to min(a, b) is O(min(a, b)) and too slow.',
            'Key identity: gcd(a, b) = gcd(b, a % b).',
            'Loop while b !== 0 updating [a, b] = [b, a % b], then return a.',
        ],
        fnName: 'gcd',
        jsParams: 'a, b',
        jsSolution: `function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}`,
        cppSolution: `#include <iostream>
using namespace std;

long long gcd(long long a, long long b) {
    while (b != 0) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int main() {
    long long a, b;
    cin >> a >> b;
    cout << gcd(a, b) << "\\n";
    return 0;
}`,
        explanation: 'Every two iterations of the Euclidean algorithm reduce the smaller argument by at least half, guaranteeing O(log min(a, b)) time.',
        dryRun: '(48, 18) -> (18, 12) -> (12, 6) -> (6, 0) -> returns 6.',
        timeComplexity: 'O(log min(a, b))',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'sieve-count-primes',
        title: 'Count Primes Less Than N (Sieve of Eratosthenes)',
        difficulty: 'Medium',
        tags: ['Sieve', 'Number Theory', 'Space-Time Tradeoff'],
        statement: 'Given an integer n, return the number of prime numbers strictly less than n.',
        inputFormat: 'An integer n.',
        outputFormat: 'Count of primes strictly less than n.',
        constraints: ['0 <= n <= 5 * 10^6'],
        samples: [
            { input: 'n = 10', output: '4', explanation: 'Primes < 10 are 2, 3, 5, 7.', jsArgs: [10] },
            { input: 'n = 30', output: '10', explanation: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29.', jsArgs: [30] },
        ],
        hints: [
            'Checking primality individually costs O(n sqrt(n)).',
            'Maintain a boolean array marking composites for each prime p <= sqrt(n).',
            'Start marking multiples of p from p * p because smaller multiples were already marked by smaller primes.',
        ],
        fnName: 'countPrimes',
        jsParams: 'n',
        jsSolution: `function countPrimes(n) {
  if (n <= 2) return 0;
  const isPrime = new Uint8Array(n);
  isPrime.fill(1);
  isPrime[0] = 0;
  isPrime[1] = 0;
  for (let p = 2; p * p < n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m < n; m += p) isPrime[m] = 0;
    }
  }
  let count = 0;
  for (let i = 2; i < n; i++) count += isPrime[i];
  return count;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int countPrimes(int n) {
    if (n <= 2) return 0;
    vector<bool> prime(n, true);
    prime[0] = prime[1] = false;
    for (int p = 2; p * p < n; p++) {
        if (prime[p]) {
            for (int m = p * p; m < n; m += p) prime[m] = false;
        }
    }
    int ans = 0;
    for (int i = 2; i < n; i++) if (prime[i]) ans++;
    return ans;
}

int main() {
    int n;
    cin >> n;
    cout << countPrimes(n) << "\\n";
    return 0;
}`,
        explanation: 'The Sieve of Eratosthenes trades O(n) memory for O(n log log n) speed by eliminating all multiples of each discovered prime.',
        dryRun: 'n=10: mark multiples of 2 (4,6,8), mark multiples of 3 (9). Remaining true: 2,3,5,7 -> 4.',
        timeComplexity: 'O(n log log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'trailing-zeros-factorial',
        title: 'Trailing Zeros in Factorial',
        difficulty: 'Medium',
        tags: ['Math', 'Complexity Analysis', 'Logarithmic'],
        statement: 'Given an integer n, return the number of trailing zeros in n! without computing n! directly.',
        inputFormat: 'A non-negative integer n.',
        outputFormat: 'Number of trailing zeros in n!.',
        constraints: ['0 <= n <= 10^9'],
        samples: [
            { input: 'n = 5', output: '1', explanation: '5! = 120 has 1 trailing zero.', jsArgs: [5] },
            { input: 'n = 25', output: '6', explanation: '25/5 + 25/25 = 5 + 1 = 6 trailing zeros.', jsArgs: [25] },
        ],
        hints: [
            'A trailing zero comes from a factor of 10 = 2 * 5.',
            'Factors of 2 are always more abundant than factors of 5 in n!.',
            'Count factors of 5 using floor(n/5) + floor(n/25) + floor(n/125) + ... in O(log5 n) time.',
        ],
        fnName: 'trailingZeroes',
        jsParams: 'n',
        jsSolution: `function trailingZeroes(n) {
  let count = 0;
  while (n >= 5) {
    n = Math.floor(n / 5);
    count += n;
  }
  return count;
}`,
        cppSolution: `#include <iostream>
using namespace std;

long long trailingZeroes(long long n) {
    long long count = 0;
    while (n >= 5) {
        n /= 5;
        count += n;
    }
    return count;
}

int main() {
    long long n;
    cin >> n;
    cout << trailingZeroes(n) << "\\n";
    return 0;
}`,
        explanation: 'Legendre’s formula counts how many times prime factor 5 divides n!, which directly equals the number of trailing zeros.',
        dryRun: 'n = 25 -> n=5 (count=5) -> n=1 (count=6) -> stop -> returns 6.',
        timeComplexity: 'O(log5 n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'fibonacci-space-optimized',
        title: 'Nth Fibonacci Number (O(1) Space)',
        difficulty: 'Easy',
        tags: ['Space Optimization', 'Iteration', 'Complexity'],
        statement: 'Given an integer n, compute the nth Fibonacci number where F(0) = 0, F(1) = 1, and F(n) = F(n-1) + F(n-2) using O(n) time and O(1) space.',
        inputFormat: 'A non-negative integer n.',
        outputFormat: 'The nth Fibonacci number.',
        constraints: ['0 <= n <= 70'],
        samples: [
            { input: 'n = 10', output: '55', explanation: 'Sequence: 0,1,1,2,3,5,8,13,21,34,55.', jsArgs: [10] },
            { input: 'n = 0', output: '0', explanation: 'Base case F(0) = 0.', jsArgs: [0] },
        ],
        hints: [
            'Naive recursion takes O(2^n) exponential time due to recomputed subproblems.',
            'An array DP uses O(n) space, but each step only depends on the last two values.',
            'Track two rolling variables prev2 and prev1 and advance them from 2 to n.',
        ],
        fnName: 'fibOptimized',
        jsParams: 'n',
        jsSolution: `function fibOptimized(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}`,
        cppSolution: `#include <iostream>
using namespace std;

long long fibOptimized(int n) {
    if (n <= 1) return n;
    long long a = 0, b = 1;
    for (int i = 2; i <= n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return b;
}

int main() {
    int n;
    cin >> n;
    cout << fibOptimized(n) << "\\n";
    return 0;
}`,
        explanation: 'Rolling two scalar variables replaces exponential recursion O(2^n) and O(n) DP memory with linear time O(n) and constant O(1) space.',
        dryRun: 'n=5: (0,1)->(1,1)->(1,2)->(2,3)->(3,5) -> returns 5.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const COMPLEXITY_PROBLEMS = buildTopicProblems('complexity', 'Time & Space Complexity', 1, SEEDS);
