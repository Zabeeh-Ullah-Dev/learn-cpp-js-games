import type { Problem } from '../types';

export const PROBLEMS: Problem[] = [
  {
    id: 'two-sum',
    number: 1,
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    xp: 100,
    functionName: 'twoSum',
    description:
      'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.',
    constraints: [
      '2 <= nums.length <= 10,000',
      'Exactly one valid pair exists for every test case',
      'Return indices in ascending order [i, j]',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] == 2 + 7 == 9.',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    hints: [
      'A brute-force nested loop checks all pairs in O(n^2) time.',
      'Store each seen value and its index in a hash map so you can check (target - nums[i]) in O(1) time.',
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Return [i, j] where nums[i] + nums[j] === target
  return [];
}`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Return {i, j} where nums[i] + nums[j] == target
    return {};
}`,
    },
    solutionCode: {
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) {
            return {seen[need], i};
        }
        seen[nums[i]] = i;
    }
    return {};
}`,
    },
    testCases: [
      { id: 'ts-1', inputLabel: '[2, 7, 11, 15], 9', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 'ts-2', inputLabel: '[3, 2, 4], 6', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 'ts-3', inputLabel: '[3, 3], 6', args: [[3, 3], 6], expected: [0, 1] },
      { id: 'ts-4', inputLabel: '[-1, 4, 8, 12], 7', args: [[-1, 4, 8, 12], 7], expected: [0, 2] },
    ],
  },
  {
    id: 'reverse-string',
    number: 2,
    title: 'Reverse String',
    difficulty: 'Easy',
    category: 'Strings',
    xp: 80,
    functionName: 'reverseString',
    description:
      'Write a function that accepts a string s and returns the characters in reverse order without mutating unrelated state.',
    constraints: ['0 <= s.length <= 5,000', 's consists of printable ASCII characters'],
    examples: [
      { input: 's = "axiom"', output: '"moixa"' },
      { input: 's = "C++20"', output: '"02++C"' },
    ],
    hints: [
      'Iterate from the last index (s.length - 1) down to 0 and append each character.',
      'In JavaScript you can also use s.split("").reverse().join(""); in C++ std::reverse works on strings.',
    ],
    starterCode: {
      javascript: `function reverseString(s) {
  // Return reversed string
  return s;
}`,
      cpp: `#include <string>
using namespace std;

string reverseString(string s) {
    // Return reversed string
    return s;
}`,
    },
    solutionCode: {
      javascript: `function reverseString(s) {
  let out = "";
  for (let i = s.length - 1; i >= 0; i--) {
    out += s[i];
  }
  return out;
}`,
      cpp: `#include <string>
using namespace std;

string reverseString(string s) {
    string out = "";
    for (int i = s.size() - 1; i >= 0; i--) {
        out += s[i];
    }
    return out;
}`,
    },
    testCases: [
      { id: 'rs-1', inputLabel: '"axiom"', args: ['axiom'], expected: 'moixa' },
      { id: 'rs-2', inputLabel: '"C++20"', args: ['C++20'], expected: '02++C' },
      { id: 'rs-3', inputLabel: '""', args: [''], expected: '' },
      { id: 'rs-4', inputLabel: '"racecar"', args: ['racecar'], expected: 'racecar' },
    ],
  },
  {
    id: 'fibonacci-number',
    number: 3,
    title: 'Fibonacci Number',
    difficulty: 'Easy',
    category: 'Dynamic Programming',
    xp: 90,
    functionName: 'fib',
    description:
      'The Fibonacci sequence starts with F(0) = 0 and F(1) = 1, and each subsequent number is F(n) = F(n - 1) + F(n - 2). Given n, compute F(n).',
    constraints: ['0 <= n <= 35', 'Aim for O(n) time and O(1) extra space'],
    examples: [
      { input: 'n = 4', output: '3', explanation: 'F(4) = F(3) + F(2) = 2 + 1 = 3.' },
      { input: 'n = 10', output: '55' },
    ],
    hints: [
      'Handle base cases n <= 1 immediately.',
      'Track only the previous two numbers (prev and curr) inside a single loop from 2 to n.',
    ],
    starterCode: {
      javascript: `function fib(n) {
  // Compute the nth Fibonacci number
  return 0;
}`,
      cpp: `int fib(int n) {
    // Compute the nth Fibonacci number
    return 0;
}`,
    },
    solutionCode: {
      javascript: `function fib(n) {
  if (n <= 1) return n;
  let a = 0;
  let b = 1;
  for (let i = 2; i <= n; i++) {
    const next = a + b;
    a = b;
    b = next;
  }
  return b;
}`,
      cpp: `int fib(int n) {
    if (n <= 1) return n;
    int a = 0;
    int b = 1;
    for (int i = 2; i <= n; i++) {
        int next = a + b;
        a = b;
        b = next;
    }
    return b;
}`,
    },
    testCases: [
      { id: 'fb-1', inputLabel: 'n = 0', args: [0], expected: 0 },
      { id: 'fb-2', inputLabel: 'n = 1', args: [1], expected: 1 },
      { id: 'fb-3', inputLabel: 'n = 6', args: [6], expected: 8 },
      { id: 'fb-4', inputLabel: 'n = 10', args: [10], expected: 55 },
    ],
  },
  {
    id: 'valid-palindrome',
    number: 4,
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    category: 'Two Pointers',
    xp: 100,
    functionName: 'isPalindrome',
    description:
      'Given a string s, return true if it reads the same forward and backward after converting uppercase letters to lowercase and removing all non-alphanumeric characters.',
    constraints: ['1 <= s.length <= 10,000'],
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true' },
      { input: 's = "race a car"', output: 'false' },
    ],
    hints: [
      'Filter the string down to lowercase alphanumeric characters first, or skip non-alphanumeric characters with two pointers.',
      'Compare left and right characters moving inward toward the center.',
    ],
    starterCode: {
      javascript: `function isPalindrome(s) {
  // Ignore case and non-alphanumeric characters
  return false;
}`,
      cpp: `#include <string>
