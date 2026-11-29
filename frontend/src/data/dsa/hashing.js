import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'longest-consecutive-sequence',
        title: 'Longest Consecutive Sequence',
        difficulty: 'Medium',
        tags: ['Hashing', 'Hash Set', 'O(n)'],
        statement: 'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.',
        inputFormat: 'Unsorted integer array nums.',
        outputFormat: 'Length of the longest consecutive sequence.',
        constraints: ['0 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [100,4,200,1,3,2]', output: '4', explanation: 'Sequence [1,2,3,4] has length 4.', jsArgs: [[100, 4, 200, 1, 3, 2]] },
            { input: 'nums = [0,3,7,2,5,8,4,6,0,1]', output: '9', explanation: 'Sequence 0..8 has length 9.', jsArgs: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]] },
        ],
        hints: [
            'Put all numbers into a Hash Set for O(1) membership checks.',
            'Only start counting upward from x if (x - 1) is NOT in the set — that guarantees x is the start of a streak.',
            'Each number is visited at most twice -> O(n) total time.',
        ],
        fnName: 'longestConsecutive',
        jsParams: 'nums',
        jsSolution: `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (!set.has(x - 1)) {
      let cur = x, len = 1;
      while (set.has(cur + 1)) { cur++; len++; }
      best = Math.max(best, len);
    }
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_set>
#include <algorithm>
using namespace std;

int longestConsecutive(const vector<int>& nums) {
    unordered_set<int> s(nums.begin(), nums.end());
    int best = 0;
    for (int x : s) {
        if (!s.count(x - 1)) {
            int cur = x, len = 1;
            while (s.count(cur + 1)) { cur++; len++; }
            best = max(best, len);
        }
    }
    return best;
}

int main() {
    cout << longestConsecutive({100,4,200,1,3,2}) << "\\n";
    return 0;
}`,
        explanation: 'Expanding sequences strictly from their minimum endpoints ensures each element is scanned once in O(n) average time.',
        dryRun: '{100,4,200,1,3,2}: starts are 100(len 1), 200(len 1), 1(1->2->3->4, len 4) -> best=4.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'top-k-frequent-elements',
        title: 'Top K Frequent Elements',
        difficulty: 'Medium',
        tags: ['Hashing', 'Bucket Sort'],
        statement: 'Given an integer array nums and an integer k, return the k most frequent elements ordered from highest frequency to lowest (tie-break by smaller value).',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Array of k most frequent integers.',
        constraints: ['1 <= k <= unique(nums) <= 10^5'],
        samples: [
            { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]', explanation: '1 appears 3x, 2 appears 2x.', jsArgs: [[1, 1, 1, 2, 2, 3], 2] },
            { input: 'nums = [4,4,4,1,1,2,2,2,2], k = 2', output: '[2,4]', explanation: '2 appears 4x, 4 appears 3x.', jsArgs: [[4, 4, 4, 1, 1, 2, 2, 2, 2], 2] },
        ],
        hints: [
            'Count occurrences of each value in a frequency Map.',
            'Group values into frequency buckets indexed 1..n (or sort entries by frequency desc).',
            'Collect the first k elements from highest buckets down.',
        ],
        fnName: 'topKFrequent',
        jsParams: 'nums, k',
        jsSolution: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, k)
    .map(([v]) => v);
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> f;
    for (int x : nums) f[x]++;
    vector<vector<int>> buckets(nums.size() + 1);
    for (auto& [val, cnt] : f) buckets[cnt].push_back(val);
    vector<int> out;
    for (int c = nums.size(); c >= 1 && (int)out.size() < k; c--) {
        sort(buckets[c].begin(), buckets[c].end());
        for (int v : buckets[c]) if ((int)out.size() < k) out.push_back(v);
    }
    return out;
}

