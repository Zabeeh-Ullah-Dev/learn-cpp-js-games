import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'climbing-stairs-dp',
        title: 'Climbing Stairs',
        difficulty: 'Easy',
        tags: ['DP', '1D DP'],
        statement: 'You are climbing a staircase of n steps. Each time you can climb either 1 or 2 steps. Return the number of distinct ways to reach the top.',
        inputFormat: 'Positive integer n.',
        outputFormat: 'Total distinct ways.',
        constraints: ['1 <= n <= 45'],
        samples: [
            { input: 'n = 3', output: '3', explanation: '1+1+1, 1+2, 2+1.', jsArgs: [3] },
            { input: 'n = 5', output: '8', explanation: '8 distinct step sequences.', jsArgs: [5] },
        ],
        hints: [
            'To land on step i, you either stepped from i - 1 or jumped from i - 2.',
            'Recurrence: dp[i] = dp[i - 1] + dp[i - 2].',
            'Optimize to O(1) space using two rolling variables.',
        ],
        fnName: 'climbStairs',
        jsParams: 'n',
        jsSolution: `function climbStairs(n) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) { const c = a + b; a = b; b = c; }
  return b;
}`,
        cppSolution: `#include <iostream>
using namespace std;

int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) { int c = a + b; a = b; b = c; }
    return b;
}

int main() {
    cout << climbStairs(5) << "\\n";
    return 0;
}`,
        explanation: 'Linear Fibonacci recurrence dp[i] = dp[i-1] + dp[i-2] solves stair combinations in O(n) time and O(1) space.',
        dryRun: 'n=5: 1, 2, 3, 5, 8 -> returns 8.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'house-robber-dp',
        title: 'House Robber (Max Non-Adjacent Sum)',
        difficulty: 'Medium',
        tags: ['DP', '1D DP'],
        statement: 'Given an array nums representing money in each house along a street, return the maximum amount you can rob without robbing any two adjacent houses.',
        inputFormat: 'Non-negative integer array nums.',
        outputFormat: 'Maximum loot integer.',
        constraints: ['1 <= nums.length <= 10^4'],
        samples: [
            { input: 'nums = [2,7,9,3,1]', output: '12', explanation: 'Rob indices 0 (2), 2 (9), 4 (1) -> 12.', jsArgs: [[2, 7, 9, 3, 1]] },
            { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob 1 + 3 = 4.', jsArgs: [[1, 2, 3, 1]] },
        ],
        hints: [
            'At house i, either skip it (keep prev1) or rob it (prev2 + nums[i]).',
            'dp[i] = Math.max(prev1, prev2 + nums[i]).',
            'Roll prev2 and prev1 forward in O(1) space.',
        ],
        fnName: 'robHouses',
        jsParams: 'nums',
        jsSolution: `function robHouses(nums) {
  let prev2 = 0, prev1 = 0;
  for (const x of nums) {
    const cur = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int rob(const vector<int>& a) {
    int p2 = 0, p1 = 0;
    for (int x : a) { int c = max(p1, p2 + x); p2 = p1; p1 = c; }
    return p1;
}

int main() {
    cout << rob({2,7,9,3,1}) << "\\n";
    return 0;
}`,
        explanation: 'Binary rob/skip transitions depending only on the previous two states compute the optimal non-adjacent subset in O(n).',
        dryRun: '[2,7,9,3,1]: 2 -> 7 -> 11 -> 11 -> 12.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'coin-change-min-coins',
        title: 'Coin Change (Minimum Coins)',
        difficulty: 'Medium',
        tags: ['DP', 'Unbounded Knapsack'],
        statement: 'Given coin denominations coins and target amount, return the fewest number of coins needed to make up amount, or -1 if impossible.',
        inputFormat: 'Positive integer array coins and integer amount.',
        outputFormat: 'Minimum coin count or -1.',
        constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
        samples: [
            { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '5 + 5 + 1 = 11 uses 3 coins.', jsArgs: [[1, 2, 5], 11] },
            { input: 'coins = [2], amount = 3', output: '-1', explanation: 'Cannot form 3 with only 2s.', jsArgs: [[2], 3] },
        ],
        hints: [
            'Define dp[a] = fewest coins to make amount a, initialized to Infinity with dp[0] = 0.',
            'For each amount a from 1..amount and each coin c <= a, update dp[a] = Math.min(dp[a], dp[a - c] + 1).',
            'Return dp[amount] === Infinity ? -1 : dp[amount].',
        ],
        fnName: 'coinChange',
        jsParams: 'coins, amount',
        jsSolution: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1); dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins) if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}