using namespace std;

bool isPalindrome(string s) {
    // Ignore case and non-alphanumeric characters
    return false;
}`,
    },
    solutionCode: {
      javascript: `function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let left = 0;
  let right = clean.length - 1;
  while (left < right) {
    if (clean[left] !== clean[right]) return false;
    left++;
    right--;
  }
  return true;
}`,
      cpp: `#include <string>
using namespace std;

bool isPalindrome(string s) {
    string clean = "";
    for (int i = 0; i < s.size(); i++) {
        if (isalnum(s[i])) {
            clean += tolower(s[i]);
        }
    }
    int left = 0;
    int right = clean.size() - 1;
    while (left < right) {
        if (clean[left] != clean[right]) return false;
        left++;
        right--;
    }
    return true;
}`,
    },
    testCases: [
      {
        id: 'vp-1',
        inputLabel: '"A man, a plan, a canal: Panama"',
        args: ['A man, a plan, a canal: Panama'],
        expected: true,
      },
      { id: 'vp-2', inputLabel: '"race a car"', args: ['race a car'], expected: false },
      { id: 'vp-3', inputLabel: '"0P"', args: ['0P'], expected: false },
      { id: 'vp-4', inputLabel: '"No lemon, no melon"', args: ['No lemon, no melon'], expected: true },
    ],
  },
  {
    id: 'find-max',
    number: 5,
    title: 'Find Maximum Element',
    difficulty: 'Easy',
    category: 'Arrays',
    xp: 75,
    functionName: 'findMax',
    description:
      'Given a non-empty array of integers nums (which may include negative values), return the largest integer in the array.',
    constraints: ['1 <= nums.length <= 10,000', '-100,000 <= nums[i] <= 100,000'],
    examples: [
      { input: 'nums = [4, 19, -2, 7]', output: '19' },
      { input: 'nums = [-12, -3, -45]', output: '-3' },
    ],
    hints: [
      'Initialize your best candidate to nums[0], NOT 0, so all-negative arrays work correctly.',
    ],
    starterCode: {
      javascript: `function findMax(nums) {
  // Return the maximum number in nums
  return 0;
}`,
      cpp: `#include <vector>
using namespace std;

int findMax(vector<int>& nums) {
    // Return the maximum number in nums
    return 0;
}`,
    },
    solutionCode: {
      javascript: `function findMax(nums) {
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > best) best = nums[i];
  }
  return best;
}`,
      cpp: `#include <vector>
using namespace std;

int findMax(vector<int>& nums) {
    int best = nums[0];
    for (int i = 1; i < nums.size(); i++) {
        if (nums[i] > best) {
            best = nums[i];
        }
    }
    return best;
}`,
    },
    testCases: [
      { id: 'fm-1', inputLabel: '[4, 19, -2, 7]', args: [[4, 19, -2, 7]], expected: 19 },
      { id: 'fm-2', inputLabel: '[-12, -3, -45]', args: [[-12, -3, -45]], expected: -3 },
      { id: 'fm-3', inputLabel: '[42]', args: [[42]], expected: 42 },
    ],
  },
  {
    id: 'count-vowels',
    number: 6,
    title: 'Count Vowels',
    difficulty: 'Easy',
    category: 'Strings',
    xp: 80,
    functionName: 'countVowels',
    description:
      'Given a string s, return the total number of vowels (a, e, i, o, u — case-insensitive) present in the string.',
    constraints: ['0 <= s.length <= 5,000'],
    examples: [
      { input: 's = "Futuristic"', output: '4' },
      { input: 's = "C++"', output: '0' },
    ],
    hints: ['Lowercase each character and check if it is one of a, e, i, o, u.'],
    starterCode: {
      javascript: `function countVowels(s) {
  // Count a, e, i, o, u (case-insensitive)
  return 0;
}`,
      cpp: `#include <string>
