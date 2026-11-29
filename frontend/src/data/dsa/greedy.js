import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'activity-selection-max',
        title: 'Activity Selection (Max Non-Overlapping Intervals)',
        difficulty: 'Easy',
        tags: ['Greedy', 'Intervals', 'Sorting'],
        statement: 'Given activities as [start, end] pairs, return the maximum number of mutually non-overlapping activities a single person can attend (touching endpoints allowed).',
        inputFormat: 'Array of [start, end] pairs.',
        outputFormat: 'Maximum count of non-overlapping activities.',
        constraints: ['1 <= intervals.length <= 10^5'],
        samples: [
            { input: 'intervals = [[1,3],[2,4],[3,5],[0,6],[5,7],[8,9]]', output: '4', explanation: 'Choose [1,3], [3,5], [5,7], [8,9].', jsArgs: [[[1, 3], [2, 4], [3, 5], [0, 6], [5, 7], [8, 9]]] },
            { input: 'intervals = [[1,2],[2,3],[3,4]]', output: '3', explanation: 'All 3 fit back-to-back.', jsArgs: [[[1, 2], [2, 3], [3, 4]]] },
        ],
        hints: [
            'Always pick the activity that finishes EARLIEST to leave maximum room for future activities.',
            'Sort intervals by end time ascending.',
            'Accept interval if start >= lastEnd, updating lastEnd = end.',
        ],
        fnName: 'maxActivities',
        jsParams: 'intervals',
        jsSolution: `function maxActivities(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of sorted) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxActivities(vector<pair<int,int>> a) {
    sort(a.begin(), a.end(), [](auto& x, auto& y){ return x.second < y.second; });
    int cnt = 0, last = -1e9;
    for (auto [s, e] : a) if (s >= last) { cnt++; last = e; }
    return cnt;
}

int main() {
    cout << maxActivities({{1,3},{2,4},{3,5},{0,6},{5,7},{8,9}}) << "\\n";
    return 0;
}`,
        explanation: 'Earliest-finish-time greedy selection is provably optimal by an exchange argument in O(n log n) time.',
        dryRun: 'Sorted by end: [1,3](pick), [2,4](skip), [3,5](pick), [0,6](skip), [5,7](pick), [8,9](pick) -> 4.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'jump-game-reachability',
        title: 'Jump Game I (Can Reach Last Index)',
        difficulty: 'Medium',
        tags: ['Greedy', 'Arrays'],
        statement: 'Given an array nums where nums[i] is your maximum jump length from index i, return true if you can reach the last index starting from index 0.',
        inputFormat: 'Non-negative integer array nums.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= nums.length <= 10^4'],
        samples: [
            { input: 'nums = [2,3,1,1,4]', output: 'true', explanation: 'Jump 0->1->4.', jsArgs: [[2, 3, 1, 1, 4]] },
            { input: 'nums = [3,2,1,0,4]', output: 'false', explanation: 'Every path gets stuck at index 3 (value 0).', jsArgs: [[3, 2, 1, 0, 4]] },
        ],
        hints: [
            'Track the farthest reachable index reach as you scan left to right.',
            'If current index i > reach, you cannot even reach i -> return false.',
            'Update reach = Math.max(reach, i + nums[i]).',
        ],
        fnName: 'canJump',
        jsParams: 'nums',
        jsSolution: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

bool canJump(const vector<int>& a) {
    int reach = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i > reach) return false;
        reach = max(reach, i + a[i]);
    }
    return true;
}