int main() {
    auto r = topKFrequent({1,1,1,2,2,3}, 2);
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'Frequency counting followed by bucket selection extracts the top k items cleanly in O(n) (bucket) or O(u log u) time.',
        dryRun: '[1,1,1,2,2,3]: freq={1:3, 2:2, 3:1} -> top 2 are [1, 2].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'contains-duplicate-nearby',
        title: 'Contains Duplicate Within Distance K',
        difficulty: 'Easy',
        tags: ['Hashing', 'Sliding Window'],
        statement: 'Given an integer array nums and an integer k, return true if there are two distinct indices i and j such that nums[i] === nums[j] and |i - j| <= k.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= nums.length <= 10^5', '0 <= k <= 10^5'],
        samples: [
            { input: 'nums = [1,2,3,1], k = 3', output: 'true', explanation: 'Indices 0 and 3 are distance 3 <= 3.', jsArgs: [[1, 2, 3, 1], 3] },
            { input: 'nums = [1,2,3,1,2,3], k = 2', output: 'false', explanation: 'Duplicates are distance 3 > 2.', jsArgs: [[1, 2, 3, 1, 2, 3], 2] },
        ],
        hints: [
            'Store each value’s most recent index in a hash map.',
            'When nums[i] is seen again, check if i - lastIndex <= k.',
            'Update lastIndex to i after checking.',
        ],
        fnName: 'containsNearbyDuplicate',
        jsParams: 'nums, k',
        jsSolution: `function containsNearbyDuplicate(nums, k) {
  const last = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

bool containsNearbyDuplicate(const vector<int>& a, int k) {
    unordered_map<int, int> last;
    for (int i = 0; i < (int)a.size(); i++) {
        if (last.count(a[i]) && i - last[a[i]] <= k) return true;
        last[a[i]] = i;
    }
    return false;
}

int main() {
    cout << (containsNearbyDuplicate({1,2,3,1}, 3) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Tracking the latest seen position of every value detects any nearby duplicate in O(n) time.',
        dryRun: '[1,2,3,1], k=3: map={1:0,2:1,3:2}; at i=3 (val 1), 3 - 0 = 3 <= 3 -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'happy-number-cycle',
        title: 'Happy Number Detection',
        difficulty: 'Easy',
        tags: ['Hashing', 'Hash Set', 'Math'],
        statement: 'Repeatedly replace a positive integer n by the sum of the squares of its digits. Return true if the process reaches 1, or false if it loops endlessly.',
        inputFormat: 'Positive integer n.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= n <= 2^31 - 1'],
        samples: [
            { input: 'n = 19', output: 'true', explanation: '19 -> 82 -> 68 -> 100 -> 1.', jsArgs: [19] },
            { input: 'n = 2', output: 'false', explanation: 'Enters cycle 4 -> 16 -> 37 -> ... -> 4.', jsArgs: [2] },
        ],
        hints: [
            'Write a helper nextVal(x) summing digit^2.',
            'Track visited values in a Hash Set.',
            'Stop if x === 1 (true) or seen.has(x) (false).',
        ],
        fnName: 'isHappy',
        jsParams: 'n',
        jsSolution: `function isHappy(n) {
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    let next = 0;
    while (n > 0) {
      const d = n % 10;
      next += d * d;
      n = Math.floor(n / 10);
    }
    n = next;
  }
  return n === 1;
}`,
        cppSolution: `#include <iostream>
#include <unordered_set>
using namespace std;

bool isHappy(int n) {
    unordered_set<int> seen;
    while (n != 1 && !seen.count(n)) {
        seen.insert(n);
        int nxt = 0;
        while (n) { int d = n % 10; nxt += d * d; n /= 10; }
        n = nxt;
    }
    return n == 1;
}