int main() {
    cout << coinChange({1,2,5}, 11) << "\\n";
    return 0;
}`,
        explanation: 'Bottom-up tabulation builds optimal coin counts for every intermediate sum up to amount in O(amount * |coins|).',
        dryRun: '[1,2,5], 11: dp[5]=1, dp[10]=2, dp[11]=dp[10]+1=3.',
        timeComplexity: 'O(amount * n)',
        spaceComplexity: 'O(amount)',
    },
    {
        id: 'longest-increasing-subsequence',
        title: 'Longest Increasing Subsequence (LIS)',
        difficulty: 'Medium',
        tags: ['DP', 'Binary Search', 'Patience Sorting'],
        statement: 'Given an integer array nums, return the length of the longest strictly increasing subsequence in O(n log n) time.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Length of LIS.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [10,9,2,5,3,7,101,18]', output: '4', explanation: 'LIS [2,3,7,101] has length 4.', jsArgs: [[10, 9, 2, 5, 3, 7, 101, 18]] },
            { input: 'nums = [0,1,0,3,2,3]', output: '4', explanation: '[0,1,2,3] has length 4.', jsArgs: [[0, 1, 0, 3, 2, 3]] },
        ],
        hints: [
            'Maintain an array tails where tails[k] is the smallest ending element of any increasing subsequence of length k + 1.',
            'Because tails is always strictly sorted, binary search (lower_bound) for the first index >= x.',
            'Replace tails[idx] = x (or push x if larger than all tails); final tails.length is the LIS length.',
        ],
        fnName: 'lengthOfLIS',
        jsParams: 'nums',
        jsSolution: `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let l = 0, r = tails.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (tails[m] < x) l = m + 1;
      else r = m;
    }
    tails[l] = x;
  }
  return tails.length;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int lengthOfLIS(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}

