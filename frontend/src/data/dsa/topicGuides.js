import { DSA_EXTRA_TOPIC_QUIZZES } from './extraTopicQuizzes';
const BASE_DSA_TOPIC_GUIDES = [
    {
        id: 'complexity',
        categoryCode: 'A',
        title: 'DSA Fundamentals & Complexity Analysis',
        subtitle: 'Big O, Big Omega, Big Theta, asymptotic growth, and recursion cost analysis',
        subtopics: [
            'Introduction to DSA',
            'Time Complexity',
            'Space Complexity',
            'Big O Notation',
            'Big Omega and Big Theta',
            'Best, Average, and Worst Case Analysis',
            'Recursion and Backtracking Fundamentals',
        ],
        visualizerPreset: 'binary-search',
        visualizerLabel: 'Visualize O(log n) Binary Search',
        intro: 'Algorithmic complexity gives engineers a hardware-independent language to predict how runtime and memory scale as inputs grow from 10 items to 100 million.',
        simpleDefinition: 'Time complexity counts how the number of basic operations grows with input size n, while space complexity measures the extra memory your algorithm allocates.',
        whyUseIt: [
            'Compare two solutions mathematically before benchmarking on hardware.',
            'Spot hidden O(n²) bottlenecks that pass small tests but time out in production.',
            'Trade memory for speed intentionally (e.g., Hash Maps turning O(n²) into O(n)).',
        ],
        realWorldApplications: [
            'Database query planners choosing O(log n) B-Tree index lookups over O(n) table scans.',
            'Search engines serving sub-50ms results across billions of indexed web pages.',
            'Real-time game physics engines enforcing strict O(n log n) spatial partitioning budgets.',
        ],
        howItWorksSteps: [
            'Identify the input parameter(s) n (array length, tree nodes, graph vertices V + edges E).',
            'Count dominant loops, recursive calls, and auxiliary allocations in terms of n.',
            'Drop constant multipliers (3n → n) and lower-order terms (n² + 10n → n²).',
            'Evaluate Best (Ω), Average (Θ), and Worst (O) input shapes separately.',
        ],
        visualSummary: 'Watch Binary Search discard half the remaining search window on every single comparison—shrinking 1,000,000 elements to 1 in just 20 steps.',
        pseudocode: `function analyzeLoop(arr):
  n = length(arr)
  sum = 0                  // O(1) space
  for i from 0 to n - 1:   // runs n times -> O(n) time
    sum = sum + arr[i]
  return sum`,
        cppCode: `#include <vector>
using namespace std;

// O(log n) Time | O(1) Space — Binary Exponentiation
long long fastPower(long long base, long long exp) {
  long long result = 1;
  while (exp > 0) {
    if (exp & 1) result *= base;
    base *= base;
    exp >>= 1;
  }
  return result;
}`,
        jsCode: `// O(log n) Time | O(1) Space — Binary Exponentiation
function fastPower(base, exp) {
  let result = 1;
  let b = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) result *= b;
    b *= b;
    e >>= 1;
  }
  return result;
}`,
        dryRunInput: 'fastPower(base = 2, exp = 10)',
        dryRunRows: [
            { step: 1, state: 'res=1, b=2, e=10 (even)', operation: 'b = 4, e = 5', explanation: 'Bit 0 is 0; square base and halve exponent.' },
            { step: 2, state: 'res=1, b=4, e=5 (odd)', operation: 'res = 4, b = 16, e = 2', explanation: 'Bit 0 is 1; multiply into result, then square base.' },
            { step: 3, state: 'res=4, b=16, e=2 (even)', operation: 'b = 256, e = 1', explanation: 'Halve exponent again without multiplying result.' },
            { step: 4, state: 'res=4, b=256, e=1 (odd)', operation: 'res = 1024, e = 0', explanation: 'Final odd bit produces 2^10 = 1024 in 4 iterations.' },
        ],
        timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', note: 'Halving the problem size each step yields logarithmic growth.' },
        spaceComplexity: { auxiliary: 'O(1)', note: 'Iterative loop uses fixed variables; recursive calls add O(depth) stack frames.' },
        advantages: [
            'Hardware-agnostic mathematical guarantee of scalability.',
            'Reveals exact memory limits before deploying to constrained environments.',
        ],
        disadvantages: [
            'Ignores constant factors and CPU cache locality on small inputs (n < 64).',
            'Worst-case Big O can seem pessimistic for algorithms with fast amortized averages.',
        ],
        commonMistakes: [
            'Forgetting that string concatenation inside a loop in immutable languages is O(n²).',
            'Ignoring recursion call-stack depth when computing auxiliary space complexity.',
            'Confusing O(n + m) with O(n) when two independent inputs have different sizes.',
        ],
        interviewTips: [
            'State both Time and Space complexity immediately after proposing an approach.',
            'Clarify input constraints (n ≤ 10⁵ usually means O(n log n) or O(n); n ≤ 20 hints at backtracking/bitmask).',
        ],
        relatedTopics: ['arrays', 'searching-sorting', 'recursion'],
        quiz: [
            {
                id: 'dsa-q-comp-1',
                question: 'Which notation strictly represents the tightest asymptotic bound (both upper and lower)?',
                options: ['Big O (O)', 'Big Omega (Ω)', 'Big Theta (Θ)', 'Little o (o)'],
                correctIndex: 2,
                explanation: 'Big Theta (Θ) bounds an algorithm tightly from both above and below.',
            },
            {
                id: 'dsa-q-comp-2',
                question: 'What is the time complexity of a loop that divides n by 2 on every iteration?',
                options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(√n)'],
                correctIndex: 1,
                explanation: 'Repeatedly halving n takes log₂(n) steps.',
            },
            {
                id: 'dsa-q-comp-3',
                question: 'What is the auxiliary space complexity of a recursive function with maximum call depth d?',
                options: ['O(1)', 'O(log d)', 'O(d)', 'O(d²)'],
                correctIndex: 2,
                explanation: 'Each active recursive frame consumes constant memory on the call stack, totaling O(d).',
            },
        ],
    },
    {
        id: 'arrays',
        categoryCode: 'B',
        title: 'Arrays & Contiguous Memory Patterns',
        subtitle: 'Two Pointers, Sliding Window, Prefix Sums, Kadane’s Algorithm, and Rotation',
        subtopics: [
            'Array Basics',
            'Traversal',
            'Insertion and Deletion',
            'Searching',
            'Reversing an Array',
            'Rotation',
            'Two Pointer Technique',
            'Sliding Window',
            'Prefix Sum',
            "Kadane's Algorithm",
            'Subarrays',
        ],
        visualizerPreset: 'bubble',
        visualizerLabel: 'Visualize Array Operations',
        intro: 'Arrays store elements in contiguous memory cells, enabling O(1) random access and ultra-fast CPU cache prefetching. Mastering Two Pointers, Sliding Window, Prefix Sum, and Kadane’s algorithm unlocks the majority of coding interviews.',
        simpleDefinition: 'An array is an indexed sequence of elements stored back-to-back in memory so any position i can be read instantly via baseAddress + i * elementSize.',
        whyUseIt: [
            'Instant O(1) index access with minimal per-element memory overhead.',
            'Cache-friendly linear scans outperform pointer-heavy structures on modern CPUs.',
            'Forms the underlying storage for strings, heaps, hash tables, and matrices.',
        ],
        realWorldApplications: [
            'Image pixel buffers, audio waveforms, and GPU vertex buffers.',
            'Time-series telemetry windows and financial moving-average pipelines.',
            'Leaderboards, batch processing buffers, and database column stores.',
        ],
        howItWorksSteps: [
            'Use Two Pointers (left/right) on sorted or symmetric arrays to eliminate nested loops.',
            'Use Sliding Window to maintain a running aggregate over contiguous subarrays in O(n).',
            'Build a Prefix Sum array prefix[i] so any range sum [L..R] answers in O(1).',
            'Apply Kadane’s Algorithm: carry running sum forward only while it stays positive.',
        ],
        visualSummary: 'Each bar represents a contiguous memory slot; comparing, swapping, and partitioning elements in-place keeps space at O(1).',
        pseudocode: `function kadaneMaxSubarray(nums):
  best = nums[0]
  curr = nums[0]
  for i from 1 to length(nums) - 1:
    curr = max(nums[i], curr + nums[i])
    best = max(best, curr)
  return best`,
        cppCode: `#include <vector>
#include <algorithm>
using namespace std;

// Kadane's Algorithm — O(n) Time | O(1) Space
int maxSubArray(const vector<int>& nums) {
  int best = nums[0], curr = nums[0];
  for (size_t i = 1; i < nums.size(); ++i) {
    curr = max(nums[i], curr + nums[i]);
    best = max(best, curr);
  }
  return best;
}`,
        jsCode: `// Kadane's Algorithm — O(n) Time | O(1) Space
function maxSubArray(nums) {
  let best = nums[0];
  let curr = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
        dryRunInput: 'nums = [-2, 1, -3, 4, -1, 2, 1]',
        dryRunRows: [
            { step: 1, state: 'i=0, x=-2', operation: 'curr=-2, best=-2', explanation: 'Initialize with first element.' },
            { step: 2, state: 'i=1, x=1', operation: 'curr=1, best=1', explanation: 'Start fresh at 1 since -2 + 1 < 1.' },
            { step: 3, state: 'i=3, x=4', operation: 'curr=4, best=4', explanation: 'Previous prefix dropped negative; start subarray at 4.' },
            { step: 4, state: 'i=6, x=1', operation: 'curr=6, best=6', explanation: 'Subarray [4, -1, 2, 1] achieves maximum sum 6.' },
        ],
        timeComplexity: { best: 'O(1) access', average: 'O(n) scan', worst: 'O(n) insert mid', note: 'Amortized O(1) push at back of dynamic arrays.' },
        spaceComplexity: { auxiliary: 'O(1)', note: 'In-place pointer techniques avoid allocating copy arrays.' },
        advantages: [
            'O(1) direct indexing and highest spatial locality in CPU cache.',
            'Supports in-place reversal, rotation, and Dutch National Flag partitioning.',
        ],
        disadvantages: [
            'Inserting or deleting in the middle requires shifting O(n) trailing elements.',
            'Fixed-capacity arrays require occasional O(n) reallocation when growing.',
        ],
        commonMistakes: [
            'Off-by-one boundary bugs (`i <= n` instead of `i < n`).',
            'Initializing `best = 0` in Kadane’s algorithm when all array elements are negative.',
        ],
        interviewTips: [
            'Whenever a prompt says "contiguous subarray", immediately test Sliding Window or Prefix Sum + Hash Map.',
            'Check if sorting first (`O(n log n)`) unlocks a clean Two-Pointer solution.',
        ],
        relatedTopics: ['strings', 'searching-sorting', 'hashing'],
        quiz: [
            {
                id: 'dsa-q-arr-1',
                question: 'What is the time complexity of answering a range sum query [L..R] using a precomputed Prefix Sum array?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(R - L)'],
                correctIndex: 0,
                explanation: 'prefix[R + 1] - prefix[L] computes any range sum in O(1) constant time.',
            },
            {
                id: 'dsa-q-arr-2',
                question: 'Which algorithm finds the maximum contiguous subarray sum in O(n) time and O(1) space?',
                options: ["Dijkstra's Algorithm", "Kadane's Algorithm", 'KMP Algorithm', 'Floyd-Warshall'],
                correctIndex: 1,
                explanation: "Kadane's Algorithm tracks the best subarray ending at each index in one pass.",
            },
            {
                id: 'dsa-q-arr-3',
                question: 'How can you rotate an array right by k positions in O(n) time and O(1) extra space?',
                options: ['Nested shifts', 'Three in-place reversals', 'Merge sort', 'Binary search'],
                correctIndex: 1,
                explanation: 'Reverse the whole array, reverse the first k elements, then reverse the remaining n - k elements.',
            },
        ],
    },
    {
        id: 'strings',
        categoryCode: 'C',
        title: 'Strings & Pattern Matching',
        subtitle: 'Palindromes, Anagrams, Sliding Windows, KMP Prefix Function, and Rabin-Karp',
        subtopics: [
            'String Fundamentals',
            'String Traversal',
            'String Reversal',
            'Palindromes',
            'Anagrams',
            'Pattern Matching',
            'KMP Algorithm',
            'Rabin-Karp Algorithm',
        ],
        visualizerPreset: 'stack-parens',
        visualizerLabel: 'Visualize String Bracket Parser',
        intro: 'Strings are character sequences powering parsers, compilers, DNA bioinformatics, and search engines. Combining frequency arrays, two pointers, and linear-time pattern matchers like KMP turns naive O(n·m) scans into O(n + m).',
        simpleDefinition: 'A string is an ordered sequence of characters (mutable in C++ `std::string`, immutable in JavaScript) that supports slicing, hashing, and linear pattern search.',
        whyUseIt: [
            'Eliminate quadratic substring backtracking with KMP Longest Prefix-Suffix (LPS) tables.',
            'Use fixed 26-slot frequency counts for O(1)-space anagram checks.',
            'Use rolling hashes (Rabin-Karp) for fast multi-pattern substring search.',
        ],
        realWorldApplications: [
            'Code editor Find/Replace, regex engines, and syntax lexers.',
            'Plagiarism detectors and genome sequence alignment (Rabin-Karp & KMP).',
            'Autocomplete suggestions and URL routing tables.',
        ],
        howItWorksSteps: [
            'For palindromes, compare characters inward from both ends or expand outward from centers.',
            'For anagrams, count character frequencies in a 26-element array or Map.',
            'For KMP, precompute the LPS array so mismatches jump straight to the longest reusable prefix.',
            'For Rabin-Karp, slide a polynomial rolling hash window across the text in O(1) per step.',
        ],
        visualSummary: 'Inspect character-by-character scanning in the Stack & String Parser visualizer to see how linear passes validate nested tokens.',
        pseudocode: `function buildLPS(pattern):
  lps = array(length(pattern), 0)
  len = 0, i = 1
  while i < length(pattern):
    if pattern[i] == pattern[len]:
      lps[i++] = ++len
    else if len > 0:
      len = lps[len - 1]
    else:
      lps[i++] = 0
  return lps`,
        cppCode: `#include <string>
#include <vector>
using namespace std;

// KMP Pattern Search — O(n + m) Time | O(m) Space
int kmpSearch(const string& text, const string& pat) {
  int n = text.size(), m = pat.size();
  vector<int> lps(m, 0);
  for (int i = 1, len = 0; i < m; ) {
    if (pat[i] == pat[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (int i = 0, j = 0; i < n; ) {
    if (text[i] == pat[j]) { i++; j++; }
    if (j == m) return i - j;
    else if (i < n && text[i] != pat[j]) {
      j > 0 ? j = lps[j - 1] : i++;
    }
  }
  return -1;
}`,
        jsCode: `// KMP Pattern Search — O(n + m) Time | O(m) Space
function kmpSearch(text, pat) {
  const n = text.length, m = pat.length;
  const lps = new Array(m).fill(0);
  for (let i = 1, len = 0; i < m; ) {
    if (pat[i] === pat[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (let i = 0, j = 0; i < n; ) {
    if (text[i] === pat[j]) { i++; j++; }
    if (j === m) return i - j;
    else if (i < n && text[i] !== pat[j]) {
      if (j > 0) j = lps[j - 1];
      else i++;
    }
  }
  return -1;
}`,
        dryRunInput: 'text = "ababcabc", pat = "abc"',
        dryRunRows: [
            { step: 1, state: 'lps("abc") = [0, 0, 0]', operation: 'Precompute LPS', explanation: 'No repeating proper prefix equals suffix.' },
            { step: 2, state: 'i=0..1 match "ab"', operation: 'Mismatch at i=2 ("a" != "c")', explanation: 'j resets to lps[1]=0 without rewinding i.' },
            { step: 3, state: 'i=2..4 match "abc"', operation: 'j == 3 (match!)', explanation: 'Returns start index i - j = 2 in linear O(n + m) time.' },
        ],
        timeComplexity: { best: 'O(n)', average: 'O(n + m)', worst: 'O(n + m)', note: 'KMP never moves the text pointer backwards.' },
        spaceComplexity: { auxiliary: 'O(m)', note: 'Stores LPS table for the pattern of length m.' },
        advantages: [
            'Guaranteed linear worst-case matching even on highly repetitive strings ("aaaaa...b").',
            'Zero backtracking makes KMP ideal for streaming text buffers.',
        ],
        disadvantages: [
            'LPS fallback logic is slightly trickier to memorize than simple rolling hashes.',
            'Immutable JS strings require array buffers (`parts.join("")`) when building output.',
        ],
        commonMistakes: [
            'Doing `res += ch` inside a loop in JavaScript when building massive strings.',
            'Forgetting hash-collision verification in Rabin-Karp when two windows share the same hash.',
        ],
        interviewTips: [
            'Clarify character set early: lowercase ASCII (`26` slots), full ASCII (`128`), or Unicode (`Map`).',
            'Sliding window + frequency map solves nearly all "longest/shortest substring with constraint" questions.',
        ],
        relatedTopics: ['arrays', 'hashing', 'advanced'],
        quiz: [
            {
                id: 'dsa-q-str-1',
                question: 'What is the worst-case time complexity of the KMP pattern matching algorithm?',
                options: ['O(n · m)', 'O(n + m)', 'O(n log m)', 'O(m²)'],
                correctIndex: 1,
                explanation: 'KMP uses the LPS array to avoid redundant comparisons, guaranteeing O(n + m).',
            },
            {
                id: 'dsa-q-str-2',
                question: 'Why does Rabin-Karp compare actual characters after hashes match?',
                options: ['Hashes are unsorted', 'To guard against spurious hash collisions', 'To compute LPS', 'To reverse the string'],
                correctIndex: 1,
                explanation: 'Two distinct substrings can produce the same modulo hash value (a collision).',
            },
            {
                id: 'dsa-q-str-3',
                question: 'Checking whether two lowercase English strings are anagrams takes what optimal complexity?',
                options: ['O(n log n) time, O(n) space', 'O(n) time, O(1) space (26-int array)', 'O(n²) time, O(1) space', 'O(log n) time'],
                correctIndex: 1,
                explanation: 'Counting frequencies in a fixed 26-element array runs in O(n) time and O(1) space.',
            },
        ],
    },
    {
        id: 'searching-sorting',
        categoryCode: 'D',
        title: 'Searching & Sorting Algorithms',
        subtitle: 'Linear, Binary Search, Bubble, Selection, Insertion, Merge, Quick, Heap, Counting & Radix Sort',
        subtopics: [
            'Linear Search',
            'Binary Search',
            'Bubble Sort',
            'Selection Sort',
            'Insertion Sort',
            'Merge Sort',
            'Quick Sort',
            'Heap Sort',
            'Counting Sort',
            'Radix Sort',
        ],
        visualizerPreset: 'quick',
        visualizerLabel: 'Launch Sorting & Search Visualizer',
        intro: 'Sorting organizes raw data so queries drop from O(n) to O(log n). Understanding quadratic sorts, divide-and-conquer O(n log n) sorts, and linear non-comparison sorts (Counting & Radix) lets you pick the exact algorithm for memory, stability, and speed.',
        simpleDefinition: 'Sorting arranges items in monotonic order; searching locates a target or monotonic boundary—fast Binary Search halves the remaining interval every step.',
        whyUseIt: [
            'Pre-sorting unlocks Binary Search, greedy interval scheduling, and duplicate grouping.',
            'Binary Search on Answer solves complex minimization/maximization problems in O(n log(range)).',
            'Counting & Radix Sort break the Ω(n log n) comparison barrier for bounded integer keys.',
        ],
        realWorldApplications: [
            'C++ `std::sort` (Introsort: Quick + Heap + Insertion) and Python/JS Timsort (Merge + Insertion).',
            'Git bisect debugging commits in O(log n) builds using binary search.',
            'Database external merge-sort for datasets larger than RAM.',
        ],
        howItWorksSteps: [
            'Bubble/Selection/Insertion Sort run in O(n²) — Insertion Sort excels on nearly-sorted tiny arrays.',
            'Merge Sort divides recursively and merges sorted halves stably in guaranteed O(n log n).',
            'Quick Sort partitions in-place around a pivot in O(n log n) average with great cache locality.',
            'Heap Sort extracts max elements from an in-place Max-Heap in O(n log n) and O(1) space.',
        ],
        visualSummary: 'Open the Interactive Visualizer to animate Bubble, Selection, Insertion, Merge, Quick, Heap Sort, and Binary Search side by side with synchronized C++ & JS code!',
        pseudocode: `function binarySearch(arr, target):
  lo = 0, hi = length(arr) - 1
  while lo <= hi:
    mid = lo + floor((hi - lo) / 2)
    if arr[mid] == target: return mid
    if arr[mid] < target: lo = mid + 1
    else: hi = mid - 1
  return -1`,
        cppCode: `#include <vector>
using namespace std;

// Merge Sort — Stable O(n log n) Time | O(n) Space
void mergeRange(vector<int>& a, int l, int m, int r) {
  vector<int> tmp;
  int i = l, j = m + 1;
  while (i <= m && j <= r) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
  while (i <= m) tmp.push_back(a[i++]);
  while (j <= r) tmp.push_back(a[j++]);
  for (int k = 0; k < (int)tmp.size(); ++k) a[l + k] = tmp[k];
}
void mergeSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int m = l + (r - l) / 2;
  mergeSort(a, l, m);
  mergeSort(a, m + 1, r);
  mergeRange(a, l, m, r);
}`,
        jsCode: `// Merge Sort — Stable O(n log n) Time | O(n) Space
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}`,
        dryRunInput: 'arr = [38, 27, 43, 3]',
        dryRunRows: [
            { step: 1, state: '[38, 27] | [43, 3]', operation: 'Split at mid=1', explanation: 'Divide array into two halves.' },
            { step: 2, state: '[27, 38] | [3, 43]', operation: 'Sort base pairs', explanation: 'Merge single-element slices in ascending order.' },
            { step: 3, state: '[3, 27, 38, 43]', operation: 'Final merge', explanation: 'Linear two-pointer merge produces final sorted array.' },
        ],
        timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n) Merge/Heap', note: 'Quick Sort worst-case is O(n²) without randomized/median pivot.' },
        spaceComplexity: { auxiliary: 'O(1) Heap / O(n) Merge', note: 'Choose Heap Sort for strict O(1) memory or Merge Sort for stability.' },
        advantages: [
            'Merge Sort guarantees O(n log n) worst case and preserves equal-key stability.',
            'Binary Search locates values in 1 billion sorted items in ≤ 30 comparisons.',
        ],
        disadvantages: [
            'Merge Sort requires O(n) auxiliary buffer for array inputs.',
            'Comparison sorts cannot beat Ω(n log n) in the general case.',
        ],
        commonMistakes: [
            'Computing `(lo + hi) / 2` in C++ which can overflow `int`; always use `lo + (hi - lo) / 2`.',
            'Infinite loops in binary search when shrinking `lo = mid` instead of `lo = mid + 1`.',
        ],
        interviewTips: [
            'Know stability: Merge, Insertion, Bubble, Counting, and Radix Sort are stable; Quick, Heap, and Selection are unstable.',
            'Look for "minimum capacity / minimum speed / smallest k" — these signal Binary Search on Answer.',
        ],
        relatedTopics: ['arrays', 'heaps', 'complexity'],
        quiz: [
            {
                id: 'dsa-q-sort-1',
                question: 'Which O(n log n) sorting algorithm guarantees O(n log n) worst-case time AND O(1) auxiliary space?',
                options: ['Merge Sort', 'Quick Sort', 'Heap Sort', 'Counting Sort'],
                correctIndex: 2,
                explanation: 'Heap Sort sorts in-place in O(1) auxiliary space with guaranteed O(n log n) worst-case time.',
            },
            {
                id: 'dsa-q-sort-2',
                question: 'Which sorting algorithm is best suited for an array that is already nearly sorted?',
                options: ['Selection Sort', 'Insertion Sort', 'Heap Sort', 'Quick Sort (fixed pivot)'],
                correctIndex: 1,
                explanation: 'Insertion Sort runs in O(n) best-case time on nearly sorted inputs.',
            },
            {
                id: 'dsa-q-sort-3',
                question: 'What prerequisite must hold for standard Binary Search to work correctly?',
                options: ['No duplicate elements', 'Even array length', 'Monotonic / sorted order', 'Positive integers only'],
                correctIndex: 2,
                explanation: 'Binary Search relies on monotonicity so discarding half the interval is always safe.',
            },
        ],
    },
    {
        id: 'linked-lists',
        categoryCode: 'E',
        title: 'Linked Lists & Pointer Manipulation',
        subtitle: 'Singly, Doubly, Circular Lists, Reversal, Floyd’s Cycle Detection, and Merging',
        subtopics: [
            'Singly Linked List',
            'Doubly Linked List',
            'Circular Linked List',
            'Insertion',
            'Deletion',
            'Reversal',
            'Cycle Detection',
            'Middle of Linked List',
            'Merge Two Sorted Lists',
        ],
        visualizerPreset: 'linked-list',
        visualizerLabel: 'Visualize Linked List Reversal',
        intro: 'Linked lists connect dynamically allocated nodes via pointers, enabling O(1) insertions and deletions anywhere you hold a node reference—critical for LRU caches, OS task queues, and undo histories.',
        simpleDefinition: 'A linked list is a chain of nodes where each node stores a value and a pointer (`next`, and `prev` in doubly linked lists) to the adjacent node.',
        whyUseIt: [
            'O(1) insertion and deletion at head or known node without shifting memory.',
            'Doubly linked lists + Hash Maps power O(1) LRU Cache eviction.',
            'Dynamic growth without contiguous memory reallocation.',
        ],
        realWorldApplications: [
            'Browser back/forward navigation and editor undo/redo chains.',
            'Linux kernel intrusive doubly linked lists managing processes and timers.',
            'Music playlist circular queues and memory allocator free-lists.',
        ],
        howItWorksSteps: [
            'Use a dummy sentinel head node to eliminate null edge cases during insertion/deletion.',
            'Reverse a list in-place using three pointers: `prev`, `curr`, and `next`.',
            'Use Fast & Slow pointers (tortoise & hare) to find the middle or detect a cycle in O(1) space.',
            'Merge sorted lists by weaving the smaller current head pointer step by step.',
        ],
        visualSummary: 'Watch `prev`, `curr`, and `next` pointers slide across nodes in real time as each link arrow reverses in place!',
        pseudocode: `function hasCycle(head):
  slow = head, fast = head
  while fast != null and fast.next != null:
    slow = slow.next
    fast = fast.next.next
    if slow == fast: return true
  return false`,
        cppCode: `struct ListNode {
  int val;
  ListNode* next;
  ListNode(int x) : val(x), next(nullptr) {}
};

// In-Place Iterative Reversal — O(n) Time | O(1) Space
ListNode* reverseList(ListNode* head) {
  ListNode* prev = nullptr;
  ListNode* curr = head;
  while (curr != nullptr) {
    ListNode* nxt = curr->next;
    curr->next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}`,
        jsCode: `// In-Place Iterative Reversal — O(n) Time | O(1) Space
function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`,
        dryRunInput: '10 → 20 → 30 → null',
        dryRunRows: [
            { step: 1, state: 'prev=null, curr=10', operation: '10.next = null', explanation: 'Save next=20, detach head 10 and point to null.' },
            { step: 2, state: 'prev=10, curr=20', operation: '20.next = 10', explanation: 'Save next=30, flip 20 to point back to 10.' },
            { step: 3, state: 'prev=20, curr=30', operation: '30.next = 20', explanation: 'Flip 30 to point to 20; curr becomes null, return prev=30.' },
        ],
        timeComplexity: { best: 'O(1) head op', average: 'O(n) search', worst: 'O(n) traversal', note: 'Reversal and Floyd cycle check run in single linear pass.' },
        spaceComplexity: { auxiliary: 'O(1)', note: 'Iterative pointer manipulation needs only 3 pointer variables.' },
        advantages: [
            'O(1) splices and removals with zero contiguous array shifting.',
            'Never requires resizing copies when growing unpredictably.',
        ],
        disadvantages: [
            'No O(1) random indexing — accessing index k takes O(k) hops.',
            'Extra pointer memory per node and weaker CPU cache locality than arrays.',
        ],
        commonMistakes: [
            'Forgetting to save `curr.next` before overwriting it, leaking the rest of the list.',
            'Dereferencing `fast.next.next` without checking `fast != null && fast.next != null`.',
        ],
        interviewTips: [
            'Always sketch pointer arrows on paper for 3 nodes (`A -> B -> C`) before coding.',
            'Dummy head nodes (`dummy = new Node(0, head)`) simplify almost every head-modification problem.',
        ],
        relatedTopics: ['arrays', 'stacks-queues', 'hashing'],
        quiz: [
            {
                id: 'dsa-q-ll-1',
                question: "How much extra space does Floyd's Tortoise and Hare cycle detection algorithm require?",
                options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
                correctIndex: 2,
                explanation: 'Floyd’s algorithm uses only two pointers (slow and fast), requiring O(1) space.',
            },
            {
                id: 'dsa-q-ll-2',
                question: 'Which data structure pair powers an O(1) get and O(1) put LRU Cache?',
                options: ['Stack + Array', 'Hash Map + Doubly Linked List', 'BST + Queue', 'Min Heap + Trie'],
                correctIndex: 1,
                explanation: 'Hash Map gives O(1) node lookup while Doubly Linked List moves/evicts nodes in O(1).',
            },
            {
                id: 'dsa-q-ll-3',
                question: 'Why is a dummy sentinel node commonly used in linked list problems?',
                options: ['Faster sorting', 'Avoids special-case null checks when head changes', 'Reduces memory', 'Enables random access'],
                correctIndex: 1,
                explanation: 'A dummy node guarantees there is always a valid previous node even when modifying the original head.',
            },
        ],
    },
    {
        id: 'stacks-queues',
        categoryCode: 'F',
        title: 'Stacks, Queues & Monotonic Structures',
        subtitle: 'LIFO Stack, FIFO Queue, Circular Queue, Deque, Priority Queue, and Monotonic Stack',
        subtopics: [
            'Stack',
            'Queue',
            'Circular Queue',
            'Deque',
            'Priority Queue',
            'Monotonic Stack',
            'Balanced Parentheses',
            'Next Greater Element',
        ],
        visualizerPreset: 'stack-parens',
        visualizerLabel: 'Visualize Stack Operations',
        intro: 'Stacks (Last-In, First-Out) and Queues (First-In, First-Out) enforce disciplined access order that simplifies parsing, expression evaluation, BFS scheduling, and O(n) Next Greater Element queries via Monotonic Stacks.',
        simpleDefinition: 'A Stack pushes and pops only from the top (LIFO); a Queue enqueues at the rear and dequeues from the front (FIFO); a Deque supports O(1) operations at both ends.',
        whyUseIt: [
            'Monotonic Stacks collapse nested O(n²) "next greater / histogram area" scans into O(n).',
            'Deques solve Sliding Window Maximum in O(n) time.',
            'Stacks directly model function call frames and nested syntax matching.',
        ],
        realWorldApplications: [
            'CPU call stacks, compiler bracket/AST parsers, and browser undo stacks.',
            'Network packet buffers, print/task queues, and asynchronous event loops.',
            'Stock span analytics and real-time sliding-window telemetry max/min.',
        ],
        howItWorksSteps: [
            'Push opening symbols onto a Stack; pop and verify matching pairs on every closing symbol.',
            'For Next Greater Element, keep stack indices in decreasing value order and pop whenever a larger value arrives.',
            'For Circular Queue, wrap `front` and `rear` with modulo arithmetic `(rear + 1) % capacity`.',
        ],
        visualSummary: 'Enter custom bracket sequences like `{[()]}` or `([)]` in the live Stack Visualizer to watch push, match, pop, and mismatch detection step by step.',
        pseudocode: `function nextGreaterElements(nums):
  res = array(length(nums), -1)
  stack = [] // stores indices in decreasing value order
  for i from 0 to length(nums) - 1:
    while stack not empty and nums[i] > nums[stack.top()]:
      res[stack.pop()] = nums[i]
    stack.push(i)
  return res`,
        cppCode: `#include <vector>
#include <stack>
using namespace std;

// Next Greater Element via Monotonic Stack — O(n) Time | O(n) Space
vector<int> nextGreater(const vector<int>& nums) {
  vector<int> ans(nums.size(), -1);
  stack<int> st;
  for (int i = 0; i < (int)nums.size(); ++i) {
    while (!st.empty() && nums[i] > nums[st.top()]) {
      ans[st.top()] = nums[i];
      st.pop();
    }
    st.push(i);
  }
  return ans;
}`,
        jsCode: `// Next Greater Element via Monotonic Stack — O(n) Time | O(n) Space
function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1);
  const stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[i] > nums[stack[stack.length - 1]]) {
      ans[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return ans;
}`,
        dryRunInput: 'nums = [2, 1, 5, 3]',
        dryRunRows: [
            { step: 1, state: 'i=0 (val=2)', operation: 'push(0) -> stack=[0]', explanation: 'Stack stores unresolved index 0.' },
            { step: 2, state: 'i=1 (val=1)', operation: '1 <= 2, push(1) -> stack=[0, 1]', explanation: 'Maintains decreasing order.' },
            { step: 3, state: 'i=2 (val=5)', operation: 'pop 1 -> ans[1]=5; pop 0 -> ans[0]=5; push(2)', explanation: '5 resolves both smaller elements in O(1) amortized.' },
            { step: 4, state: 'i=3 (val=3)', operation: 'push(3) -> ans=[5, 5, -1, -1]', explanation: 'Remaining indices have no greater element to the right.' },
        ],
        timeComplexity: { best: 'O(1) push/pop', average: 'O(n) monotonic scan', worst: 'O(n)', note: 'Each element is pushed and popped at most once.' },
        spaceComplexity: { auxiliary: 'O(n)', note: 'Stack holds at most n elements in the worst monotonic case.' },
        advantages: [
            'O(1) amortized push, pop, peek, and enqueue/dequeue operations.',
            'Monotonic invariant eliminates redundant backwards scanning.',
        ],
        disadvantages: [
            'No arbitrary middle-element access or search.',
            'Using JS `Array.shift()` for large queues is O(n) — use a head index or ring buffer instead.',
        ],
        commonMistakes: [
            'Checking `stack.top()` without verifying `!stack.empty()` first.',
            'Forgetting to check that the stack is empty at the end of Balanced Parentheses.',
        ],
        interviewTips: [
            'Store indices (not raw values) in monotonic stacks so you can compute widths and distances cleanly.',
            'Two stacks can simulate a FIFO Queue in amortized O(1) per operation.',
        ],
        relatedTopics: ['linked-lists', 'strings', 'graphs'],
        quiz: [
            {
                id: 'dsa-q-sq-1',
                question: 'Why does a Monotonic Stack algorithm run in O(n) despite containing a while-loop inside a for-loop?',
                options: ['The array is sorted', 'Each element is pushed once and popped at most once', 'It uses binary search', 'It skips half the array'],
                correctIndex: 1,
                explanation: 'Total pops across the entire run cannot exceed n pushes, giving amortized O(n) time.',
            },
            {
                id: 'dsa-q-sq-2',
                question: 'Which data structure is used internally to explore graph levels in Breadth-First Search (BFS)?',
                options: ['Stack (LIFO)', 'Queue (FIFO)', 'Hash Set only', 'Linked List reversal'],
                correctIndex: 1,
                explanation: 'A FIFO Queue guarantees vertices are visited in non-decreasing distance from the start node.',
            },
            {
                id: 'dsa-q-sq-3',
                question: 'What is the time complexity of `Array.prototype.shift()` on a JavaScript array of size n?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
                correctIndex: 2,
                explanation: 'Removing index 0 shifts all remaining elements left in O(n); use a head pointer for O(1) queues.',
            },
        ],
    },
    {
        id: 'hashing',
        categoryCode: 'G',
        title: 'Hashing, Hash Maps & Hash Sets',
        subtitle: 'Hash Tables, Collision Handling (Chaining & Open Addressing), Frequency Counting, and Two Sum',
        subtopics: [
            'Hash Tables',
            'Hash Maps',
            'Hash Sets',
            'Collision Handling',
            'Frequency Counting',
            'Two Sum',
        ],
        visualizerPreset: 'binary-search',
        visualizerLabel: 'Explore Fast Lookup Visualizer',
        intro: 'Hashing maps arbitrary keys to bucket indices in average O(1) time. Whether deduplicating items, counting frequencies, or matching complements in Two Sum, hash tables are the single highest-leverage optimization tool in software engineering.',
        simpleDefinition: 'A Hash Table runs a deterministic hash function on a key to compute a bucket index, storing key-value pairs for average O(1) lookup, insert, and delete.',
        whyUseIt: [
            'Turns O(n²) nested pair/duplicate searches into clean O(n) single-pass solutions.',
            'Frequency maps and prefix-sum maps solve subarray sum and grouping challenges effortlessly.',
            'Hash Sets check membership in O(1) average time.',
        ],
        realWorldApplications: [
            'In-memory caches (Redis, Memcached), symbol tables in compilers, and DNS caches.',
            'Database hash joins and deduplication filters.',
            'Session stores, rate limiters, and password hashing (cryptographic variants).',
        ],
        howItWorksSteps: [
            'Compute `bucket = hash(key) % tableCapacity`.',
            'Resolve collisions via Separate Chaining (linked list/bucket per slot) or Open Addressing (linear/quadratic probing).',
            'Rehash into a 2× larger table whenever Load Factor (`size / capacity`) exceeds ~0.75.',
        ],
        visualSummary: 'Compare O(1) average hash lookups against O(log n) Binary Search and O(n) linear scans in the workspace.',
        pseudocode: `function twoSum(nums, target):
  seen = HashMap()
  for i from 0 to length(nums) - 1:
    need = target - nums[i]
    if need in seen:
      return [seen[need], i]
    seen[nums[i]] = i`,
        cppCode: `#include <vector>
#include <unordered_map>
using namespace std;

// Two Sum via Hash Map — O(n) Average Time | O(n) Space
vector<int> twoSum(const vector<int>& nums, int target) {
  unordered_map<int, int> seen;
  for (int i = 0; i < (int)nums.size(); ++i) {
    int need = target - nums[i];
    if (seen.count(need)) return {seen[need], i};
    seen[nums[i]] = i;
  }
  return {};
}`,
        jsCode: `// Two Sum via Map — O(n) Average Time | O(n) Space
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
        dryRunInput: 'nums = [2, 7, 11, 15], target = 9',
        dryRunRows: [
            { step: 1, state: 'i=0, val=2, need=7', operation: '7 not in map -> seen.set(2, 0)', explanation: 'Store value 2 mapped to index 0.' },
            { step: 2, state: 'i=1, val=7, need=2', operation: '2 found at index 0 -> return [0, 1]', explanation: 'Complement found in O(1) lookup without nested loop.' },
        ],
        timeComplexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n) collision', note: 'Load-factor rehashing keeps operations O(1) amortized.' },
        spaceComplexity: { auxiliary: 'O(n)', note: 'Stores up to n keys plus bucket table overhead.' },
        advantages: [
            'Fastest general-purpose key lookup (O(1) average).',
            'Supports arbitrary string, integer, or composite tuple keys.',
        ],
        disadvantages: [
            'Unordered iteration — does not support range queries (`lower_bound`) like balanced BSTs.',
            'Poor hash functions cause clustering and O(n) worst-case degradation.',
        ],
        commonMistakes: [
            'Mutating an object key after inserting it into a hash structure.',
            'Checking `seen[key]` truthiness in JS when stored index is `0` (use `Map.has()` instead!).',
        ],
        interviewTips: [
            'Prefer `new Map()` / `new Set()` over plain JS objects when keys may be numbers or user input.',
            'Combine Prefix Sum + Hash Map to count subarrays with exact sum `k` in O(n).',
        ],
        relatedTopics: ['arrays', 'strings', 'linked-lists'],
        quiz: [
            {
                id: 'dsa-q-hash-1',
                question: 'What happens when a hash table’s load factor exceeds its threshold (typically ~0.75)?',
                options: ['Elements are deleted', 'The table resizes and rehashes existing entries', 'It converts into a stack', 'Lookups stop working'],
                correctIndex: 1,
                explanation: 'Rehashing into a larger bucket array keeps collision chains short and maintains O(1) average lookup.',
            },
            {
                id: 'dsa-q-hash-2',
                question: 'Which collision strategy stores colliding keys in a list or bucket at the same table slot?',
                options: ['Separate Chaining', 'Linear Probing', 'Binary Search', 'Topological Sort'],
                correctIndex: 0,
                explanation: 'Separate Chaining appends colliding entries into a per-bucket container (list or small tree).',
            },
            {
                id: 'dsa-q-hash-3',
                question: 'Why should you use `map.has(key)` instead of `if (map[key])` in Two Sum?',
                options: ['Faster sorting', 'Index 0 is falsy in JavaScript', 'Maps disallow numbers', 'Objects are immutable'],
                correctIndex: 1,
                explanation: 'If the complement is at index 0, `if (map[key])` evaluates to false and misses valid pairs.',
            },
        ],
    },
    {
        id: 'trees',
        categoryCode: 'H',
        title: 'Trees & Binary Search Trees',
        subtitle: 'Binary Trees, BST, Inorder/Preorder/Postorder/Level-Order, Height, AVL, Red-Black, and LCA',
        subtopics: [
            'Binary Trees',
            'Binary Search Trees',
            'Tree Traversals',
            'Inorder',
            'Preorder',
            'Postorder',
            'Level Order',
            'Height and Depth',
            'Balanced Trees',
            'AVL Trees',
            'Red-Black Trees',
            'Lowest Common Ancestor',
        ],
        visualizerPreset: 'bst',
        visualizerLabel: 'Launch Interactive BST Visualizer',
        intro: 'Trees model hierarchical data with zero cycles. Binary Search Trees maintain sorted order dynamically, while self-balancing AVL and Red-Black trees guarantee O(log n) height even under adversarial insertion sequences.',
        simpleDefinition: 'A Binary Tree is a hierarchy of nodes where each node has at most two children (`left`, `right`); a BST additionally guarantees `left.val < node.val < right.val`.',
        whyUseIt: [
            'Ordered range queries, predecessor/successor lookups, and sorted iteration (Inorder).',
            'Self-balancing trees (AVL / Red-Black) guarantee O(log n) worst-case insert/search/delete.',
            'Divide-and-conquer tree recursion solves height, diameter, and LCA cleanly.',
        ],
        realWorldApplications: [
            'HTML DOM trees, compiler Abstract Syntax Trees (AST), and file system directories.',
            'C++ `std::map` / `std::set` (Red-Black Trees) and SQL B+Tree database indexes.',
            '3D spatial bounding volume hierarchies (BVH) and ray-tracing acceleration.',
        ],
        howItWorksSteps: [
            'Preorder (Root-Left-Right) serializes structure; Inorder (Left-Root-Right) yields sorted BST order; Postorder (Left-Right-Root) computes subtree aggregates.',
            'Level Order uses a FIFO Queue to visit nodes depth by depth (BFS).',
            'AVL trees rotate left/right whenever subtree height difference exceeds 1.',
            'Lowest Common Ancestor (LCA) returns the first node where target paths diverge.',
        ],
        visualSummary: 'Step through live Inorder, Preorder, Postorder traversals and custom BST searches in the interactive SVG Tree Visualizer!',
        pseudocode: `function lowestCommonAncestor(root, p, q):
  if root == null or root == p or root == q:
    return root
  left = lowestCommonAncestor(root.left, p, q)
  right = lowestCommonAncestor(root.right, p, q)
  if left != null and right != null: return root
  return left != null ? left : right`,
        cppCode: `struct TreeNode {
  int val;
  TreeNode *left, *right;
  TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

// Lowest Common Ancestor — O(n) Time | O(h) Space
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
  if (!root || root == p || root == q) return root;
  TreeNode* L = lowestCommonAncestor(root->left, p, q);
  TreeNode* R = lowestCommonAncestor(root->right, p, q);
  if (L && R) return root;
  return L ? L : R;
}`,
        jsCode: `// Lowest Common Ancestor — O(n) Time | O(h) Space
function lowestCommonAncestor(root, p, q) {
  if (!root || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left || right;
}`,
        dryRunInput: 'BST [50, 30, 70, 20, 40, 60, 80] — Inorder Traversal',
        dryRunRows: [
            { step: 1, state: 'Descend 50 → 30 → 20', operation: 'Visit 20', explanation: 'Leftmost leaf visited first.' },
            { step: 2, state: 'Return to 30 → visit right 40', operation: 'Output: [20, 30, 40]', explanation: 'Left subtree of 50 finishes in sorted order.' },
            { step: 3, state: 'Visit 50, then 60 → 70 → 80', operation: 'Output: [20, 30, 40, 50, 60, 70, 80]', explanation: 'Inorder traversal of any valid BST is strictly ascending.' },
        ],
        timeComplexity: { best: 'O(log n) balanced', average: 'O(log n) BST', worst: 'O(n) skewed', note: 'Traversals always visit every node once: O(n).' },
        spaceComplexity: { auxiliary: 'O(h)', note: 'Recursion stack proportional to tree height h (log n balanced, n skewed).' },
        advantages: [
            'Maintains dynamic sorted order with fast predecessor/successor and range scans.',
            'Recursive divide-and-conquer structure makes subtree proofs intuitive.',
        ],
        disadvantages: [
            'Unbalanced BSTs degrade to O(n) linked lists on sorted insertions.',
            'Pointer chasing has lower cache locality than contiguous arrays.',
        ],
        commonMistakes: [
            'Validating a BST by checking only immediate children instead of passing `(minBound, maxBound)` down.',
            'Confusing tree Height (edges down to deepest leaf) with Depth (edges down from root).',
        ],
        interviewTips: [
            'Decide immediately: top-down (pass bounds/path down) vs bottom-up (postorder return height/sum up).',
            'For level-by-level problems, snapshot `levelSize = queue.length` before looping each level.',
        ],
        relatedTopics: ['heaps', 'graphs', 'recursion'],
        quiz: [
            {
                id: 'dsa-q-tree-1',
                question: 'Which traversal of a Binary Search Tree always visits nodes in sorted ascending order?',
                options: ['Preorder', 'Inorder', 'Postorder', 'Level Order'],
                correctIndex: 1,
                explanation: 'Inorder (Left → Root → Right) follows the BST invariant to produce sorted order.',
            },
            {
                id: 'dsa-q-tree-2',
                question: 'What balance invariant does an AVL Tree enforce at every node?',
                options: ['All leaves have same depth', '|height(left) - height(right)| ≤ 1', 'Every node has 2 children', 'Keys are powers of 2'],
                correctIndex: 1,
                explanation: 'AVL trees trigger single or double rotations whenever any balance factor exceeds ±1.',
            },
            {
                id: 'dsa-q-tree-3',
                question: 'What is the worst-case search complexity of an unbalanced BST built from sorted input [1, 2, 3, ..., n]?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                correctIndex: 2,
                explanation: 'Inserting sorted values creates a skewed chain of height n, degrading search to O(n).',
            },
        ],
    },
    {
        id: 'heaps',
        categoryCode: 'I',
        title: 'Heaps & Priority Queues',
        subtitle: 'Min Heap, Max Heap, Heapify, Heap Sort, Priority Queue, and Top-K Elements',
        subtopics: [
            'Min Heap',
            'Max Heap',
            'Heapify',
            'Heap Sort',
            'Priority Queue',
            'Top K Elements',
        ],
        visualizerPreset: 'heap',
        visualizerLabel: 'Visualize Heap Sort & Heapify',
        intro: 'A Binary Heap is a complete binary tree stored compactly inside a flat array where the minimum (or maximum) element always sits at index 0—delivering O(1) peek and O(log n) insert/extract for scheduling, Top-K streaming, and Dijkstra’s algorithm.',
        simpleDefinition: 'A Max-Heap ensures every parent is ≥ its children (`left = 2i+1`, `right = 2i+2`), while a Min-Heap ensures every parent is ≤ its children.',
        whyUseIt: [
            'Maintains the running Top-K largest elements in O(n log k) using a size-k Min-Heap.',
            'Floyd’s bottom-up `heapify` builds a valid heap from any array in O(n) linear time.',
            'Powers Dijkstra’s shortest path, Prim’s MST, Huffman coding, and median streams.',
        ],
        realWorldApplications: [
            'OS process priority schedulers and event-driven simulation timers.',
            'Streaming analytics computing real-time Top-K trending queries or median latency.',
            'K-way merge of sorted log files in distributed search engines.',
        ],
        howItWorksSteps: [
            'Insert at the end of the array and bubble up (`siftUp`) while violating the parent invariant.',
            'Extract root by swapping index 0 with the last element, popping the tail, and sifting down (`siftDown`).',
            'Build a heap in O(n) by running `siftDown` from index `floor(n/2) - 1` down to `0`.',
        ],
        visualSummary: 'Run Heap Sort in the Visualizer to watch bottom-up Max-Heapify and repeated max extractions lock sorted values into place.',
        pseudocode: `function siftDown(heap, n, i):
  largest = i
  l = 2*i + 1, r = 2*i + 2
  if l < n and heap[l] > heap[largest]: largest = l
  if r < n and heap[r] > heap[largest]: largest = r
  if largest != i:
    swap(heap[i], heap[largest])
    siftDown(heap, n, largest)`,
        cppCode: `#include <vector>
#include <queue>
using namespace std;

// Top-K Largest Elements — O(n log k) Time | O(k) Space
vector<int> topKLargest(const vector<int>& nums, int k) {
  priority_queue<int, vector<int>, greater<int>> minHeap;
  for (int x : nums) {
    minHeap.push(x);
    if ((int)minHeap.size() > k) minHeap.pop();
  }
  vector<int> res;
  while (!minHeap.empty()) { res.push_back(minHeap.top()); minHeap.pop(); }
  return res;
}`,
        jsCode: `// Compact Min-Heap for Top-K & Dijkstra — O(log n) push/pop
class MinHeap {
  constructor() { this.a = []; }
  push(v) {
    this.a.push(v);
    let i = this.a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.a[p] <= this.a[i]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }
  pop() {
    const top = this.a[0], last = this.a.pop();
    if (this.a.length) {
      this.a[0] = last;
      let i = 0;
      while (true) {
        let s = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < this.a.length && this.a[l] < this.a[s]) s = l;
        if (r < this.a.length && this.a[r] < this.a[s]) s = r;
        if (s === i) break;
        [this.a[i], this.a[s]] = [this.a[s], this.a[i]];
        i = s;
      }
    }
    return top;
  }
}`,
        dryRunInput: 'topKLargest([3, 9, 1, 7, 5], k = 2)',
        dryRunRows: [
            { step: 1, state: 'push 3, push 9', operation: 'minHeap = [3, 9]', explanation: 'Heap size reaches k=2.' },
            { step: 2, state: 'push 1 -> pop min (1)', operation: 'minHeap = [3, 9]', explanation: '1 is smaller than top 2, evicted immediately.' },
            { step: 3, state: 'push 7 -> pop 3; push 5 -> pop 5', operation: 'minHeap = [7, 9]', explanation: 'Remaining heap holds exact top 2 values.' },
        ],
        timeComplexity: { best: 'O(1) peek', average: 'O(log n) push/pop', worst: 'O(n) build heap', note: 'Top-K takes O(n log k), beating O(n log n) full sort when k ≪ n.' },
        spaceComplexity: { auxiliary: 'O(k) or O(n)', note: 'Zero pointer overhead thanks to flat array layout.' },
        advantages: [
            'O(1) minimum/maximum inspection and compact cache-friendly array representation.',
            'Bottom-up heap construction runs in strict O(n) time.',
        ],
        disadvantages: [
            'Searching for an arbitrary non-root element takes O(n) linear time.',
            'Standard JavaScript lacks a built-in PriorityQueue class (easy 25-line class solves this).',
        ],
        commonMistakes: [
            'Using a Max-Heap instead of a size-k Min-Heap when finding the K largest elements.',
            'Mixing up 0-indexed child formulas (`2i+1`, `2i+2`) with 1-indexed formulas (`2i`, `2i+1`).',
        ],
        interviewTips: [
            'Remember the Two-Heap pattern (Max-Heap for lower half + Min-Heap for upper half) for Finding Median from a Data Stream.',
            'In C++, `priority_queue<int>` is a Max-Heap by default; pass `greater<int>` for a Min-Heap.',
        ],
        relatedTopics: ['trees', 'searching-sorting', 'graphs'],
        quiz: [
            {
                id: 'dsa-q-heap-1',
                question: 'In a 0-indexed binary heap array, what are the left and right child indices of node i?',
                options: ['i+1 and i+2', '2i and 2i+1', '2i+1 and 2i+2', 'i/2 and i/2+1'],
                correctIndex: 2,
                explanation: 'For 0-based indexing, left = 2i + 1, right = 2i + 2, and parent = floor((i - 1) / 2).',
            },
            {
                id: 'dsa-q-heap-2',
                question: 'What is the time complexity of building a heap from an unsorted array using bottom-up Floyd Heapify?',
                options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
                correctIndex: 0,
                explanation: 'Most nodes are near the bottom with tiny sift distances; the geometric series converges to O(n).',
            },
            {
                id: 'dsa-q-heap-3',
                question: 'Which heap type keeps memory at O(k) when finding the K largest numbers in a stream?',
                options: ['Size-k Max-Heap', 'Size-k Min-Heap', 'Unbounded Stack', 'FIFO Queue'],
                correctIndex: 1,
                explanation: 'A Min-Heap of size k lets you evict the smallest candidate in O(log k) whenever size exceeds k.',
            },
        ],
    },
    {
        id: 'graphs',
        categoryCode: 'J',
        title: 'Graphs & Network Algorithms',
        subtitle: 'BFS, DFS, Dijkstra, Bellman-Ford, Floyd-Warshall, Prim, Kruskal MST, Topological Sort, and DSU',
        subtopics: [
            'Graph Fundamentals',
            'Directed and Undirected Graphs',
            'Weighted Graphs',
            'Adjacency Matrix',
            'Adjacency List',
            'BFS',
            'DFS',
            "Dijkstra's Algorithm",
            'Bellman-Ford',
            'Floyd-Warshall',
            "Prim's Algorithm",
            "Kruskal's Algorithm",
            'Topological Sorting',
            'Cycle Detection',
            'Minimum Spanning Tree',
            'Disjoint Set Union',
        ],
        visualizerPreset: 'dijkstra',
        visualizerLabel: 'Launch BFS, DFS & Dijkstra Visualizer',
        intro: 'Graphs model arbitrary pairwise relationships—maps, social networks, build dependencies, and internet routers. Mastering BFS, DFS, Dijkstra, Topological Sort, and Union-Find (DSU) prepares you for the toughest algorithmic design rounds.',
        simpleDefinition: 'A graph G = (V, E) consists of vertices (nodes) connected by directed or undirected edges, optionally carrying numeric weights.',
        whyUseIt: [
            'BFS computes exact shortest paths in unweighted graphs in O(V + E).',
            'Dijkstra’s algorithm computes shortest weighted paths with non-negative weights in O((V + E) log V).',
            'Kahn’s Topological Sort schedules dependency DAGs and detects dependency cycles.',
        ],
        realWorldApplications: [
            'GPS turn-by-turn routing (Dijkstra / A*) and flight network optimization.',
            'Package managers (npm, cargo, cmake) resolving build dependency DAGs via Topological Sort.',
            'Telecom fiber-optic Minimum Spanning Trees (Kruskal + DSU) and social graph recommendations.',
        ],
        howItWorksSteps: [
            'Represent sparse graphs with an Adjacency List (`O(V + E)` space) rather than an `O(V²)` Matrix.',
            'Always maintain a `visited` set so cyclic graphs never trigger infinite recursion/loops.',
            'In Dijkstra, pop the smallest tentative distance from a Min-Heap and relax outgoing edges.',
            'For negative edge weights use Bellman-Ford `O(V·E)`; for all-pairs shortest paths use Floyd-Warshall `O(V³)`.',
        ],
        visualSummary: 'Launch the Graph Visualizer to animate BFS queues, DFS stacks, and weighted Dijkstra shortest-path relaxations with live distance tables!',
        pseudocode: `function dijkstra(adj, src):
  dist = map(all nodes -> Infinity); dist[src] = 0
  pq = MinHeap([(0, src)])
  while pq not empty:
    (d, u) = pq.popMin()
    if d > dist[u]: continue
    for (v, w) in adj[u]:
      if dist[u] + w < dist[v]:
        dist[v] = dist[u] + w
        pq.push((dist[v], v))
  return dist`,
        cppCode: `#include <vector>
#include <queue>
#include <limits>
using namespace std;

// Dijkstra's Shortest Path — O((V + E) log V)
vector<int> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
  const int INF = numeric_limits<int>::max();
  vector<int> dist(n, INF);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  dist[src] = 0; pq.push({0, src});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push({dist[v], v});
      }
    }
  }
  return dist;
}`,
        jsCode: `// Kahn's Topological Sort (DAG) — O(V + E) Time
function topoSort(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  const order = [];
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return order.length === n ? order : []; // empty => cycle detected
}`,
        dryRunInput: 'Weighted Graph src = A (A-C:2, A-B:4, C-B:1, B-D:5)',
        dryRunRows: [
            { step: 1, state: 'dist={A:0, B:∞, C:∞, D:∞}', operation: 'Settle A', explanation: 'Relax A→B (4) and A→C (2).' },
            { step: 2, state: 'dist={A:0, B:4, C:2, D:∞}', operation: 'Settle C (dist=2)', explanation: 'Relax C→B: 2 + 1 = 3 < 4! dist[B] improved to 3.' },
            { step: 3, state: 'dist={A:0, B:3, C:2, D:8}', operation: 'Settle B (dist=3)', explanation: 'Relax B→D: 3 + 5 = 8. Shortest paths locked.' },
        ],
        timeComplexity: { best: 'O(V + E) BFS/DFS', average: 'O((V+E) log V) Dijkstra', worst: 'O(V³) Floyd-Warshall', note: 'Union-Find with path compression + union by rank runs in O(α(V)) ≈ O(1).' },
        spaceComplexity: { auxiliary: 'O(V + E)', note: 'Adjacency list + visited/distance structures.' },
        advantages: [
            'Expresses any network, grid, state-transition machine, or dependency graph.',
            'Rich library of exact polynomial-time algorithms for connectivity, flow, and routing.',
        ],
        disadvantages: [
            'Dijkstra fails on negative edge weights (use Bellman-Ford instead).',
            'Dense graphs (`E ≈ V²`) consume significant memory in adjacency representations.',
        ],
        commonMistakes: [
            'Forgetting to check `if (d > dist[u]) continue;` for stale heap entries in Dijkstra.',
            'Running Topological Sort on an undirected graph or forgetting to verify `order.length === V` for cycles.',
        ],
        interviewTips: [
            'Grids (`m × n`) are implicit graphs where each cell has 4 (or 8) neighbors—BFS finds shortest grid path.',
            'Whenever you see "prerequisites", "course schedule", or "build order", think Topological Sort immediately.',
        ],
        relatedTopics: ['trees', 'heaps', 'advanced'],
        quiz: [
            {
                id: 'dsa-q-gr-1',
                question: 'Which shortest-path algorithm correctly handles graphs with negative edge weights?',
                options: ["Dijkstra's Algorithm", 'Bellman-Ford Algorithm', 'Unweighted BFS', "Prim's Algorithm"],
                correctIndex: 1,
                explanation: 'Bellman-Ford relaxes all edges V - 1 times and even detects negative-weight cycles.',
            },
            {
                id: 'dsa-q-gr-2',
                question: 'Which data structure makes Kruskal’s Minimum Spanning Tree cycle check run in near-O(1) time?',
                options: ['Stack', 'Disjoint Set Union (Union-Find)', 'Queue', 'Trie'],
                correctIndex: 1,
                explanation: 'DSU with path compression and union by rank checks connected components in O(α(V)).',
            },
            {
                id: 'dsa-q-gr-3',
                question: 'A Topological Sort exists if and only if a directed graph is:',
                options: ['Connected', 'Weighted', 'Acyclic (a DAG)', 'Complete'],
                correctIndex: 2,
                explanation: 'Any directed cycle makes a valid linear prerequisite ordering impossible.',
            },
        ],
    },
    {
        id: 'recursion',
        categoryCode: 'K',
        title: 'Recursion & Backtracking',
        subtitle: 'Recursion Trees, Factorial, Fibonacci, Subsets, Permutations, Combinations, N-Queens, Sudoku, and Maze',
        subtopics: [
            'Recursion',
            'Recursion Tree',
            'Factorial',
            'Fibonacci',
            'Subsets',
            'Permutations',
            'Combinations',
            'N-Queens',
            'Sudoku Solver',
            'Rat in a Maze',
        ],
        visualizerPreset: 'n-queens',
        visualizerLabel: 'Launch N-Queens Backtracking Board',
        intro: 'Recursion breaks a problem into smaller self-similar subproblems; Backtracking systematically explores decision trees—choosing a branch, recursing, and cleanly undoing the choice whenever constraints fail.',
        simpleDefinition: 'Backtracking is depth-first search over a decision tree with pruning: make a choice → recurse → undo the choice ("backtrack") to explore alternatives.',
        whyUseIt: [
            'Solves constraint-satisfaction puzzles (N-Queens, Sudoku, Crossword, Graph Coloring).',
            'Generates exact combinatorial sets (subsets, permutations, k-combinations).',
            'Pruning infeasible branches early cuts exponential search spaces dramatically.',
        ],
        realWorldApplications: [
            'SAT solvers, theorem provers, and automated timetable/shift schedulers.',
            'Regex backtracking engines and game AI move-tree exploration.',
            'Circuit board routing and constraint programming solvers.',
        ],
        howItWorksSteps: [
            'Define the exact Base Case where recursion stops and records a complete solution.',
            'Iterate over valid candidate choices at the current decision level.',
            'Prune invalid choices before recursing (e.g., column/diagonal attack check in N-Queens).',
            'Undo state mutation immediately after the recursive call returns.',
        ],
        visualSummary: 'Watch the interactive N-Queens Chessboard place queens row by row, highlight attack conflicts in rose, and backtrack cleanly out of dead ends!',
        pseudocode: `function backtrack(path, choices):
  if isGoal(path):
    results.add(copy(path))
    return
  for choice in choices:
    if not isValid(path, choice): continue
    path.push(choice)         // 1. Choose
    backtrack(path, choices)  // 2. Explore
    path.pop()                // 3. Un-choose (Backtrack)`,
        cppCode: `#include <vector>
using namespace std;

// Generate All Subsets — O(n · 2^n) Time
void dfsSubsets(int idx, const vector<int>& nums, vector<int>& cur, vector<vector<int>>& out) {
  out.push_back(cur);
  for (int i = idx; i < (int)nums.size(); ++i) {
    cur.push_back(nums[i]);
    dfsSubsets(i + 1, nums, cur, out);
    cur.pop_back();
  }
}`,
        jsCode: `// Generate All Subsets — O(n · 2^n) Time
function subsets(nums) {
  const out = [];
  const cur = [];
  function dfs(start) {
    out.push([...cur]);
    for (let i = start; i < nums.length; i++) {
      cur.push(nums[i]);
      dfs(i + 1);
      cur.pop();
    }
  }
  dfs(0);
  return out;
}`,
        dryRunInput: 'subsets([1, 2])',
        dryRunRows: [
            { step: 1, state: 'start=0, cur=[]', operation: 'record []', explanation: 'Empty subset recorded at root.' },
            { step: 2, state: 'choose 1 -> cur=[1]', operation: 'record [1], recurse(1)', explanation: 'Explore branches containing 1.' },
            { step: 3, state: 'choose 2 -> cur=[1,2]', operation: 'record [1,2], backtrack to []', explanation: 'Pop 2, pop 1, then explore branch starting at 2 → record [2].' },
        ],
        timeComplexity: { best: 'O(2^n) subsets', average: 'O(N!) permutations', worst: 'Exponential', note: 'Pruning reduces practical runtime by orders of magnitude.' },
        spaceComplexity: { auxiliary: 'O(depth)', note: 'Call stack depth plus current path buffer (excluding output storage).' },
        advantages: [
            'Clean, declarative template covering nearly all combinatorial & puzzle problems.',
            'Only holds one active path in memory at a time (O(depth) space).',
        ],
        disadvantages: [
            'Exponential worst-case growth when problem sizes exceed n ≈ 20 without DP memoization.',
            'Missing or flawed base cases cause stack overflow errors.',
        ],
        commonMistakes: [
            'Pushing the mutable `cur` reference into `results` instead of a shallow copy (`[...cur]`).',
            'Forgetting to undo a visited flag or board cell when returning from a recursive call.',
        ],
        interviewTips: [
            'Draw the first 2 levels of the recursion tree to verify branching factor and duplicate skipping.',
            'To avoid duplicate subsets/permutations on repeated inputs, sort first and skip `if (i > start && nums[i] === nums[i-1]) continue`.',
        ],
        relatedTopics: ['dynamic-programming', 'trees', 'complexity'],
        quiz: [
            {
                id: 'dsa-q-rec-1',
                question: 'How many distinct subsets does a set of n unique elements have?',
                options: ['n!', '2^n', 'n²', 'n · log n'],
                correctIndex: 1,
                explanation: 'Each element has 2 independent choices (include or exclude), yielding 2^n subsets.',
            },
            {
                id: 'dsa-q-rec-2',
                question: 'In the backtracking template, why must you copy `cur` (`[...cur]`) when recording a solution?',
                options: ['To sort it', 'Because `cur` is mutated in-place during subsequent backtracking', 'To free memory', 'To reverse it'],
                correctIndex: 1,
                explanation: 'Without cloning, every recorded entry points to the same array that ends up empty at the end.',
            },
            {
                id: 'dsa-q-rec-3',
                question: 'What converts overlapping exponential recursion (like naive Fibonacci) into polynomial time?',
                options: ['Sorting', 'Memoization / Dynamic Programming', 'Linked Lists', 'Bubble Sort'],
                correctIndex: 1,
                explanation: 'Caching subproblem results avoids recomputing identical states exponentially many times.',
            },
        ],
    },
    {
        id: 'dynamic-programming',
        categoryCode: 'L',
        title: 'Dynamic Programming (DP)',
        subtitle: 'Memoization, Tabulation, Climbing Stairs, 0/1 Knapsack, LCS, LIS, Coin Change, MCM, and Grid DP',
        subtopics: [
            'Introduction to DP',
            'Memoization',
            'Tabulation',
            'Fibonacci DP',
            'Climbing Stairs',
            '0/1 Knapsack',
            'Longest Common Subsequence',
            'Longest Increasing Subsequence',
            'Coin Change',
            'Matrix Chain Multiplication',
            'Grid DP',
        ],
        visualizerPreset: 'knapsack',
        visualizerLabel: 'Launch 0/1 Knapsack DP Table Visualizer',
        intro: 'Dynamic Programming transforms exponential recursive trees into fast polynomial algorithms whenever a problem exhibits Optimal Substructure and Overlapping Subproblems—via top-down Memoization or bottom-up Tabulation.',
        simpleDefinition: 'Dynamic Programming solves complex optimization or counting problems by breaking them into overlapping subproblems, solving each state once, and reusing cached answers.',
        whyUseIt: [
            'Turns O(2^n) recursive branching into O(n), O(n·W), or O(n·m) table transitions.',
            'Bottom-up tabulation eliminates recursion overhead and often compresses space from O(n·m) to O(m).',
            'Provides exact globally optimal answers where greedy heuristics fail (e.g., 0/1 Knapsack, Coin Change).',
        ],
        realWorldApplications: [
            'Git diff & DNA sequence alignment (Longest Common Subsequence / Edit Distance).',
            'Resource allocation, portfolio budgeting, and cargo loading (Knapsack variants).',
            'Speech recognition (Viterbi DP) and seam-carving content-aware image resizing.',
        ],
        howItWorksSteps: [
            '1. Define the DP state clearly (e.g., `dp[i][w] = max value using first i items with capacity w`).',
            '2. Write the recurrence relation (take vs skip, or transition over previous choices).',
            '3. Set base cases (`dp[0][w] = 0`, `dp[i][0] = 0`).',
            '4. Determine iteration order (bottom-up) and optionally compress space to 1D rolling arrays.',
        ],
        visualSummary: 'Watch our interactive 0/1 Knapsack DP Table highlight source dependency cells (`dp[i-1][w]` and `dp[i-1][w-wt]`) as every optimal value fills in real time!',
        pseudocode: `function coinChangeMin(coins, amount):
  dp = array(amount + 1, Infinity)
  dp[0] = 0
  for a from 1 to amount:
    for c in coins:
      if a >= c:
        dp[a] = min(dp[a], 1 + dp[a - c])
  return dp[amount] == Infinity ? -1 : dp[amount]`,
        cppCode: `#include <vector>
#include <algorithm>
using namespace std;

// 0/1 Knapsack (Space-Optimized 1D DP) — O(n*W) Time | O(W) Space
int knapsack01(const vector<int>& wt, const vector<int>& val, int W) {
  vector<int> dp(W + 1, 0);
  for (size_t i = 0; i < wt.size(); ++i) {
    for (int w = W; w >= wt[i]; --w) {
      dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
    }
  }
  return dp[W];
}`,
        jsCode: `// 0/1 Knapsack (Space-Optimized 1D DP) — O(n*W) Time | O(W) Space
function knapsack01(wt, val, W) {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = W; w >= wt[i]; w--) {
      dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
    }
  }
  return dp[W];
}`,
        dryRunInput: 'wt=[2,3,4,5], val=[3,4,5,8], W=7',
        dryRunRows: [
            { step: 1, state: 'After Item 1 (w=2,v=3)', operation: 'dp[2..7] = 3', explanation: 'Any capacity ≥ 2 can take Item 1 for value 3.' },
            { step: 2, state: 'After Item 2 (w=3,v=4)', operation: 'dp[5]=7, dp[7]=7', explanation: 'Combining Item 1 + Item 2 gives value 7 at weight 5.' },
            { step: 3, state: 'After Item 4 (w=5,v=8)', operation: 'dp[7] = max(8, 8 + dp[2]) = 11', explanation: 'Item 4 (wt 5, val 8) + Item 1 (wt 2, val 3) = optimal 11.' },
        ],
        timeComplexity: { best: 'O(n)', average: 'O(n · W) or O(n · m)', worst: 'O(states × transitions)', note: 'Total time equals number of unique states times transition cost.' },
        spaceComplexity: { auxiliary: 'O(W) optimized', note: 'Rolling 1D arrays reduce 2D DP tables by a factor of n.' },
        advantages: [
            'Guarantees exact global optimum across exponential decision spaces.',
            'Predictable polynomial runtime with simple nested loops in tabulation form.',
        ],
        disadvantages: [
            'Identifying the right state formulation takes structured practice.',
            'Pseudo-polynomial algorithms like Knapsack O(n·W) slow down if W is huge (10⁹).',
        ],
        commonMistakes: [
            'Iterating `w` forwards instead of backwards in 1D 0/1 Knapsack (which turns it into unbounded knapsack!).',
            'Forgetting base-case overflow guards (`Infinity + 1` or `INT_MAX + 1` in C++).',
        ],
        interviewTips: [
            'Always start by writing the clean top-down memoized recursion—then convert to bottom-up tabulation if asked.',
            'Look for keywords: "minimum cost", "maximum profit", "number of ways", "longest subsequence".',
        ],
        relatedTopics: ['recursion', 'greedy', 'advanced'],
        quiz: [
            {
                id: 'dsa-q-dp-1',
                question: 'Which two properties must a problem satisfy for Dynamic Programming to apply?',
                options: ['Sorted input & unique keys', 'Optimal substructure & overlapping subproblems', 'DAG structure & non-negative weights', 'Balanced height & O(1) space'],
                correctIndex: 1,
                explanation: 'DP relies on optimal substructure (optimal solution composed of optimal sub-solutions) and overlapping subproblems.',
            },
            {
                id: 'dsa-q-dp-2',
                question: 'Why must the inner capacity loop run backwards (`w = W` down to `wt[i]`) in space-optimized 1D 0/1 Knapsack?',
                options: ['For cache alignment', 'To prevent using the same item multiple times in the same row', 'To reverse the output', 'Because weights are negative'],
                correctIndex: 1,
                explanation: 'Iterating backwards ensures `dp[w - wt[i]]` still holds the value from the previous item row `i - 1`.',
            },
            {
                id: 'dsa-q-dp-3',
                question: 'What is the time complexity of standard Longest Common Subsequence (LCS) on strings of lengths m and n?',
                options: ['O(m + n)', 'O(m · n)', 'O(2^(m+n))', 'O(m log n)'],
                correctIndex: 1,
                explanation: 'LCS fills an (m + 1) × (n + 1) table with O(1) work per cell, totaling O(m · n).',
            },
        ],
    },
    {
        id: 'greedy',
        categoryCode: 'M',
        title: 'Greedy Algorithms',
        subtitle: 'Activity Selection, Fractional Knapsack, Job Sequencing, Huffman Coding, and Interval Scheduling',
        subtopics: [
            'Activity Selection',
            'Fractional Knapsack',
            'Job Sequencing',
            'Huffman Coding',
            'Interval Scheduling',
        ],
        visualizerPreset: 'dijkstra',
        visualizerLabel: 'Visualize Greedy Choice (Dijkstra)',
        intro: 'Greedy algorithms make the locally optimal choice at each step without reconsidering past decisions. When the Greedy Choice Property holds, greedy solutions run in crisp O(n log n) time and O(1) extra space—beating heavier DP tables.',
        simpleDefinition: 'A greedy algorithm sorts or prioritizes candidates by a proven criterion (like earliest finish time or highest value/weight ratio) and commits to the best valid choice immediately.',
        whyUseIt: [
            'Dramatically faster and leaner than Dynamic Programming whenever a greedy exchange proof holds.',
            'Solves interval scheduling, Huffman compression, fractional knapsack, and MSTs cleanly.',
        ],
        realWorldApplications: [
            'ZIP / PNG / MP3 lossless prefix compression (Huffman Coding).',
            'Meeting room & cloud compute interval schedulers (Earliest Finish Time).',
            'Network routing tables (Dijkstra) and power grid layout (Prim/Kruskal).',
        ],
        howItWorksSteps: [
            'Sort items by the mathematically optimal key (e.g., end time for Activity Selection, value/weight ratio for Fractional Knapsack).',
            'Iterate once, greedily accepting each item that stays compatible with prior choices.',
            'Verify with an exchange argument or counterexample test that local optimality implies global optimality.',
        ],
        visualSummary: 'Watch Dijkstra’s greedy Min-Heap selection lock the globally shortest settled distance on every iteration in the Visualizer.',
        pseudocode: `function activitySelection(intervals):
  sort intervals by endTime ascending
  count = 0, lastEnd = -Infinity
  for [start, end] in intervals:
    if start >= lastEnd:
      count += 1
      lastEnd = end
  return count`,
        cppCode: `#include <vector>
#include <algorithm>
using namespace std;

// Activity Selection / Non-Overlapping Intervals — O(n log n) Time
int maxActivities(vector<pair<int,int>>& iv) {
  sort(iv.begin(), iv.end(), [](auto& a, auto& b) { return a.second < b.second; });
  int count = 0, lastEnd = -1e9;
  for (auto& [s, e] : iv) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
        jsCode: `// Activity Selection / Non-Overlapping Intervals — O(n log n) Time
function maxActivities(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [start, end] of sorted) {
    if (start >= lastEnd) { count++; lastEnd = end; }
  }
  return count;
}`,
        dryRunInput: 'intervals = [[1,4], [3,5], [0,6], [5,7], [8,9]]',
        dryRunRows: [
            { step: 1, state: 'Sorted by end: [1,4],[3,5],[0,6],[5,7],[8,9]', operation: 'Pick [1,4], lastEnd=4', explanation: 'Earliest finish frees the room fastest.' },
            { step: 2, state: 'Skip [3,5] & [0,6] (start < 4)', operation: 'Pick [5,7], lastEnd=7', explanation: 'Next compatible interval starts at 5 ≥ 4.' },
            { step: 3, state: 'Check [8,9]', operation: 'Pick [8,9] -> count = 3', explanation: '3 non-overlapping activities is globally optimal.' },
        ],
        timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', note: 'Dominated by initial sorting or priority queue operations.' },
        spaceComplexity: { auxiliary: 'O(1) to O(n)', note: 'In-place sort requires O(log n) stack; Huffman uses O(n) heap.' },
        advantages: [
            'Simple, fast O(n log n) or O(n) execution with tiny memory footprint.',
            'Easy to reason about once the sorting criterion is proven.',
        ],
        disadvantages: [
            'A plausible-looking greedy rule can silently give suboptimal answers (e.g., 0/1 Knapsack or arbitrary coin denominations).',
        ],
        commonMistakes: [
            'Sorting Activity Selection by start time or duration instead of earliest end time.',
            'Applying greedy to 0/1 Knapsack instead of Fractional Knapsack.',
        ],
        interviewTips: [
            'Always test your greedy hypothesis against 2–3 small adversarial counterexamples before coding.',
            'If a counterexample breaks greedy, pivot directly to Dynamic Programming.',
        ],
        relatedTopics: ['dynamic-programming', 'heaps', 'graphs'],
        quiz: [
            {
                id: 'dsa-q-grd-1',
                question: 'To maximize the number of non-overlapping activities, how should intervals be sorted?',
                options: ['By start time ascending', 'By finish (end) time ascending', 'By duration descending', 'By start time descending'],
                correctIndex: 1,
                explanation: 'Picking the interval that finishes earliest always leaves the maximum remaining timeline for future activities.',
            },
            {
                id: 'dsa-q-grd-2',
                question: 'For which knapsack variant does the greedy value-to-weight ratio strategy guarantee the optimal answer?',
                options: ['0/1 Knapsack', 'Fractional Knapsack', 'Subset Sum', 'Bounded 0/1 Knapsack'],
                correctIndex: 1,
                explanation: 'Because items can be split fractionally, always taking the highest value-per-unit-weight is optimal.',
            },
            {
                id: 'dsa-q-grd-3',
                question: 'Which data structure efficiently builds an optimal Huffman Coding tree in O(n log n)?',
                options: ['Stack', 'Min-Heap (Priority Queue)', 'Hash Map', 'Linked List'],
                correctIndex: 1,
                explanation: 'Huffman Coding repeatedly extracts the two lowest-frequency nodes from a Min-Heap and merges them.',
            },
        ],
    },
    {
        id: 'advanced',
        categoryCode: 'N',
        title: 'Advanced Data Structures & Algorithms',
        subtitle: 'Trie, Segment Tree, Fenwick Tree (BIT), Bit Manipulation, Bitmasking, Divide & Conquer, and Advanced Graphs',
        subtopics: [
            'Trie',
            'Segment Tree',
            'Fenwick Tree',
            'Bit Manipulation',
            'Bitmasking',
            'Divide and Conquer',
            'Advanced Graph Algorithms',
        ],
        visualizerPreset: 'merge',
        visualizerLabel: 'Visualize Divide & Conquer (Merge Sort)',
        intro: 'Advanced data structures power industrial-grade search engines, financial order books, and competitive programming breakthroughs—delivering O(L) prefix search via Tries, O(log n) dynamic range queries via Segment & Fenwick Trees, and hardware-speed Bit Manipulation.',
        simpleDefinition: 'Tries index strings character-by-character; Segment/Fenwick trees maintain dynamic range aggregates with O(log n) point updates and queries; Bitmasking encodes subsets inside single CPU registers.',
        whyUseIt: [
            'Tries answer prefix autocomplete queries in O(wordLength) independent of dictionary size.',
            'Segment Trees and Fenwick Trees (BIT) support dynamic range sums/minimums AND point updates in O(log n).',
            'Bit manipulation (`x & (x - 1)`, XOR cancellation, bitmasks) achieves nanosecond set operations.',
        ],
        realWorldApplications: [
            'Search bar autocomplete, spell checkers, and IP routing longest-prefix match (Tries).',
            'Financial analytics & game leaderboards with live updates and range aggregates (Fenwick / Segment Trees).',
            'Permissions flags, bloom filters, graphics shaders, and Travelling Salesperson Bitmask DP.',
        ],
        howItWorksSteps: [
            'Trie: walk child links per character; mark `isEnd = true` at word completion.',
            'Fenwick Tree: update upward via `i += i & -i` and query prefix sums downward via `i -= i & -i`.',
            'Segment Tree: store binary range merges in a `4*n` array supporting arbitrary associative ops (sum, min, max, gcd).',
            'Bitmasking: test bit `k` with `(mask >> k) & 1`, set bit with `mask | (1 << k)`, clear lowest set bit with `x & (x - 1)`.',
        ],
        visualSummary: 'Explore Divide & Conquer splitting and merging in the Visualizer, then solve the Trie, Fenwick Tree, Segment Tree, and Bitmask challenges in the 250-problem bank.',
        pseudocode: `// Fenwick Tree (Binary Indexed Tree) — O(log n) Update & Prefix Sum
function update(bit, i, delta):
  while i <= n:
    bit[i] += delta
    i += i & (-i)

function query(bit, i):
  sum = 0
  while i > 0:
    sum += bit[i]
    i -= i & (-i)
  return sum`,
        cppCode: `#include <vector>
using namespace std;

// Fenwick Tree (BIT) — O(log n) Point Update & Range Sum
struct FenwickTree {
  int n;
  vector<long long> bit;
  FenwickTree(int n) : n(n), bit(n + 1, 0) {}
  void add(int i, long long delta) {
    for (; i <= n; i += i & -i) bit[i] += delta;
  }
  long long prefixSum(int i) const {
    long long s = 0;
    for (; i > 0; i -= i & -i) s += bit[i];
    return s;
  }
  long long rangeSum(int l, int r) const {
    return prefixSum(r) - prefixSum(l - 1);
  }
};`,
        jsCode: `// Fenwick Tree (BIT) — O(log n) Point Update & Range Sum
class FenwickTree {
  constructor(n) {
    this.n = n;
    this.bit = new Array(n + 1).fill(0);
  }
  add(i, delta) {
    for (; i <= this.n; i += i & -i) this.bit[i] += delta;
  }
  prefixSum(i) {
    let sum = 0;
    for (; i > 0; i -= i & -i) sum += this.bit[i];
    return sum;
  }
  rangeSum(l, r) {
    return this.prefixSum(r) - this.prefixSum(l - 1);
  }
}`,
        dryRunInput: 'FenwickTree(n=6): add(3, +5), query(6)',
        dryRunRows: [
            { step: 1, state: 'add(i=3, +5)', operation: 'bit[3]+=5; i=3+(3&-3)=4; bit[4]+=5', explanation: 'Lowest set bit jumps upward to covering range nodes.' },
            { step: 2, state: 'query(i=6)', operation: 'sum += bit[6] (0); i=6-2=4; sum += bit[4] (5)', explanation: 'Prefix sum jumps downward in O(log n) steps returning 5.' },
        ],
        timeComplexity: { best: 'O(1) bit ops', average: 'O(log n) BIT/SegTree', worst: 'O(L) Trie lookup', note: 'Beats static prefix sums whenever values update frequently.' },
        spaceComplexity: { auxiliary: 'O(n) BIT / O(4n) SegTree', note: 'Fenwick Tree uses exact n + 1 array slots with tiny constant factor.' },
        advantages: [
            'Fenwick Trees take ~12 lines of code and run dramatically faster than pointer-based trees.',
            'Segment Trees support lazy propagation for O(log n) range updates + range queries.',
        ],
        disadvantages: [
            'Tries can consume significant memory if every node allocates a 26-pointer array without compression.',
            'Bitmask DP scales only up to n ≈ 20 (2^20 ≈ 10⁶ states).',
        ],
        commonMistakes: [
            'Using 0-based indices in a Fenwick Tree (`i += i & -i` loops forever at `i = 0`!).',
            'Forgetting operator precedence in bit expressions (`(x & 1) === 0`, NOT `x & 1 === 0`).',
        ],
        interviewTips: [
            'Know `x & (x - 1)` (clears lowest set bit) and `a ^ a = 0` (finds single non-duplicate in O(1) space).',
            'Mention Trie immediately when a prompt asks for word dictionary prefix matching or Word Search II.',
        ],
        relatedTopics: ['trees', 'graphs', 'dynamic-programming'],
        quiz: [
            {
                id: 'dsa-q-adv-1',
                question: 'What does the bit expression `x & (x - 1)` accomplish for any positive integer x?',
                options: ['Doubles x', 'Clears the lowest set (1) bit of x', 'Sets all bits to 1', 'Reverses all bits'],
                correctIndex: 1,
                explanation: 'Subtracting 1 flips the lowest 1-bit to 0 and trailing 0s to 1; ANDing with x clears that lowest 1-bit.',
            },
            {
                id: 'dsa-q-adv-2',
                question: 'Why must Fenwick Tree (Binary Indexed Tree) indices start at 1 instead of 0?',
                options: ['Arrays in JS start at 1', 'At i = 0, `i & -i` is 0, causing an infinite loop', 'Negative numbers fail', 'It doubles memory'],
                correctIndex: 1,
                explanation: 'Since `0 & -0 === 0`, advancing `i += i & -i` from index 0 would never progress.',
            },
            {
                id: 'dsa-q-adv-3',
                question: 'What is the lookup time complexity of searching a word of length L in a Trie containing N words?',
                options: ['O(N)', 'O(log N)', 'O(L)', 'O(N · L)'],
                correctIndex: 2,
                explanation: 'A Trie follows at most one edge per character, taking O(L) time independent of N.',
            },
        ],
    },
];
export const DSA_TOPIC_GUIDES = BASE_DSA_TOPIC_GUIDES.map((guide) => {
    const extraQuiz = DSA_EXTRA_TOPIC_QUIZZES[guide.id];
    if (!extraQuiz) return guide;
    return {
        ...guide,
        quiz: [...guide.quiz, ...extraQuiz],
    };
});
export const DSA_TOPIC_GUIDE_BY_ID = new Map(DSA_TOPIC_GUIDES.map((g) => [g.id, g]));
export function getDsaTopicGuide(topicId) {
    return DSA_TOPIC_GUIDE_BY_ID.get(topicId);
}