int main() {
    cout << (isHappy(19) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Because sums of squared digits rapidly fall below 1000, a hash set detects any cycle in bounded O(log n) steps.',
        dryRun: '19 -> 1+81=82 -> 64+4=68 -> 36+64=100 -> 1 -> true.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(log n)',
    },
    {
        id: 'four-sum-count',
        title: '4Sum II (Count Zero-Sum Quadruples)',
        difficulty: 'Medium',
        tags: ['Hashing', 'Meet in the Middle'],
        statement: 'Given four integer arrays A, B, C, D of equal length n, return the number of tuples (i, j, k, l) such that A[i] + B[j] + C[k] + D[l] === 0.',
        inputFormat: 'Four integer arrays A, B, C, D.',
        outputFormat: 'Total count of zero-sum quadruples.',
        constraints: ['1 <= n <= 200'],
        samples: [
            { input: 'A=[1,2], B=[-2,-1], C=[-1,2], D=[0,2]', output: '2', explanation: '(0,0,0,1) and (1,1,0,0) sum to 0.', jsArgs: [[1, 2], [-2, -1], [-1, 2], [0, 2]] },
            { input: 'A=[0], B=[0], C=[0], D=[0]', output: '1', explanation: 'Single quadruple sums to 0.', jsArgs: [[0], [0], [0], [0]] },
        ],
        hints: [
            'A brute force 4-nested loop costs O(n^4).',
            'Split into two halves: store frequency of all (a + b) sums in a Hash Map in O(n^2).',
            'For every pair (c, d), look up -(c + d) in the map and add its frequency.',
        ],
        fnName: 'fourSumCount',
        jsParams: 'A, B, C, D',
        jsSolution: `function fourSumCount(A, B, C, D) {
  const ab = new Map();
  for (const a of A) {
    for (const b of B) ab.set(a + b, (ab.get(a + b) || 0) + 1);
  }
  let count = 0;
  for (const c of C) {
    for (const d of D) count += ab.get(-(c + d)) || 0;
  }
  return count;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int fourSumCount(const vector<int>& A, const vector<int>& B, const vector<int>& C, const vector<int>& D) {
    unordered_map<int, int> ab;
    for (int a : A) for (int b : B) ab[a + b]++;
    int cnt = 0;
    for (int c : C) for (int d : D) if (ab.count(-(c + d))) cnt += ab[-(c + d)];
    return cnt;
}

int main() {
    cout << fourSumCount({1,2},{-2,-1},{-1,2},{0,2}) << "\\n";
    return 0;
}`,
        explanation: 'Meet-in-the-middle hashing splits 4 arrays into two pairs of 2, cutting time from O(n^4) to O(n^2).',
        dryRun: 'A+B sums: {-1:1, 0:2, 1:1}. -(C+D) matches: -(-1+2)=-1 (+1) and -(-1+0)=1 (+1) -> 2.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(n^2)',
    },
    {
        id: 'first-unique-character',
        title: 'First Unique Character in a String',
        difficulty: 'Easy',
        tags: ['Hashing', 'Strings'],
        statement: 'Given a lowercase string s, find the first non-repeating character in it and return its 0-based index. If it does not exist, return -1.',
        inputFormat: 'Lowercase string s.',
        outputFormat: 'Index of first unique character or -1.',
        constraints: ['1 <= s.length <= 10^5'],
        samples: [
            { input: 's = "leetcode"', output: '0', explanation: '"l" appears once at index 0.', jsArgs: ['leetcode'] },
            { input: 's = "loveleetcode"', output: '2', explanation: '"v" at index 2 is first unique.', jsArgs: ['loveleetcode'] },
        ],
        hints: [
            'Pass 1: count frequency of all 26 letters.',
            'Pass 2: scan s left to right and return the first index with count === 1.',
            'Return -1 if none qualify.',
        ],
        fnName: 'firstUniqChar',
        jsParams: 's',
        jsSolution: `function firstUniqChar(s) {
  const cnt = new Int32Array(26);
  for (let i = 0; i < s.length; i++) cnt[s.charCodeAt(i) - 97]++;
  for (let i = 0; i < s.length; i++) if (cnt[s.charCodeAt(i) - 97] === 1) return i;
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <array>
using namespace std;

int firstUniqChar(const string& s) {
    array<int, 26> cnt{};
    for (char c : s) cnt[c - 'a']++;
    for (int i = 0; i < (int)s.size(); i++) if (cnt[s[i] - 'a'] == 1) return i;
    return -1;
}

int main() {
    cout << firstUniqChar("loveleetcode") << "\\n";
    return 0;
}`,
        explanation: 'Two O(n) scans with a 26-slot frequency table identify the earliest unique letter in O(1) space.',
        dryRun: '"loveleetcode": l(2), o(2), v(1) -> index 2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'word-pattern-bijection',
        title: 'Word Pattern Matching',
        difficulty: 'Easy',
        tags: ['Hashing', 'Bijection'],
        statement: 'Given a pattern string and a space-separated string s, return true if s follows the exact same bijection pattern (each letter maps to a unique word and vice versa).',
        inputFormat: 'String pattern and space-separated string s.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= pattern.length <= 300'],
        samples: [
            { input: 'pattern = "abba", s = "dog cat cat dog"', output: 'true', explanation: 'a<->dog, b<->cat.', jsArgs: ['abba', 'dog cat cat dog'] },
            { input: 'pattern = "abba", s = "dog dog dog dog"', output: 'false', explanation: 'a and b cannot both map to "dog".', jsArgs: ['abba', 'dog dog dog dog'] },
        ],
        hints: [
            'Split s into words and check words.length === pattern.length.',
            'Maintain two maps: charToWord and wordToChar.',
            'Fail immediately on any inconsistent existing mapping.',
        ],
        fnName: 'wordPattern',
        jsParams: 'pattern, s',
        jsSolution: `function wordPattern(pattern, s) {
  const words = s.trim().split(/\\s+/);
  if (words.length !== pattern.length) return false;
  const c2w = new Map(), w2c = new Map();
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i], w = words[i];
    if ((c2w.has(c) && c2w.get(c) !== w) || (w2c.has(w) && w2c.get(w) !== c)) return false;
    c2w.set(c, w);
    w2c.set(w, c);
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <sstream>
#include <vector>
#include <unordered_map>
using namespace std;

bool wordPattern(const string& pat, const string& s) {
    istringstream iss(s); vector<string> w; string t;
    while (iss >> t) w.push_back(t);
    if (w.size() != pat.size()) return false;
    unordered_map<char, string> c2w; unordered_map<string, char> w2c;
    for (size_t i = 0; i < pat.size(); i++) {
        if ((c2w.count(pat[i]) && c2w[pat[i]] != w[i]) || (w2c.count(w[i]) && w2c[w[i]] != pat[i])) return false;
        c2w[pat[i]] = w[i]; w2c[w[i]] = pat[i];
    }
    return true;
}

int main() {
    cout << (wordPattern("abba", "dog cat cat dog") ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Dual hash maps enforce a strict 1-to-1 bijection between pattern symbols and words in O(n) time.',
        dryRun: '"abba" vs "dog dog dog dog": i=1 sees b->dog, but dog already maps to a -> false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'intersection-two-arrays-unique',
        title: 'Unique Intersection of Two Arrays',
        difficulty: 'Easy',
        tags: ['Hashing', 'Hash Set'],
        statement: 'Given two integer arrays nums1 and nums2, return an ascending sorted array of their unique intersection elements.',
        inputFormat: 'Two integer arrays nums1 and nums2.',
        outputFormat: 'Sorted array of unique common integers.',
        constraints: ['1 <= nums1.length, nums2.length <= 10^4'],
        samples: [
            { input: 'nums1 = [1,2,2,1], nums2 = [2,2]', output: '[2]', explanation: '2 is the only common element.', jsArgs: [[1, 2, 2, 1], [2, 2]] },
            { input: 'nums1 = [4,9,5], nums2 = [9,4,9,8,4]', output: '[4,9]', explanation: 'Common unique elements sorted: [4, 9].', jsArgs: [[4, 9, 5], [9, 4, 9, 8, 4]] },
        ],
        hints: [
            'Convert nums1 into a Set.',
            'Iterate nums2 and collect elements found in set1 into a result Set.',
            'Return the sorted result array.',
        ],
        fnName: 'arrayIntersection',
        jsParams: 'nums1, nums2',
        jsSolution: `function arrayIntersection(nums1, nums2) {
  const s1 = new Set(nums1);
  const res = new Set();
  for (const x of nums2) if (s1.has(x)) res.add(x);
  return Array.from(res).sort((a, b) => a - b);
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_set>
#include <algorithm>
using namespace std;

vector<int> intersection(const vector<int>& a, const vector<int>& b) {
    unordered_set<int> s(a.begin(), a.end()), ans;
    for (int x : b) if (s.count(x)) ans.insert(x);
    vector<int> out(ans.begin(), ans.end());
    sort(out.begin(), out.end());
    return out;
}

int main() {
    auto r = intersection({4,9,5}, {9,4,9,8,4});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'Hash set membership filters common unique elements in O(m + n) average time.',
        dryRun: 's1={4,9,5}, scan [9,4,9,8,4] -> matches {9,4} -> sorted [4,9].',
        timeComplexity: 'O(m + n)',
        spaceComplexity: 'O(m + n)',
    },
    {
        id: 'contiguous-binary-subarray',
        title: 'Contiguous Array (Equal 0s and 1s)',
        difficulty: 'Medium',
        tags: ['Hashing', 'Prefix Sum'],
        statement: 'Given a binary array nums, return the maximum length of a contiguous subarray containing an equal number of 0s and 1s.',
        inputFormat: 'Binary array nums.',
        outputFormat: 'Maximum balanced subarray length.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [0,1,0]', output: '2', explanation: '[0,1] or [1,0] has equal 0s and 1s.', jsArgs: [[0, 1, 0]] },
            { input: 'nums = [0,1,0,0,1,1,0]', output: '6', explanation: 'Subarray [0,1,0,0,1,1] has three 0s and three 1s.', jsArgs: [[0, 1, 0, 0, 1, 1, 0]] },
        ],
        hints: [
            'Transform 0 into -1 and 1 into +1.',
            'Now equal 0s and 1s means a subarray with sum 0!',
            'Store the earliest index of each running balance in a Map seeded with {0: -1}.',
        ],
        fnName: 'findMaxLength',
        jsParams: 'nums',
        jsSolution: `function findMaxLength(nums) {
  const first = new Map([[0, -1]]);
  let bal = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    bal += nums[i] === 1 ? 1 : -1;
    if (first.has(bal)) best = Math.max(best, i - first.get(bal));
    else first.set(bal, i);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

int findMaxLength(const vector<int>& nums) {
    unordered_map<int, int> first{{0, -1}};
    int bal = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        bal += (nums[i] == 1 ? 1 : -1);
        if (first.count(bal)) best = max(best, i - first[bal]);
        else first[bal] = i;
    }
    return best;
}

int main() {
    cout << findMaxLength({0,1,0,0,1,1,0}) << "\\n";
    return 0;
}`,
        explanation: 'Mapping 0 -> -1 reduces balanced binary subarrays directly to longest zero-sum prefix matching.',
        dryRun: '[0,1,0]: bal=-1(idx 0), 0(idx 1 -> 1-(-1)=2), -1(idx 2 -> 2-0=2) -> best=2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'subarray-sums-divisible-by-k',
        title: 'Subarray Sums Divisible by K',
        difficulty: 'Medium',
        tags: ['Hashing', 'Prefix Sum', 'Modular Arithmetic'],
        statement: 'Given an integer array nums and a positive integer k, return the number of non-empty contiguous subarrays whose sum is divisible by k.',
        inputFormat: 'Integer array nums and positive integer k.',
        outputFormat: 'Count of subarrays divisible by k.',
        constraints: ['1 <= nums.length <= 3 * 10^4', '2 <= k <= 10^4'],
        samples: [
            { input: 'nums = [4,5,0,-2,-3,1], k = 5', output: '7', explanation: '7 subarrays have sums divisible by 5.', jsArgs: [[4, 5, 0, -2, -3, 1], 5] },
            { input: 'nums = [5], k = 9', output: '0', explanation: '5 is not divisible by 9.', jsArgs: [[5], 9] },
        ],
        hints: [
            'Two prefix sums with the same remainder mod k enclose a subarray divisible by k.',
            'Normalize negative remainders in JS/C++ using ((sum % k) + k) % k.',
            'Keep a remainder frequency array of size k initialized with remCount[0] = 1.',
        ],
        fnName: 'subarraysDivByK',
        jsParams: 'nums, k',
        jsSolution: `function subarraysDivByK(nums, k) {
  const rem = new Int32Array(k);
  rem[0] = 1;
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    const r = ((sum % k) + k) % k;
    count += rem[r];
    rem[r]++;
  }
  return count;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int subarraysDivByK(const vector<int>& a, int k) {
    vector<int> rem(k, 0); rem[0] = 1;
    int sum = 0, cnt = 0;
    for (int x : a) {
        sum += x;
        int r = ((sum % k) + k) % k;
        cnt += rem[r]++;
    }
    return cnt;
}

int main() {
    cout << subarraysDivByK({4,5,0,-2,-3,1}, 5) << "\\n";
    return 0;
}`,
        explanation: 'Pigeonhole congruence on prefix remainders counts all divisible subarrays in O(n) time and O(k) space.',
        dryRun: '[4,5,0,-2,-3,1], k=5: remainders [4,4,4,2,4,0] yield 0+1+2+0+3+1 = 7.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'valid-sudoku-board',
        title: 'Valid 9x9 Sudoku Checker',
        difficulty: 'Medium',
        tags: ['Hashing', 'Matrix', 'Hash Set'],
        statement: 'Determine if a partially filled 9x9 Sudoku board is valid (each filled digit 1–9 appears at most once per row, column, and 3x3 sub-box; "." denotes empty).',
        inputFormat: '9x9 array of single-character strings.',
        outputFormat: 'Boolean true or false.',
        constraints: ['board.length == 9', 'board[i].length == 9'],
        samples: [
            {
                input: 'Valid partial 9x9 Sudoku board',
                output: 'true',
                explanation: 'No duplicate digits in any row, column, or 3x3 box.',
                jsArgs: [[
                        ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
                        ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
                        ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
                        ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
                        ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
                        ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
                        ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
                        ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
                        ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
                    ]],
            },
            {
                input: 'Board with duplicate 8 in column 0',
                output: 'false',
                explanation: 'Two 8s collide in column 0 and top-left box.',
                jsArgs: [[
                        ['8', '3', '.', '.', '7', '.', '.', '.', '.'],
                        ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
                        ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
                        ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
                        ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
                        ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
                        ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
                        ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
                        ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
                    ]],
            },
        ],
        hints: [
            'Encode three keys per non-empty cell: "r-{r}-{v}", "c-{c}-{v}", and "b-{br}-{bc}-{v}".',
            'Box index is Math.floor(r / 3) and Math.floor(c / 3).',
            'If any key already exists in the Set, immediately return false.',
        ],
        fnName: 'isValidSudoku',
        jsParams: 'board',
        jsSolution: `function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === '.') continue;
      const rk = 'r' + r + v;
      const ck = 'c' + c + v;
      const bk = 'b' + Math.floor(r / 3) + Math.floor(c / 3) + v;
      if (seen.has(rk) || seen.has(ck) || seen.has(bk)) return false;
      seen.add(rk); seen.add(ck); seen.add(bk);
    }
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_set>
#include <string>
using namespace std;

bool isValidSudoku(const vector<vector<char>>& b) {
    unordered_set<string> seen;
    for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) {
        char v = b[r][c]; if (v == '.') continue;
        string rk = "r" + to_string(r) + v, ck = "c" + to_string(c) + v;
        string bk = "b" + to_string(r/3) + to_string(c/3) + v;
        if (!seen.insert(rk).second || !seen.insert(ck).second || !seen.insert(bk).second) return false;
    }
    return true;
}

int main() {
    cout << "Sudoku Validator Ready\\n";
    return 0;
}`,
        explanation: 'Checking row, column, and 3x3 sub-box uniqueness in one pass validates all 81 cells in O(1) fixed time.',
        dryRun: 'Cell (0,0)="8" adds b008; cell (2,2)="8" collides on b008 -> returns false.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-all-anagrams-in-string',
        title: 'Find All Anagram Start Indices in a String',
        difficulty: 'Medium',
        tags: ['Hashing', 'Sliding Window', 'Strings'],
        statement: 'Given two lowercase strings s and p, return an array of all start indices of p’s anagrams in s in ascending order.',
        inputFormat: 'Two lowercase strings s and p.',
        outputFormat: 'Array of 0-based starting indices.',
        constraints: ['1 <= s.length, p.length <= 3 * 10^4'],
        samples: [
            { input: 's = "cbaebabacd", p = "abc"', output: '[0,6]', explanation: '"cba" at 0 and "bac" at 6 are anagrams of "abc".', jsArgs: ['cbaebabacd', 'abc'] },
            { input: 's = "abab", p = "ab"', output: '[0,1,2]', explanation: '"ab", "ba", "ab".', jsArgs: ['abab', 'ab'] },
        ],
        hints: [
            'Use a fixed-size sliding window of length p.length.',
            'Maintain 26-element frequency arrays for p and the active window in s.',
            'Track how many of the 26 letters currently match to check equality in O(1) per slide.',
        ],
        fnName: 'findAnagrams',
        jsParams: 's, p',
        jsSolution: `function findAnagrams(s, p) {
  if (p.length > s.length) return [];
  const need = new Int32Array(26), win = new Int32Array(26);
  for (let i = 0; i < p.length; i++) {
    need[p.charCodeAt(i) - 97]++;
    win[s.charCodeAt(i) - 97]++;
  }
  let matches = 0;
  for (let i = 0; i < 26; i++) if (need[i] === win[i]) matches++;
  const res = [];
  if (matches === 26) res.push(0);
  for (let r = p.length; r < s.length; r++) {
    const add = s.charCodeAt(r) - 97;
    const rem = s.charCodeAt(r - p.length) - 97;
    if (win[add] === need[add]) matches--;
    win[add]++;
    if (win[add] === need[add]) matches++;
    if (win[rem] === need[rem]) matches--;
    win[rem]--;
    if (win[rem] === need[rem]) matches++;
    if (matches === 26) res.push(r - p.length + 1);
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <array>
using namespace std;

vector<int> findAnagrams(const string& s, const string& p) {
    if (p.size() > s.size()) return {};
    array<int, 26> need{}, win{};
    for (size_t i = 0; i < p.size(); i++) { need[p[i]-'a']++; win[s[i]-'a']++; }
    vector<int> out;
    if (need == win) out.push_back(0);
    for (size_t i = p.size(); i < s.size(); i++) {
        win[s[i]-'a']++; win[s[i-p.size()]-'a']--;
        if (need == win) out.push_back(i - p.size() + 1);
    }
    return out;
}

int main() {
    auto r = findAnagrams("cbaebabacd", "abc");
    for (int i : r) cout << i << " ";
    return 0;
}`,
        explanation: 'A fixed-length frequency window compares 26-letter histograms incrementally in O(n) total time.',
        dryRun: '"cbaebabacd", "abc": window 0..2 ("cba") matches; window 6..8 ("bac") matches -> [0,6].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const HASHING_PROBLEMS = buildTopicProblems('hashing', 'Hashing', 103, SEEDS);