int main() {
    cout << lengthOfLIS({10,9,2,5,3,7,101,18}) << "\\n";
    return 0;
}`,
        explanation: 'Patience sorting keeps minimal subsequence tails sorted, improving LIS from O(n^2) to O(n log n).',
        dryRun: '[10,9,2,5,3,7,101,18]: tails evolves [10]->[9]->[2]->[2,5]->[2,3]->[2,3,7]->[2,3,7,101]->[2,3,7,18] (len 4).',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'longest-common-subsequence',
        title: 'Longest Common Subsequence (LCS)',
        difficulty: 'Medium',
        tags: ['DP', '2D DP', 'Strings'],
        statement: 'Given two strings text1 and text2, return the length of their longest common subsequence (characters appearing in the same relative order, not necessarily contiguous).',
        inputFormat: 'Two strings text1 and text2.',
        outputFormat: 'Length of LCS.',
        constraints: ['1 <= text1.length, text2.length <= 1000'],
        samples: [
            { input: 'text1 = "abcde", text2 = "ace"', output: '3', explanation: '"ace" is the LCS of length 3.', jsArgs: ['abcde', 'ace'] },
            { input: 'text1 = "abc", text2 = "def"', output: '0', explanation: 'No shared characters.', jsArgs: ['abc', 'def'] },
        ],
        hints: [
            'Let dp[i][j] be the LCS length of text1[0..i-1] and text2[0..j-1].',
            'If text1[i-1] === text2[j-1], dp[i][j] = 1 + dp[i-1][j-1].',
            'Otherwise dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]).',
        ],
        fnName: 'longestCommonSubsequence',
        jsParams: 'text1, text2',
        jsSolution: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  let prev = new Int32Array(n + 1);
  for (let i = 1; i <= m; i++) {
    const cur = new Int32Array(n + 1);
    for (let j = 1; j <= n; j++) {
      cur[j] = text1[i - 1] === text2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

int lcs(const string& a, const string& b) {
    int n = b.size(); vector<int> prev(n + 1, 0), cur(n + 1, 0);
    for (char ca : a) {
        for (int j = 1; j <= n; j++)
            cur[j] = (ca == b[j - 1]) ? prev[j - 1] + 1 : max(prev[j], cur[j - 1]);
        prev.swap(cur);
    }
    return prev[n];
}

int main() {
    cout << lcs("abcde", "ace") << "\\n";
    return 0;
}`,
        explanation: 'Row-compressed 2D DP computes the longest common subsequence in O(m * n) time and O(n) space.',
        dryRun: '"abcde" vs "ace": matches a(1), c(2), e(3) -> 3.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'zero-one-knapsack',
        title: '0/1 Knapsack Maximum Value',
        difficulty: 'Medium',
        tags: ['DP', 'Knapsack'],
        statement: 'Given n items with weights[] and values[] and capacity W, each item may be chosen at most once. Return the maximum total value that fits within weight W.',
        inputFormat: 'Integer arrays weights, values and capacity W.',
        outputFormat: 'Maximum achievable value.',
        constraints: ['1 <= n <= 500', '0 <= W <= 10^4'],
        samples: [
            { input: 'weights = [1,3,4,5], values = [1,4,5,7], W = 7', output: '9', explanation: 'Pick weights 3 (val 4) + 4 (val 5) = 9.', jsArgs: [[1, 3, 4, 5], [1, 4, 5, 7], 7] },
            { input: 'weights = [2,3,4], values = [3,4,5], W = 5', output: '7', explanation: 'Pick weights 2 and 3 -> value 7.', jsArgs: [[2, 3, 4], [3, 4, 5], 5] },
        ],
        hints: [
            'Use a 1D DP array dp[w] representing best value for capacity w.',
            'Crucial: iterate capacity w DOWNWARDS from W down to weights[i] so each item is used at most once!',
            'Transition: dp[w] = Math.max(dp[w], dp[w - wt] + val).',
        ],
        fnName: 'knapsack01',
        jsParams: 'weights, values, W',
        jsSolution: `function knapsack01(weights, values, W) {
  const dp = new Int32Array(W + 1);
  for (let i = 0; i < weights.length; i++) {
    const wt = weights[i], val = values[i];
    for (let w = W; w >= wt; w--) {
      dp[w] = Math.max(dp[w], dp[w - wt] + val);
    }
  }
  return dp[W];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int knapsack01(const vector<int>& wt, const vector<int>& val, int W) {
    vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < wt.size(); i++)
        for (int w = W; w >= wt[i]; w--) dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[W];
}

int main() {
    cout << knapsack01({1,3,4,5}, {1,4,5,7}, 7) << "\\n";
    return 0;
}`,
        explanation: 'Reverse-capacity iteration prevents reusing the same item twice while reducing memory from O(n * W) to O(W).',
        dryRun: 'W=7: after wt=3(4) & wt=4(5), dp[7] = dp[3] + 5 = 9.',
        timeComplexity: 'O(n * W)',
        spaceComplexity: 'O(W)',
    },
    {
        id: 'edit-distance-levenshtein',
        title: 'Edit Distance (Levenshtein)',
        difficulty: 'Hard',
        tags: ['DP', '2D DP', 'Strings'],
        statement: 'Given two strings word1 and word2, return the minimum number of single-character insertions, deletions, or replacements required to convert word1 into word2.',
        inputFormat: 'Two strings word1 and word2.',
        outputFormat: 'Minimum edit operations.',
        constraints: ['0 <= word1.length, word2.length <= 500'],
        samples: [
            { input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: 'horse -> rorse -> rose -> ros.', jsArgs: ['horse', 'ros'] },
            { input: 'word1 = "intention", word2 = "execution"', output: '5', explanation: '5 minimal edits transform intention to execution.', jsArgs: ['intention', 'execution'] },
        ],
        hints: [
            'dp[i][j] = edit distance between word1[0..i-1] and word2[0..j-1].',
            'Base cases: dp[i][0] = i (deletes), dp[0][j] = j (inserts).',
            'If characters match, dp[i][j] = dp[i-1][j-1]; else 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]).',
        ],
        fnName: 'minEditDistance',
        jsParams: 'word1, word2',
        jsSolution: `function minEditDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = new Array(n + 1);
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      cur[j] =
        word1[i - 1] === word2[j - 1]
          ? prev[j - 1]
          : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

int minDistance(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<int> prev(n + 1), cur(n + 1);
    for (int j = 0; j <= n; j++) prev[j] = j;
    for (int i = 1; i <= m; i++) {
        cur[0] = i;
        for (int j = 1; j <= n; j++)
            cur[j] = (a[i-1] == b[j-1]) ? prev[j-1] : 1 + min({prev[j], cur[j-1], prev[j-1]});
        prev.swap(cur);
    }
    return prev[n];
}

int main() {
    cout << minDistance("horse", "ros") << "\\n";
    return 0;
}`,
        explanation: 'Each DP cell balances insert, delete, and substitute costs in O(m * n) time and O(n) space.',
        dryRun: '"horse" -> "ros": replace h->r (1), delete r (2), delete e (3) -> 3.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'partition-equal-subset-sum',
        title: 'Partition Equal Subset Sum',
        difficulty: 'Medium',
        tags: ['DP', 'Subset Sum', 'Knapsack'],
        statement: 'Given a positive integer array nums, return true if it can be partitioned into two subsets with equal sum.',
        inputFormat: 'Positive integer array nums.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= nums.length <= 200'],
        samples: [
            { input: 'nums = [1,5,11,5]', output: 'true', explanation: '[1,5,5] and [11] both sum to 11.', jsArgs: [[1, 5, 11, 5]] },
            { input: 'nums = [1,2,3,5]', output: 'false', explanation: 'Odd sum 11 cannot split evenly.', jsArgs: [[1, 2, 3, 5]] },
        ],
        hints: [
            'If total sum is odd, return false immediately.',
            'Target becomes sum / 2 — standard 0/1 Subset Sum reachability.',
            'Use boolean dp[0..target] updating backwards for each num.',
        ],
        fnName: 'canPartition',
        jsParams: 'nums',
        jsSolution: `function canPartition(nums) {
  const sum = nums.reduce((a, b) => a + b, 0);
  if (sum % 2 !== 0) return false;
  const target = sum / 2;
  const dp = new Uint8Array(target + 1);
  dp[0] = 1;
  for (const x of nums) {
    for (let s = target; s >= x; s--) if (dp[s - x]) dp[s] = 1;
  }
  return dp[target] === 1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

bool canPartition(const vector<int>& a) {
    int sum = accumulate(a.begin(), a.end(), 0);
    if (sum % 2) return false;
    int t = sum / 2; vector<char> dp(t + 1, 0); dp[0] = 1;
    for (int x : a) for (int s = t; s >= x; s--) if (dp[s - x]) dp[s] = 1;
    return dp[t];
}

int main() {
    cout << (canPartition({1,5,11,5}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Reducing equal-partition to subset sum of total/2 solves it with backward 1D boolean DP.',
        dryRun: '[1,5,11,5]: sum=22, target=11 -> dp[11]=1 -> true.',
        timeComplexity: 'O(n * sum)',
        spaceComplexity: 'O(sum)',
    },
    {
        id: 'word-break-dictionary',
        title: 'Word Break (Dictionary Segmentation)',
        difficulty: 'Medium',
        tags: ['DP', 'Strings', 'Hashing'],
        statement: 'Given a string s and an array of dictionary words wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.',
        inputFormat: 'String s and string array wordDict.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= s.length <= 300', '1 <= wordDict.length <= 1000'],
        samples: [
            { input: 's = "leetcode", wordDict = ["leet","code"]', output: 'true', explanation: '"leet" + "code".', jsArgs: ['leetcode', ['leet', 'code']] },
            { input: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]', output: 'false', explanation: 'No complete cover exists.', jsArgs: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']] },
        ],
        hints: [
            'Let dp[i] = true if prefix s[0..i-1] can be segmented.',
            'Seed dp[0] = true and put wordDict in a Set.',
            'For each i from 1..n, check if any split j < i has dp[j] === true and set.has(s.slice(j, i)).',
        ],
        fnName: 'wordBreak',
        jsParams: 's, wordDict',
        jsSolution: `function wordBreak(s, wordDict) {
  const dict = new Set(wordDict);
  const dp = new Uint8Array(s.length + 1);
  dp[0] = 1;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && dict.has(s.slice(j, i))) { dp[i] = 1; break; }
    }
  }
  return dp[s.length] === 1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <unordered_set>