using namespace std;

int countVowels(string s) {
    // Count a, e, i, o, u (case-insensitive)
    return 0;
}`,
    },
    solutionCode: {
      javascript: `function countVowels(s) {
  const vowels = new Set(["a", "e", "i", "o", "u"]);
  let count = 0;
  for (const ch of s.toLowerCase()) {
    if (vowels.has(ch)) count++;
  }
  return count;
}`,
      cpp: `#include <string>
using namespace std;

int countVowels(string s) {
    int count = 0;
    for (int i = 0; i < s.size(); i++) {
        char c = tolower(s[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') {
            count++;
        }
    }
    return count;
}`,
    },
    testCases: [
      { id: 'cv-1', inputLabel: '"Futuristic"', args: ['Futuristic'], expected: 4 },
      { id: 'cv-2', inputLabel: '"AEIOU"', args: ['AEIOU'], expected: 5 },
      { id: 'cv-3', inputLabel: '"C++"', args: ['C++'], expected: 0 },
      { id: 'cv-4', inputLabel: '"JavaScript Engine"', args: ['JavaScript Engine'], expected: 6 },
    ],
  },
  {
    id: 'fizzbuzz',
    number: 7,
    title: 'FizzBuzz Sequence',
    difficulty: 'Easy',
    category: 'Control Flow',
    xp: 90,
    functionName: 'fizzBuzz',
    description:
      'Given an integer n, return a 1-indexed string array where: answer[i-1] is "FizzBuzz" if i is divisible by 3 and 5, "Fizz" if divisible by 3, "Buzz" if divisible by 5, or the string representation of i otherwise.',
    constraints: ['1 <= n <= 100'],
    examples: [
      { input: 'n = 5', output: '["1", "2", "Fizz", "4", "Buzz"]' },
    ],
    hints: ['Check divisibility by 15 (both 3 and 5) before checking 3 or 5 individually.'],
    starterCode: {
      javascript: `function fizzBuzz(n) {
  // Return string array from 1 to n
  return [];
}`,
      cpp: `#include <vector>
#include <string>
using namespace std;

vector<string> fizzBuzz(int n) {
    // Return string vector from 1 to n
    return {};
}`,
    },
    solutionCode: {
      javascript: `function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result.push("FizzBuzz");
    else if (i % 3 === 0) result.push("Fizz");
    else if (i % 5 === 0) result.push("Buzz");
    else result.push(String(i));
  }
  return result;
}`,
      cpp: `#include <vector>
#include <string>
using namespace std;

vector<string> fizzBuzz(int n) {
    vector<string> result;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) result.push_back("FizzBuzz");
        else if (i % 3 == 0) result.push_back("Fizz");
        else if (i % 5 == 0) result.push_back("Buzz");
        else result.push_back(to_string(i));
    }
    return result;
}`,
    },
    testCases: [
      { id: 'fz-1', inputLabel: 'n = 3', args: [3], expected: ['1', '2', 'Fizz'] },
      { id: 'fz-2', inputLabel: 'n = 5', args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      {
        id: 'fz-3',
        inputLabel: 'n = 15',
        args: [15],
        expected: [
          '1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz',
        ],
      },
    ],
  },
  {
    id: 'binary-search',
    number: 8,
    title: 'Binary Search',
    difficulty: 'Medium',
    category: 'Divide & Conquer',
    xp: 140,
    functionName: 'binarySearch',
    description:
      'Given a sorted array of distinct integers nums in ascending order and a target integer, return the index of target if found, or -1 if it does not exist. Implement an O(log n) search.',
    constraints: ['1 <= nums.length <= 10,000', 'All integers in nums are unique and sorted ascending'],
    examples: [
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9', output: '4' },
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 2', output: '-1' },
    ],
    hints: [
      'Maintain two bounds left = 0 and right = nums.length - 1.',
      'Compare nums[mid] against target; discard half the search interval every step.',
    ],
    starterCode: {
      javascript: `function binarySearch(nums, target) {
  // Return index of target or -1
  return -1;
}`,
      cpp: `#include <vector>
using namespace std;