int main() {
    cout << (canJump({2,3,1,1,4}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Maintaining the furthest reachable frontier resolves jump reachability in a single O(n) pass with O(1) space.',
        dryRun: '[3,2,1,0,4]: reach stays 3; at i=4, 4 > 3 -> returns false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'jump-game-minimum-jumps',
        title: 'Jump Game II (Minimum Jumps to End)',
        difficulty: 'Medium',
        tags: ['Greedy', 'BFS Layers'],
        statement: 'Given an array nums where you are guaranteed to be able to reach the last index, return the minimum number of jumps required to reach index n - 1.',
        inputFormat: 'Non-negative integer array nums.',
        outputFormat: 'Minimum jump count.',
        constraints: ['1 <= nums.length <= 10^4'],
        samples: [
            { input: 'nums = [2,3,1,1,4]', output: '2', explanation: 'Jump 0->1, then 1->4 (2 jumps).', jsArgs: [[2, 3, 1, 1, 4]] },
            { input: 'nums = [2,3,0,1,4]', output: '2', explanation: '0->1->4 takes 2 jumps.', jsArgs: [[2, 3, 0, 1, 4]] },
        ],
        hints: [
            'Think of jumps as BFS layers: currentEnd marks the boundary of the current jump.',
            'Track farthest = Math.max(farthest, i + nums[i]) while scanning up to n - 2.',
            'Whenever i === currentEnd, increment jumps and set currentEnd = farthest.',
        ],
        fnName: 'minJumps',
        jsParams: 'nums',
        jsSolution: `function minJumps(nums) {
  let jumps = 0, curEnd = 0, farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === curEnd) {
      jumps++;
      curEnd = farthest;
    }
  }
  return jumps;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int minJumps(const vector<int>& a) {
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < (int)a.size() - 1; i++) {
        far = max(far, i + a[i]);
        if (i == curEnd) { jumps++; curEnd = far; }
    }
    return jumps;
}

int main() {
    cout << minJumps({2,3,1,1,4}) << "\\n";
    return 0;
}`,
        explanation: 'Expanding implicit BFS reach intervals minimizes jumps in O(n) time without explicit queues or DP.',
        dryRun: '[2,3,1,1,4]: i=0->jumps=1,curEnd=2; i=1->far=4; i=2==curEnd->jumps=2,curEnd=4 -> 2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'fractional-knapsack',
        title: 'Fractional Knapsack (Max Value)',
        difficulty: 'Easy',
        tags: ['Greedy', 'Sorting'],
        statement: 'Given items as [value, weight] pairs and a knapsack capacity W, you may take fractional portions of items. Return the maximum total value rounded to 2 decimal places.',
        inputFormat: 'Array of [value, weight] pairs and integer capacity W.',
        outputFormat: 'Maximum achievable value (rounded to 2 decimals).',
        constraints: ['1 <= items.length <= 10^4', 'weight > 0'],
        samples: [
            { input: 'items = [[60,10],[100,20],[120,30]], W = 50', output: '240', explanation: 'Take full 10(60), full 20(100), and 20/30 of 30(80) -> 240.', jsArgs: [[[60, 10], [100, 20], [120, 30]], 50] },
            { input: 'items = [[50,10],[40,20]], W = 15', output: '60', explanation: 'Full 10(50) + 5/20 of 20(10) = 60.', jsArgs: [[[50, 10], [40, 20]], 15] },
        ],
        hints: [
            'Rank items by value-per-unit-weight (value / weight) descending.',
            'Greedily pack full items while capacity allows.',
            'Fill any leftover capacity fractionally from the next highest-density item.',
        ],
        fnName: 'fractionalKnapsack',
        jsParams: 'items, W',
        jsSolution: `function fractionalKnapsack(items, W) {
  const sorted = [...items].sort((a, b) => b[0] / b[1] - a[0] / a[1]);
  let rem = W, total = 0;
  for (const [val, wt] of sorted) {
    if (rem === 0) break;
    const take = Math.min(wt, rem);
    total += (val / wt) * take;
    rem -= take;
  }
  return Math.round(total * 100) / 100;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

double fractionalKnapsack(vector<pair<double,double>> items, double W) {
    sort(items.begin(), items.end(), [](auto& a, auto& b){ return a.first/a.second > b.first/b.second; });
    double total = 0;
    for (auto [v, w] : items) {
        double take = min(w, W);
        total += (v / w) * take;
        W -= take;
    }
    return total;
}

int main() {
    cout << fractionalKnapsack({{60,10},{100,20},{120,30}}, 50) << "\\n";
    return 0;
}`,
        explanation: 'Because items are infinitely divisible, sorting by value density maximizes total value per unit of capacity.',
        dryRun: 'Densities: 6, 5, 4 -> take 10(60), 20(100), 20*4(80) -> 240.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'assign-cookies-greedy',
        title: 'Assign Cookies to Maximize Content Children',
        difficulty: 'Easy',
        tags: ['Greedy', 'Two Pointers', 'Sorting'],
        statement: 'Each child i has greed factor g[i] and each cookie j has size s[j]. Child i is content if assigned a cookie with s[j] >= g[i]. Return the maximum number of content children.',
        inputFormat: 'Two integer arrays g (greed) and s (cookie sizes).',
        outputFormat: 'Maximum count of content children.',
        constraints: ['1 <= g.length <= 3 * 10^4', '0 <= s.length <= 3 * 10^4'],
        samples: [
            { input: 'g = [1,2,3], s = [1,1]', output: '1', explanation: 'Only the child with greed 1 can be satisfied.', jsArgs: [[1, 2, 3], [1, 1]] },
            { input: 'g = [1,2], s = [1,2,3]', output: '2', explanation: 'Both children are satisfied.', jsArgs: [[1, 2], [1, 2, 3]] },
        ],
        hints: [
            'Sort both greed factors g and cookie sizes s ascending.',
            'Satisfy the least greedy child with the smallest cookie that fits.',
            'Advance both pointers on match, or only the cookie pointer when too small.',
        ],
        fnName: 'findContentChildren',
        jsParams: 'g, s',
        jsSolution: `function findContentChildren(g, s) {
  const G = [...g].sort((a, b) => a - b);
  const S = [...s].sort((a, b) => a - b);
  let i = 0, j = 0;
  while (i < G.length && j < S.length) {
    if (S[j] >= G[i]) i++;
    j++;
  }
  return i;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findContentChildren(vector<int> g, vector<int> s) {
    sort(g.begin(), g.end()); sort(s.begin(), s.end());
    size_t i = 0, j = 0;
    while (i < g.size() && j < s.size()) { if (s[j] >= g[i]) i++; j++; }
    return (int)i;
}

int main() {
    cout << findContentChildren({1,2,3}, {1,1}) << "\\n";
    return 0;
}`,
        explanation: 'Matching smallest feasible cookies to least-demanding children prevents wasting large cookies.',
        dryRun: 'g=[1,2], s=[1,2,3]: 1>=1(i=1), 2>=2(i=2) -> returns 2.',
        timeComplexity: 'O(n log n + m log m)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'non-overlapping-intervals-remove',
        title: 'Minimum Intervals to Remove for Non-Overlap',
        difficulty: 'Medium',
        tags: ['Greedy', 'Intervals'],
        statement: 'Given an array of intervals [start, end], return the minimum number of intervals you need to remove to make the remaining intervals non-overlapping.',
        inputFormat: 'Array of [start, end] intervals.',
        outputFormat: 'Minimum count of removals.',
        constraints: ['1 <= intervals.length <= 10^5'],
        samples: [
            { input: 'intervals = [[1,2],[2,3],[3,4],[1,3]]', output: '1', explanation: 'Remove [1,3] to leave [1,2],[2,3],[3,4].', jsArgs: [[[1, 2], [2, 3], [3, 4], [1, 3]]] },
            { input: 'intervals = [[1,2],[1,2],[1,2]]', output: '2', explanation: 'Keep one [1,2], remove two.', jsArgs: [[[1, 2], [1, 2], [1, 2]]] },
        ],
        hints: [
            'Minimizing removals is identical to maximizing the number of kept non-overlapping intervals!',
            'Sort by end coordinate ascending and greedily keep compatible intervals.',
            'Return intervals.length - kept.',
        ],
        fnName: 'eraseOverlapIntervals',
        jsParams: 'intervals',
        jsSolution: `function eraseOverlapIntervals(intervals) {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  let kept = 0, end = -Infinity;
  for (const [s, e] of sorted) {
    if (s >= end) { kept++; end = e; }
  }
  return intervals.length - kept;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int eraseOverlap(vector<pair<int,int>> a) {
    sort(a.begin(), a.end(), [](auto& x, auto& y){ return x.second < y.second; });
    int kept = 0, end = -1e9;
    for (auto [s, e] : a) if (s >= end) { kept++; end = e; }
    return (int)a.size() - kept;
}

int main() {
    cout << eraseOverlap({{1,2},{2,3},{3,4},{1,3}}) << "\\n";
    return 0;
}`,
        explanation: 'Complementing Activity Selection gives the exact minimum deletions required to eliminate all overlaps.',
        dryRun: '[[1,2],[2,3],[3,4],[1,3]]: keeps 3 -> removes 4 - 3 = 1.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'minimum-arrows-burst-balloons',
        title: 'Minimum Arrows to Burst Balloons',
        difficulty: 'Medium',
        tags: ['Greedy', 'Intervals'],
        statement: 'Balloons span horizontal intervals [xStart, xEnd]. An arrow shot at x bursts every balloon where xStart <= x <= xEnd. Return the minimum number of arrows to burst all balloons.',
        inputFormat: 'Array of [xStart, xEnd] balloon spans.',
        outputFormat: 'Minimum arrows required.',
        constraints: ['1 <= points.length <= 10^5'],
        samples: [
            { input: 'points = [[10,16],[2,8],[1,6],[7,12]]', output: '2', explanation: 'Shoot at x=6 (bursts [1,6],[2,8]) and x=12 (bursts [7,12],[10,16]).', jsArgs: [[[10, 16], [2, 8], [1, 6], [7, 12]]] },
            { input: 'points = [[1,2],[3,4],[5,6],[7,8]]', output: '4', explanation: 'Disjoint balloons need 4 arrows.', jsArgs: [[[1, 2], [3, 4], [5, 6], [7, 8]]] },
        ],
        hints: [
            'Sort balloons by their right endpoint xEnd ascending.',
            'Shoot the first arrow at sorted[0][1]; this pierces all balloons whose start <= arrowX.',
            'Whenever a balloon starts strictly past arrowX (start > arrowX), fire a new arrow at its end.',
        ],
        fnName: 'findMinArrowShots',
        jsParams: 'points',
        jsSolution: `function findMinArrowShots(points) {
  const sorted = [...points].sort((a, b) => a[1] - b[1]);
  let arrows = 1, arrowX = sorted[0][1];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i][0] > arrowX) {
      arrows++;
      arrowX = sorted[i][1];
    }
  }
  return arrows;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findMinArrows(vector<pair<int,int>> p) {
    sort(p.begin(), p.end(), [](auto& a, auto& b){ return a.second < b.second; });
    int arrows = 1, x = p[0].second;
    for (size_t i = 1; i < p.size(); i++) if (p[i].first > x) { arrows++; x = p[i].second; }
    return arrows;
}

int main() {
    cout << findMinArrows({{10,16},{2,8},{1,6},{7,12}}) << "\\n";
    return 0;
}`,
        explanation: 'Placing each arrow at the earliest unburst balloon’s right boundary pierces the maximum overlapping cluster.',
        dryRun: 'Sorted: [1,6],[2,8],[7,12],[10,16] -> arrow at 6 pierces first two; arrow at 12 pierces last two -> 2.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'candy-distribution-ratings',
        title: 'Candy Distribution (Neighbor Ratings)',
        difficulty: 'Hard',
        tags: ['Greedy', 'Two-Pass'],
        statement: 'Children stand in a line with ratings[i]. Each child gets at least 1 candy, and children with a higher rating than an adjacent neighbor must get strictly more candies than that neighbor. Return the minimum total candies.',
        inputFormat: 'Integer array ratings.',
        outputFormat: 'Minimum total candies.',
        constraints: ['1 <= ratings.length <= 2 * 10^4'],
        samples: [
            { input: 'ratings = [1,0,2]', output: '5', explanation: 'Allocate [2,1,2] -> sum = 5.', jsArgs: [[1, 0, 2]] },
            { input: 'ratings = [1,2,2]', output: '4', explanation: 'Allocate [1,2,1] -> sum = 4.', jsArgs: [[1, 2, 2]] },
        ],
        hints: [
            'Split the constraint into left-neighbor rules and right-neighbor rules.',
            'Left-to-right pass: if ratings[i] > ratings[i-1], candies[i] = candies[i-1] + 1.',
            'Right-to-left pass: if ratings[i] > ratings[i+1], candies[i] = Math.max(candies[i], candies[i+1] + 1).',
        ],
        fnName: 'minCandies',
        jsParams: 'ratings',
        jsSolution: `function minCandies(ratings) {
  const n = ratings.length;
  const c = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
  }
  for (let i = n - 2; i >= 0; i--) {
    if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  }
  return c.reduce((a, b) => a + b, 0);
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>
using namespace std;

int candy(const vector<int>& r) {
    int n = r.size(); vector<int> c(n, 1);
    for (int i = 1; i < n; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    return accumulate(c.begin(), c.end(), 0);
}

int main() {
    cout << candy({1,0,2}) << "\\n";
    return 0;
}`,
        explanation: 'Taking the pointwise maximum of left-ascending and right-ascending passes satisfies both directional inequalities minimally.',
        dryRun: '[1,0,2]: L->R [1,1,2]; R->L [2,1,2] -> sum = 5.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'partition-labels-greedy',
        title: 'Partition Labels into Disjoint Segments',
        difficulty: 'Medium',
        tags: ['Greedy', 'Two Pointers', 'Strings'],
        statement: 'Given a lowercase string s, partition s into as many parts as possible so that each letter appears in at most one part. Return an array of the sizes of these parts.',
        inputFormat: 'Lowercase string s.',
        outputFormat: 'Array of partition lengths.',
        constraints: ['1 <= s.length <= 500'],
        samples: [
            { input: 's = "ababcbacadefegdehijhklij"', output: '[9,7,8]', explanation: 'Partitions: "ababcbaca", "defegde", "hijhklij".', jsArgs: ['ababcbacadefegdehijhklij'] },
            { input: 's = "eccbbbbdec"', output: '[10]', explanation: 'All letters interlock into 1 part.', jsArgs: ['eccbbbbdec'] },
        ],
        hints: [
            'Precompute lastIndex[ch] = rightmost index of every character.',
            'As you scan i, extend current partition end = Math.max(end, lastIndex[s[i]]).',
            'Whenever i === end, cut the partition, record (end - start + 1), and set start = i + 1.',
        ],
        fnName: 'partitionLabels',
        jsParams: 's',
        jsSolution: `function partitionLabels(s) {
  const last = new Int32Array(26);
  for (let i = 0; i < s.length; i++) last[s.charCodeAt(i) - 97] = i;
  const res = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s.charCodeAt(i) - 97]);
    if (i === end) {
      res.push(end - start + 1);
      start = i + 1;
    }
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <array>
#include <algorithm>
using namespace std;

vector<int> partitionLabels(const string& s) {
    array<int, 26> last{};
    for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;
    vector<int> out; int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        end = max(end, last[s[i] - 'a']);
        if (i == end) { out.push_back(end - start + 1); start = i + 1; }
    }
    return out;
}

int main() {
    for (int x : partitionLabels("ababcbacadefegdehijhklij")) cout << x << " ";
    return 0;
}`,
        explanation: 'Closing a partition the instant the cursor catches up to the farthest required occurrence maximizes the number of disjoint cuts.',
        dryRun: '"ababcbaca..." -> last[a]=8 -> reaches i=8==end -> pushes 9.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'lemonade-change-greedy',
        title: 'Lemonade Change Cashier',
        difficulty: 'Easy',
        tags: ['Greedy', 'Simulation'],
        statement: 'Each lemonade costs $5. Customers pay sequentially with $5, $10, or $20 bills. Starting with $0 change, return true if you can provide exact change to every customer.',
        inputFormat: 'Array bills containing values from {5, 10, 20}.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= bills.length <= 10^5'],
        samples: [
            { input: 'bills = [5,5,5,10,20]', output: 'true', explanation: 'Give $5 for $10, then $10+$5 for $20.', jsArgs: [[5, 5, 5, 10, 20]] },
            { input: 'bills = [5,5,10,10,20]', output: 'false', explanation: 'Not enough $5 bills to give $15 change.', jsArgs: [[5, 5, 10, 10, 20]] },
        ],
        hints: [
            'Track counts of $5 and $10 bills only ($20 is never given as change).',
            'For a $20 bill, greedily prefer giving $10 + $5 over three $5s, because $5 bills are more versatile.',
            'Return false immediately if change cannot be made.',
        ],
        fnName: 'lemonadeChange',
        jsParams: 'bills',
        jsSolution: `function lemonadeChange(bills) {
  let five = 0, ten = 0;
  for (const b of bills) {
    if (b === 5) five++;
    else if (b === 10) {
      if (!five) return false;
      five--; ten++;
    } else {
      if (ten > 0 && five > 0) { ten--; five--; }
      else if (five >= 3) five -= 3;
      else return false;
    }
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

bool lemonadeChange(const vector<int>& bills) {
    int f = 0, t = 0;
    for (int b : bills) {
        if (b == 5) f++;
        else if (b == 10) { if (!f--) return false; t++; }
        else if (t && f) { t--; f--; }
        else if (f >= 3) f -= 3;
        else return false;
    }
    return true;
}

int main() {
    cout << (lemonadeChange({5,5,5,10,20}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Preserving $5 bills by spending $10 + $5 first on $20 payments strictly dominates spending three $5s.',
        dryRun: '[5,5,5,10,20]: f=3 -> 10(f=2,t=1) -> 20(f=1,t=0) -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const GREEDY_PROBLEMS = buildTopicProblems('greedy', 'Greedy Algorithms', 163, SEEDS);