using namespace std;

bool wordBreak(const string& s, const vector<string>& words) {
    unordered_set<string> dict(words.begin(), words.end());
    int n = s.size(); vector<char> dp(n + 1, 0); dp[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = 0; j < i; j++)
            if (dp[j] && dict.count(s.substr(j, i - j))) { dp[i] = 1; break; }
    return dp[n];
}

int main() {
    cout << (wordBreak("leetcode", {"leet","code"}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Prefix-segmentation DP caches reachable cut indices so repeated suffixes are never re-explored exponentially.',
        dryRun: '"leetcode": dp[0]=1 -> dp[4]=1 ("leet") -> dp[8]=1 ("code") -> true.',
        timeComplexity: 'O(n^2 * L)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'unique-paths-grid',
        title: 'Unique Paths in m x n Grid',
        difficulty: 'Medium',
        tags: ['DP', 'Grid DP', 'Combinatorics'],
        statement: 'A robot starts at top-left (0,0) of an m x n grid and may only move right or down. Return the total number of unique paths to bottom-right (m-1, n-1).',
        inputFormat: 'Two positive integers m and n.',
        outputFormat: 'Total unique paths.',
        constraints: ['1 <= m, n <= 20'],
        samples: [
            { input: 'm = 3, n = 7', output: '28', explanation: 'C(8, 2) = 28 unique paths.', jsArgs: [3, 7] },
            { input: 'm = 3, n = 2', output: '3', explanation: 'R-D-D, D-R-D, D-D-R.', jsArgs: [3, 2] },
        ],
        hints: [
            'Every cell (r, c) can be entered only from (r - 1, c) or (r, c - 1).',
            'Keep a single 1D row dp initialized to all 1s.',
            'For each row 1..m-1, update dp[c] += dp[c - 1].',
        ],
        fnName: 'uniquePaths',
        jsParams: 'm, n',
        jsSolution: `function uniquePaths(m, n) {
  const dp = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) dp[c] += dp[c - 1];
  }
  return dp[n - 1];
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

long long uniquePaths(int m, int n) {
    vector<long long> dp(n, 1);
    for (int r = 1; r < m; r++) for (int c = 1; c < n; c++) dp[c] += dp[c - 1];
    return dp[n - 1];
}

int main() {
    cout << uniquePaths(3, 7) << "\\n";
    return 0;
}`,
        explanation: 'Row-compressed grid DP accumulates Pascal-triangle transitions in O(m * n) time and O(n) space.',
        dryRun: 'm=3, n=3: row0=[1,1,1] -> row1=[1,2,3] -> row2=[1,3,6] -> 6.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'minimum-path-sum-grid',
        title: 'Minimum Path Sum in Grid',
        difficulty: 'Medium',
        tags: ['DP', 'Grid DP'],
        statement: 'Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right (moving only down or right) that minimizes the sum of all numbers along its path.',
        inputFormat: 'm x n non-negative integer grid.',
        outputFormat: 'Minimum path sum integer.',
        constraints: ['1 <= m, n <= 200'],
        samples: [
            { input: 'grid = [[1,3,1],[1,5,1],[4,2,1]]', output: '7', explanation: '1 -> 3 -> 1 -> 1 -> 1 = 7.', jsArgs: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]] },
            { input: 'grid = [[1,2,3],[4,5,6]]', output: '12', explanation: '1 -> 2 -> 3 -> 6 = 12.', jsArgs: [[[1, 2, 3], [4, 5, 6]]] },
        ],
        hints: [
            'dp[r][c] = grid[r][c] + Math.min(dp[r - 1][c], dp[r][c - 1]).',
            'First row can only come from the left; first column only from above.',
            'Compress to a 1D row of length n.',
        ],
        fnName: 'minPathSum',
        jsParams: 'grid',
        jsSolution: `function minPathSum(grid) {
  const m = grid.length, n = grid[0].length;
  const dp = new Array(n).fill(Infinity);
  dp[0] = 0;
  for (let r = 0; r < m; r++) {
    dp[0] += grid[r][0];
    for (let c = 1; c < n; c++) {
      dp[c] = grid[r][c] + Math.min(dp[c], dp[c - 1]);
    }
  }
  return dp[n - 1];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int minPathSum(const vector<vector<int>>& g) {
    int m = g.size(), n = g[0].size();
    vector<int> dp(n, 1e9); dp[0] = 0;
    for (int r = 0; r < m; r++) {
        dp[0] += g[r][0];
        for (int c = 1; c < n; c++) dp[c] = g[r][c] + min(dp[c], dp[c - 1]);
    }
    return dp[n - 1];
}

int main() {
    cout << minPathSum({{1,3,1},{1,5,1},{4,2,1}}) << "\\n";
    return 0;
}`,
        explanation: 'Updating a single rolling row chooses the cheaper of top vs left entry for every cell in O(m * n) time.',
        dryRun: '[[1,3,1],[1,5,1],[4,2,1]]: row0=[1,4,5], row1=[2,7,6], row2=[6,8,7] -> 7.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'decode-ways-dp',
        title: 'Decode Ways (1..26 Digit Mapping)',
        difficulty: 'Medium',
        tags: ['DP', 'Strings'],
        statement: 'Letters A–Z are encoded as "1"–"26". Given a digit string s, return the total number of ways to decode it.',
        inputFormat: 'Digit string s.',
        outputFormat: 'Total valid decodings.',
        constraints: ['1 <= s.length <= 100'],
        samples: [
            { input: 's = "226"', output: '3', explanation: '"2 2 6" (BBF), "22 6" (VF), "2 26" (BZ).', jsArgs: ['226'] },
            { input: 's = "06"', output: '0', explanation: 'Leading zero cannot be decoded.', jsArgs: ['06'] },
        ],
        hints: [
            'A single digit s[i] is valid if s[i] !== "0".',
            'A two-digit pair s[i-1..i] is valid if its integer value lies in [10, 26].',
            'Accumulate dp[i] from dp[i-1] (single) and dp[i-2] (pair).',
        ],
        fnName: 'numDecodings',
        jsParams: 's',
        jsSolution: `function numDecodings(s) {
  if (!s.length || s[0] === '0') return 0;
  let prev2 = 1, prev1 = 1;
  for (let i = 1; i < s.length; i++) {
    let cur = 0;
    if (s[i] !== '0') cur += prev1;
    const two = Number(s.slice(i - 1, i + 1));
    if (two >= 10 && two <= 26) cur += prev2;
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
        cppSolution: `#include <iostream>
#include <string>
using namespace std;

int numDecodings(const string& s) {
    if (s.empty() || s[0] == '0') return 0;
    int p2 = 1, p1 = 1;
    for (size_t i = 1; i < s.size(); i++) {
        int cur = (s[i] != '0') ? p1 : 0;
        int two = (s[i - 1] - '0') * 10 + (s[i] - '0');
        if (two >= 10 && two <= 26) cur += p2;
        p2 = p1; p1 = cur;
    }
    return p1;
}

int main() {
    cout << numDecodings("226") << "\\n";
    return 0;
}`,
        explanation: 'Constant-space rolling DP checks 1-digit and 2-digit legality cleanly while safely rejecting invalid "0" prefixes.',
        dryRun: '"226": p2=1,p1=1 -> i=1("22": +1+1=2) -> i=2("26": +2+1=3) -> 3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'coin-change-ii-combinations',
        title: 'Coin Change II (Number of Combinations)',
        difficulty: 'Medium',
        tags: ['DP', 'Unbounded Knapsack'],
        statement: 'Given coin denominations coins and integer amount, return the number of distinct combinations that make up amount (order does not matter; infinite supply of each coin).',
        inputFormat: 'Integer amount and array coins.',
        outputFormat: 'Total number of combinations.',
        constraints: ['0 <= amount <= 5000', '1 <= coins.length <= 300'],
        samples: [
            { input: 'amount = 5, coins = [1,2,5]', output: '4', explanation: '5, 2+2+1, 2+1+1+1, 1+1+1+1+1.', jsArgs: [5, [1, 2, 5]] },
            { input: 'amount = 3, coins = [2]', output: '0', explanation: 'No combination sums to 3.', jsArgs: [3, [2]] },
        ],
        hints: [
            'Loop over coins on the OUTER loop and amounts from coin..amount on the INNER loop.',
            'Putting coins outside prevents counting permutations like 1+2 and 2+1 separately.',
            'Transition: dp[a] += dp[a - coin].',
        ],
        fnName: 'changeCombinations',
        jsParams: 'amount, coins',
        jsSolution: `function changeCombinations(amount, coins) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const c of coins) {
    for (let a = c; a <= amount; a++) dp[a] += dp[a - c];
  }
  return dp[amount];
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int change(int amount, const vector<int>& coins) {
    vector<unsigned long long> dp(amount + 1, 0); dp[0] = 1;
    for (int c : coins) for (int a = c; a <= amount; a++) dp[a] += dp[a - c];
    return (int)dp[amount];
}