int binarySearch(vector<int>& nums, int target) {
    // Return index of target or -1
    return -1;
}`,
    },
    solutionCode: {
      javascript: `function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
      cpp: `#include <vector>
using namespace std;

int binarySearch(vector<int>& nums, int target) {
    int left = 0;
    int right = nums.size() - 1;
    while (left <= right) {
        int mid = (left + right) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    },
    testCases: [
      { id: 'bs-1', inputLabel: '[-1, 0, 3, 5, 9, 12], 9', args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { id: 'bs-2', inputLabel: '[-1, 0, 3, 5, 9, 12], 2', args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { id: 'bs-3', inputLabel: '[5], 5', args: [[5], 5], expected: 0 },
      { id: 'bs-4', inputLabel: '[2, 6, 10, 14, 18], 18', args: [[2, 6, 10, 14, 18], 18], expected: 4 },
    ],
  },
  {
    id: 'move-zeroes',
    number: 9,
    title: 'Move Zeroes',
    difficulty: 'Medium',
    category: 'Two Pointers',
    xp: 150,
    functionName: 'moveZeroes',
    description:
      'Given an integer array nums, move all 0s to the end of it while maintaining the relative order of the non-zero elements, and return the resulting array.',
    constraints: ['1 <= nums.length <= 5,000', 'Preserve the relative order of non-zero elements'],
    examples: [
      { input: 'nums = [0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    hints: [
      'Use a write pointer insertPos starting at 0.',
      'Whenever nums[i] != 0, swap nums[insertPos] with nums[i] and increment insertPos.',
    ],
    starterCode: {
      javascript: `function moveZeroes(nums) {
  // Move all 0s to the end and return nums
  return nums;
}`,
      cpp: `#include <vector>
using namespace std;

vector<int> moveZeroes(vector<int>& nums) {
    // Move all 0s to the end and return nums
    return nums;
}`,
    },
    solutionCode: {
      javascript: `function moveZeroes(nums) {
  let write = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) {
      const tmp = nums[write];
      nums[write] = nums[i];
      nums[i] = tmp;
      write++;
    }
  }
  return nums;
}`,
      cpp: `#include <vector>
using namespace std;

vector<int> moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] != 0) {
            swap(nums[write], nums[i]);
            write++;
        }
    }
    return nums;
}`,
    },
    testCases: [
      { id: 'mz-1', inputLabel: '[0, 1, 0, 3, 12]', args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { id: 'mz-2', inputLabel: '[0]', args: [[0]], expected: [0] },
      { id: 'mz-3', inputLabel: '[4, 0, 0, 5, 9]', args: [[4, 0, 0, 5, 9]], expected: [4, 5, 9, 0, 0] },
    ],
  },
  {
    id: 'balanced-brackets',
    number: 10,
    title: 'Balanced Brackets',
    difficulty: 'Hard',
    category: 'Stacks',
    xp: 200,
    functionName: 'isValidBrackets',
    description:
      'Given a string s containing only the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid. Open brackets must be closed by the same type and in the correct order.',
    constraints: ['1 <= s.length <= 5,000', 'Only bracket characters appear in s'],
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    hints: [
      'Use a stack (LIFO): push opening brackets onto the stack.',
      'On any closing bracket, verify the stack is non-empty and its top matches the matching opener.',
    ],
    starterCode: {
      javascript: `function isValidBrackets(s) {
  // Return true if brackets are balanced
  return false;
}`,
      cpp: `#include <string>
#include <stack>
using namespace std;

bool isValidBrackets(string s) {
    // Return true if brackets are balanced
    return false;
}`,
    },
    solutionCode: {
      javascript: `function isValidBrackets(s) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) {
        return false;
      }
    }
  }
  return stack.length === 0;
}`,
      cpp: `#include <string>
#include <stack>
using namespace std;

bool isValidBrackets(string s) {
    stack<char> st;
    for (int i = 0; i < s.size(); i++) {
        char ch = s[i];
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else {
            if (st.empty()) return false;
            char top = st.top();
            if ((ch == ')' && top != '(') ||
                (ch == ']' && top != '[') ||
                (ch == '}' && top != '{')) {
                return false;
            }
            st.pop();
        }
    }
    return st.empty();
}`,
    },
    testCases: [
      { id: 'bb-1', inputLabel: '"({[]})"', args: ['({[]})'], expected: true },
      { id: 'bb-2', inputLabel: '"()[]{}"', args: ['()[]{}'], expected: true },
      { id: 'bb-3', inputLabel: '"(]"', args: ['(]'], expected: false },
      { id: 'bb-4', inputLabel: '"([)]"', args: ['([)]'], expected: false },
      { id: 'bb-5', inputLabel: '"((("', args: ['((('], expected: false },
    ],
  },
];