int main() {
    cout << change(5, {1,2,5}) << "\\n";
    return 0;
}`,
        explanation: 'Iterating denominations in the outer loop enforces canonical non-decreasing coin order, counting unique combinations rather than permutations.',
        dryRun: 'amount=5, coins=[1,2,5]: after 1s [1,1,1,1,1,1]; after 2s [1,1,2,2,3,3]; after 5 [...,4] -> 4.',
        timeComplexity: 'O(amount * n)',
        spaceComplexity: 'O(amount)',
    },
    {
        id: 'longest-palindromic-subsequence',
        title: 'Longest Palindromic Subsequence (LPS)',
        difficulty: 'Medium',
        tags: ['DP', 'Interval DP', 'Strings'],
        statement: 'Given a string s, find the length of the longest palindromic subsequence in s.',
        inputFormat: 'A non-empty string s.',
        outputFormat: 'Length of the longest palindromic subsequence.',
        constraints: ['1 <= s.length <= 1000'],
        samples: [
            { input: 's = "bbbab"', output: '4', explanation: '"bbbb" is the longest palindromic subsequence.', jsArgs: ['bbbab'] },
            { input: 's = "cbbd"', output: '2', explanation: '"bb" has length 2.', jsArgs: ['cbbd'] },
        ],
        hints: [
            'Key insight: LPS(s) equals LCS(s, reverse(s))!',
            'Or use interval DP: dp[i][j] = s[i] === s[j] ? 2 + dp[i+1][j-1] : Math.max(dp[i+1][j], dp[i][j-1]).',
            'Iterate i from n - 1 down to 0 and j from i + 1 up to n - 1.',
        ],
        fnName: 'longestPalindromeSubseq',
        jsParams: 's',
        jsSolution: `function longestPalindromeSubseq(s) {
  const n = s.length;
  const dp = Array.from({ length: n }, () => new Int32Array(n));
  for (let i = n - 1; i >= 0; i--) {
    dp[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      dp[i][j] = s[i] === s[j] ? 2 + dp[i + 1][j - 1] : Math.max(dp[i + 1][j], dp[i][j - 1]);
    }
  }
  return dp[0][n - 1];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

int lps(const string& s) {
    int n = s.size(); vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            dp[i][j] = (s[i] == s[j]) ? 2 + dp[i+1][j-1] : max(dp[i+1][j], dp[i][j-1]);
    }
    return dp[0][n - 1];
}

int main() {
    cout << lps("bbbab") << "\\n";
    return 0;
}`,
        explanation: 'Interval DP expands from length-1 single characters outward to span [0..n-1] in O(n^2) time.',
        dryRun: '"bbbab": s[0]==s[4]==b -> 2 + dp[1][3]("bba"=2) = 4.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(n^2)',
    },
    {
        id: 'house-robber-circular',
        title: 'House Robber II (Circular Neighborhood)',
        difficulty: 'Medium',
        tags: ['DP', '1D DP'],
        statement: 'Houses are arranged in a circle so the first and last houses are adjacent. Return the maximum loot achievable without robbing two adjacent houses.',
        inputFormat: 'Non-negative integer array nums.',
        outputFormat: 'Maximum loot integer.',
        constraints: ['1 <= nums.length <= 1000'],
        samples: [
            { input: 'nums = [2,3,2]', output: '3', explanation: 'Cannot rob both house 0 and house 2; rob house 1 (3).', jsArgs: [[2, 3, 2]] },
            { input: 'nums = [1,2,3,1]', output: '4', explanation: 'Rob house 0 (1) and house 2 (3) -> 4.', jsArgs: [[1, 2, 3, 1]] },
        ],
        hints: [
            'Handle n === 1 as a base case returning nums[0].',
            'Since house 0 and house n - 1 cannot both be robbed, split into two linear House Robber problems:',
            'Return Math.max(robLinear(0..n-2), robLinear(1..n-1)).',
        ],
        fnName: 'robCircular',
        jsParams: 'nums',
        jsSolution: `function robCircular(nums) {
  if (nums.length === 1) return nums[0];
  const lin = (l, r) => {
    let p2 = 0, p1 = 0;
    for (let i = l; i <= r; i++) {
      const cur = Math.max(p1, p2 + nums[i]);
      p2 = p1; p1 = cur;
    }
    return p1;
  };
  return Math.max(lin(0, nums.length - 2), lin(1, nums.length - 1));
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int robLin(const vector<int>& a, int l, int r) {
    int p2 = 0, p1 = 0;
    for (int i = l; i <= r; i++) { int c = max(p1, p2 + a[i]); p2 = p1; p1 = c; }
    return p1;
}

int robCircular(const vector<int>& a) {
    if (a.size() == 1) return a[0];
    return max(robLin(a, 0, a.size() - 2), robLin(a, 1, a.size() - 1));
}

int main() {
    cout << robCircular({2,3,2}) << "\\n";
    return 0;
}`,
        explanation: 'Breaking the circular constraint by excluding either endpoint reduces the problem to two O(n) linear passes.',
        dryRun: '[2,3,2]: lin(0..1)=3, lin(1..2)=3 -> max=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'target-sum-ways-dp',
        title: 'Target Sum (+/- Expressions)',
        difficulty: 'Medium',
        tags: ['DP', 'Subset Sum'],
        statement: 'Given non-negative integers nums and integer target, assign a "+" or "-" sign before each integer. Return the number of distinct expressions evaluating to target.',
        inputFormat: 'Integer array nums and integer target.',
        outputFormat: 'Number of valid sign assignments.',
        constraints: ['1 <= nums.length <= 25', '0 <= sum(nums) <= 1000'],
        samples: [
            { input: 'nums = [1,1,1,1,1], target = 3', output: '5', explanation: 'Choose any 1 of the 5 positions to be negative.', jsArgs: [[1, 1, 1, 1, 1], 3] },
            { input: 'nums = [1], target = 1', output: '1', explanation: '+1 = 1.', jsArgs: [[1], 1] },
        ],
        hints: [
            'Split nums into positive subset P and negative subset N: P - N = target and P + N = total.',
            'Adding both equations gives 2P = target + total -> P = (target + total) / 2.',
            'Count subsets summing to P using 1D 0/1 Knapsack counting DP.',
        ],
        fnName: 'findTargetSumWays',
        jsParams: 'nums, target',
        jsSolution: `function findTargetSumWays(nums, target) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (Math.abs(target) > total || (total + target) % 2 !== 0) return 0;
  const P = (total + target) / 2;
  const dp = new Array(P + 1).fill(0);
  dp[0] = 1;
  for (const x of nums) {
    for (let s = P; s >= x; s--) dp[s] += dp[s - x];
  }
  return dp[P];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
using namespace std;

int findTargetSumWays(const vector<int>& a, int target) {
    int total = accumulate(a.begin(), a.end(), 0);
    if (abs(target) > total || (total + target) % 2 != 0) return 0;
    int P = (total + target) / 2;
    vector<int> dp(P + 1, 0); dp[0] = 1;
    for (int x : a) for (int s = P; s >= x; s--) dp[s] += dp[s - x];
    return dp[P];
}

int main() {
    cout << findTargetSumWays({1,1,1,1,1}, 3) << "\\n";
    return 0;
}`,
        explanation: 'Algebraic reduction transforms +/- assignment directly into non-negative subset-sum counting.',
        dryRun: '[1,1,1,1,1], target=3: total=5, P=4 -> C(5,4) = 5 ways.',
        timeComplexity: 'O(n * P)',
        spaceComplexity: 'O(P)',
    },
    {
        id: 'burst-balloons-interval-dp',
        title: 'Burst Balloons (Interval DP)',
        difficulty: 'Hard',
        tags: ['DP', 'Interval DP'],
        statement: 'Given balloons with numbers nums[i], bursting balloon i earns nums[i-1] * nums[i] * nums[i+1] coins (boundaries count as 1). Return the maximum coins obtainable by bursting all balloons wisely.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Maximum coins.',
        constraints: ['1 <= nums.length <= 200'],
        samples: [
            { input: 'nums = [3,1,5,8]', output: '167', explanation: 'Burst 1(15), 5(120), 3(24), 8(8) -> 167.', jsArgs: [[3, 1, 5, 8]] },
            { input: 'nums = [1,5]', output: '10', explanation: 'Burst 1(5), then 5(5) -> 10.', jsArgs: [[1, 5]] },
        ],
        hints: [
            'Pad array with 1 on both ends: arr = [1, ...nums, 1].',
            'Think in REVERSE: choose which balloon k is burst LAST inside open interval (l, r).',
            'When k is burst last, its neighbors are guaranteed to be arr[l] and arr[r], cleanly decoupling subintervals (l, k) and (k, r)!',
        ],
        fnName: 'maxCoinsBalloons',
        jsParams: 'nums',
        jsSolution: `function maxCoinsBalloons(nums) {
  const a = [1, ...nums, 1];
  const n = a.length;
  const dp = Array.from({ length: n }, () => new Int32Array(n));
  for (let len = 2; len < n; len++) {
    for (let l = 0; l + len < n; l++) {
      const r = l + len;
      let best = 0;
      for (let k = l + 1; k < r; k++) {
        best = Math.max(best, dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);
      }
      dp[l][r] = best;
    }
  }
  return dp[0][n - 1];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxCoins(const vector<int>& nums) {
    vector<int> a = {1}; a.insert(a.end(), nums.begin(), nums.end()); a.push_back(1);
    int n = a.size(); vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int len = 2; len < n; len++)
        for (int l = 0; l + len < n; l++) {
            int r = l + len;
            for (int k = l + 1; k < r; k++)
                dp[l][r] = max(dp[l][r], dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);
        }
    return dp[0][n - 1];
}

int main() {
    cout << maxCoins({3,1,5,8}) << "\\n";
    return 0;
}`,
        explanation: 'Deciding the LAST balloon burst in each open range (l, r) eliminates adjacency coupling between left and right subproblems.',
        dryRun: '[1,3,1,5,8,1]: dp[0][5] chooses k=4(8) last -> dp[0][4](159) + 0 + 1*8*1 = 167.',
        timeComplexity: 'O(n^3)',
        spaceComplexity: 'O(n^2)',
    },
    {
        id: 'matrix-chain-multiplication',
        title: 'Matrix Chain Multiplication (Min Scalar Ops)',
        difficulty: 'Hard',
        tags: ['DP', 'Interval DP'],
        statement: 'Given matrix dimensions dims of length n + 1 where matrix i has shape dims[i] x dims[i + 1], return the minimum number of scalar multiplications needed to multiply the chain.',
        inputFormat: 'Integer array dims of length >= 2.',
        outputFormat: 'Minimum scalar multiplication count.',
        constraints: ['2 <= dims.length <= 150'],
        samples: [
            { input: 'dims = [40,20,30,10,30]', output: '26000', explanation: 'Optimal parenthesization (A(BC))D costs 26000.', jsArgs: [[40, 20, 30, 10, 30]] },
            { input: 'dims = [10,20,30]', output: '6000', explanation: 'Single product 10 * 20 * 30 = 6000.', jsArgs: [[10, 20, 30]] },
        ],
        hints: [
            'Let dp[i][j] be minimum cost to multiply matrices i..j (0 <= i <= j < m).',
            'Try every split k in [i, j - 1]: cost = dp[i][k] + dp[k+1][j] + dims[i]*dims[k+1]*dims[j+1].',
            'Fill by increasing chain length len = 2..m.',
        ],
        fnName: 'matrixChainOrder',
        jsParams: 'dims',
        jsSolution: `function matrixChainOrder(dims) {
  const m = dims.length - 1;
  const dp = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let len = 2; len <= m; len++) {
    for (let i = 0; i + len - 1 < m; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < dp[i][j]) dp[i][j] = cost;
      }
    }
  }
  return dp[0][m - 1];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <climits>
#include <algorithm>
using namespace std;

int mcm(const vector<int>& d) {
    int m = d.size() - 1; vector<vector<int>> dp(m, vector<int>(m, 0));
    for (int len = 2; len <= m; len++)
        for (int i = 0; i + len - 1 < m; i++) {
            int j = i + len - 1; dp[i][j] = INT_MAX;
            for (int k = i; k < j; k++)
                dp[i][j] = min(dp[i][j], dp[i][k] + dp[k+1][j] + d[i]*d[k+1]*d[j+1]);
        }
    return dp[0][m - 1];
}

int main() {
    cout << mcm({40,20,30,10,30}) << "\\n";
    return 0;
}`,
        explanation: 'Interval DP evaluates all parenthesization splits bottom-up by subchain length in O(n^3) time.',
        dryRun: '[40,20,30,10,30]: B*C=6000, A*(BC)=8000, (A(BC))*D=12000 -> total 26000.',
        timeComplexity: 'O(n^3)',
        spaceComplexity: 'O(n^2)',
    },
];
export const DP_PROBLEMS = buildTopicProblems('dynamic-programming', 'Dynamic Programming', 173, SEEDS);
