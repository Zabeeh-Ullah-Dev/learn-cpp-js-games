import { buildTopicProblems } from './builder';
const MIN_HEAP_JS = `class MinHeap {
  constructor(cmp = (a, b) => a - b) { this.a = []; this.cmp = cmp; }
  size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(v) {
    this.a.push(v);
    let i = this.a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(this.a[i], this.a[p]) < 0) { [this.a[i], this.a[p]] = [this.a[p], this.a[i]]; i = p; }
      else break;
    }
  }
  pop() {
    const top = this.a[0], last = this.a.pop();
    if (this.a.length) {
      this.a[0] = last;
      let i = 0;
      while (true) {
        let l = 2 * i + 1, r = 2 * i + 2, best = i;
        if (l < this.a.length && this.cmp(this.a[l], this.a[best]) < 0) best = l;
        if (r < this.a.length && this.cmp(this.a[r], this.a[best]) < 0) best = r;
        if (best === i) break;
        [this.a[i], this.a[best]] = [this.a[best], this.a[i]];
        i = best;
      }
    }
    return top;
  }
}`;
const SEEDS = [
    {
        id: 'kth-smallest-element-heap',
        title: 'Kth Smallest Element Using Max-Heap',
        difficulty: 'Easy',
        tags: ['Heap', 'Priority Queue'],
        statement: 'Given an unsorted integer array nums and an integer k, find the kth smallest element using a size-k max-heap in O(n log k) time.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'The kth smallest integer.',
        constraints: ['1 <= k <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [7,10,4,3,20,15], k = 3', output: '7', explanation: 'Sorted: [3,4,7,10,15,20]; 3rd smallest is 7.', jsArgs: [[7, 10, 4, 3, 20, 15], 3] },
            { input: 'nums = [12,5,787,1,23], k = 2', output: '5', explanation: '2nd smallest is 5.', jsArgs: [[12, 5, 787, 1, 23], 2] },
        ],
        hints: [
            'Maintain a max-heap bounded to size k.',
            'Push each element; whenever heap.size() > k, pop the largest element.',
            'After processing all elements, the heap top is the exact kth smallest element.',
        ],
        fnName: 'kthSmallestHeap',
        jsParams: 'nums, k',
        jsSolution: `${MIN_HEAP_JS}
function kthSmallestHeap(nums, k) {
  const maxHeap = new MinHeap((a, b) => b - a);
  for (const x of nums) {
    maxHeap.push(x);
    if (maxHeap.size() > k) maxHeap.pop();
  }
  return maxHeap.peek();
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int kthSmallest(const vector<int>& a, int k) {
    priority_queue<int> pq;
    for (int x : a) { pq.push(x); if ((int)pq.size() > k) pq.pop(); }
    return pq.top();
}

int main() {
    cout << kthSmallest({7,10,4,3,20,15}, 3) << "\\n";
    return 0;
}`,
        explanation: 'Evicting the maximum whenever size exceeds k retains only the k smallest values in O(n log k) time and O(k) space.',
        dryRun: '[7,10,4,3,20,15], k=3: heap retains {7,4,3} -> top = 7.',
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'merge-k-sorted-arrays',
        title: 'Merge K Sorted Arrays (Min-Heap)',
        difficulty: 'Hard',
        tags: ['Heap', 'Divide & Conquer'],
        statement: 'Given k ascending sorted integer arrays lists, merge all arrays into one single ascending sorted array using a min-heap.',
        inputFormat: '2D array lists of k sorted integer arrays.',
        outputFormat: 'Single merged sorted array.',
        constraints: ['0 <= lists.length <= 10^4'],
        samples: [
            { input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]', explanation: 'All 3 lists merged in order.', jsArgs: [[[1, 4, 5], [1, 3, 4], [2, 6]]] },
            { input: 'lists = [[],[2,5],[1]]', output: '[1,2,5]', explanation: 'Empty lists safely skipped.', jsArgs: [[[], [2, 5], [1]]] },
        ],
        hints: [
            'Seed a min-heap with the first element [val, listIdx, elemIdx] of every non-empty array.',
            'Pop the globally smallest element, push it to output, and enqueue the next element from that same list.',
            'Total time is O(N log k) where N is total elements.',
        ],
        fnName: 'mergeKSortedArrays',
        jsParams: 'lists',
        jsSolution: `${MIN_HEAP_JS}
function mergeKSortedArrays(lists) {
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  for (let i = 0; i < lists.length; i++) {
    if (lists[i].length > 0) heap.push([lists[i][0], i, 0]);
  }
  const out = [];
  while (heap.size() > 0) {
    const [val, li, ei] = heap.pop();
    out.push(val);
    if (ei + 1 < lists[li].length) heap.push([lists[li][ei + 1], li, ei + 1]);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <tuple>
using namespace std;

vector<int> mergeK(const vector<vector<int>>& lists) {
    using T = tuple<int,int,int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int i = 0; i < (int)lists.size(); i++) if (!lists[i].empty()) pq.push({lists[i][0], i, 0});
    vector<int> out;
    while (!pq.empty()) {
        auto [v, li, ei] = pq.top(); pq.pop(); out.push_back(v);
        if (ei + 1 < (int)lists[li].size()) pq.push({lists[li][ei + 1], li, ei + 1});
    }
    return out;
}

int main() {
    auto r = mergeK({{1,4,5},{1,3,4},{2,6}});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'A k-element min-heap tracks the active frontier across all sorted streams, merging N elements in O(N log k).',
        dryRun: 'Initial heap: (1,L0),(1,L1),(2,L2) -> pop 1 -> push 4 -> pop 1 -> push 3 -> ... -> [1,1,2,3,4,4,5,6].',
        timeComplexity: 'O(N log k)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'running-median-stream',
        title: 'Find Median from Data Stream',
        difficulty: 'Hard',
        tags: ['Heap', 'Two Heaps', 'Design'],
        statement: 'Given an integer stream nums, compute and return an array of running medians after each element is inserted using two balanced heaps.',
        inputFormat: 'Integer array nums representing stream arrivals.',
        outputFormat: 'Array of running medians after each insertion.',
        constraints: ['1 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [5,15,1,3]', output: '[5,10,5,4]', explanation: 'After [5]->5; [5,15]->10; [1,5,15]->5; [1,3,5,15]->4.', jsArgs: [[5, 15, 1, 3]] },
            { input: 'nums = [1,2,3]', output: '[1,1.5,2]', explanation: 'Running medians of [1], [1,2], [1,2,3].', jsArgs: [[1, 2, 3]] },
        ],
        hints: [
            'Split seen numbers into a max-heap (lower half) and a min-heap (upper half).',
            'Keep low.size() === high.size() or low.size() === high.size() + 1.',
            'Median is low.peek() when odd, or (low.peek() + high.peek()) / 2 when even.',
        ],
        fnName: 'runningMedian',
        jsParams: 'nums',
        jsSolution: `${MIN_HEAP_JS}
function runningMedian(nums) {
  const low = new MinHeap((a, b) => b - a);
  const high = new MinHeap((a, b) => a - b);
  const out = [];
  for (const x of nums) {
    low.push(x);
    high.push(low.pop());
    if (high.size() > low.size()) low.push(high.pop());
    out.push(low.size() > high.size() ? low.peek() : (low.peek() + high.peek()) / 2);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

vector<double> runningMedian(const vector<int>& a) {
    priority_queue<int> low;
    priority_queue<int, vector<int>, greater<int>> high;
    vector<double> out;
    for (int x : a) {
        low.push(x); high.push(low.top()); low.pop();
        if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
        out.push_back(low.size() > high.size() ? low.top() : (low.top() + high.top()) / 2.0);
    }
    return out;
}

int main() {
    for (double m : runningMedian({5,15,1,3})) cout << m << " ";
    return 0;
}`,
        explanation: 'Balancing a lower max-heap and upper min-heap keeps the median elements exposed at the tops in O(log n) per insertion.',
        dryRun: '[5,15,1,3]: low=[5]->5; low=[5],high=[15]->10; low=[5,1],high=[15]->5; low=[3,1],high=[5,15]->4.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'k-closest-points-origin',
        title: 'K Closest Points to Origin',
        difficulty: 'Medium',
        tags: ['Heap', 'Geometry'],
        statement: 'Given an array of 2D points [x, y] and integer k, return the k closest points to the origin (0, 0) sorted by increasing distance.',
        inputFormat: 'Array of [x, y] pairs and integer k.',
        outputFormat: 'Array of k closest [x, y] points.',
        constraints: ['1 <= k <= points.length <= 10^4'],
        samples: [
            { input: 'points = [[1,3],[-2,2]], k = 1', output: '[[-2,2]]', explanation: '(-2)^2+2^2=8 < 1^2+3^2=10.', jsArgs: [[[1, 3], [-2, 2]], 1] },
            { input: 'points = [[3,3],[5,-1],[-2,4]], k = 2', output: '[[3,3],[-2,4]]', explanation: 'Distances squared: 18, 20, 26.', jsArgs: [[[3, 3], [5, -1], [-2, 4]], 2] },
        ],
        hints: [
            'Compare squared Euclidean distance x*x + y*y to avoid floating-point sqrt.',
            'Maintain a size-k max-heap keyed by x*x + y*y.',
            'Extract and sort the remaining k points by distance.',
        ],
        fnName: 'kClosestPoints',
        jsParams: 'points, k',
        jsSolution: `${MIN_HEAP_JS}
function kClosestPoints(points, k) {
  const dist = (p) => p[0] * p[0] + p[1] * p[1];
  const maxH = new MinHeap((a, b) => dist(b) - dist(a));
  for (const p of points) {
    maxH.push(p);
    if (maxH.size() > k) maxH.pop();
  }
  const out = [];
  while (maxH.size()) out.push(maxH.pop());
  return out.reverse();
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

vector<vector<int>> kClosest(const vector<vector<int>>& pts, int k) {
    auto cmp = [](const vector<int>& a, const vector<int>& b) {
        return a[0]*a[0] + a[1]*a[1] < b[0]*b[0] + b[1]*b[1];
    };
    priority_queue<vector<int>, vector<vector<int>>, decltype(cmp)> pq(cmp);
    for (auto& p : pts) { pq.push(p); if ((int)pq.size() > k) pq.pop(); }
    vector<vector<int>> res;
    while (!pq.empty()) { res.push_back(pq.top()); pq.pop(); }
    return res;
}

int main() {
    auto r = kClosest({{1,3},{-2,2}}, 1);
    cout << r[0][0] << "," << r[0][1] << "\\n";
    return 0;
}`,
        explanation: 'A max-heap of capacity k keeps the k smallest squared-distance points in O(n log k) time.',
        dryRun: '[[3,3](18),[5,-1](26),[-2,4](20)], k=2: evicts [5,-1] -> returns [[3,3],[-2,4]].',
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'last-stone-weight',
        title: 'Last Stone Weight',
        difficulty: 'Easy',
        tags: ['Heap', 'Simulation'],
        statement: 'Each turn, choose the two heaviest stones x <= y and smash them: if x == y both break; else a stone of weight y - x remains. Return the weight of the last remaining stone (or 0).',
        inputFormat: 'Positive integer array stones.',
        outputFormat: 'Final remaining stone weight or 0.',
        constraints: ['1 <= stones.length <= 1000'],
        samples: [
            { input: 'stones = [2,7,4,1,8,1]', output: '1', explanation: '8&7->1, 4&2->2, 2&1->1, 1&1->0, last is 1.', jsArgs: [[2, 7, 4, 1, 8, 1]] },
            { input: 'stones = [5,5]', output: '0', explanation: 'Equal stones annihilate each other.', jsArgs: [[5, 5]] },
        ],
        hints: [
            'Push all stones into a max-heap.',
            'While heap.size() > 1, pop y and x; if y !== x push y - x.',
            'Return heap.size() ? heap.peek() : 0.',
        ],
        fnName: 'lastStoneWeight',
        jsParams: 'stones',
        jsSolution: `${MIN_HEAP_JS}
function lastStoneWeight(stones) {
  const h = new MinHeap((a, b) => b - a);
  for (const s of stones) h.push(s);
  while (h.size() > 1) {
    const y = h.pop(), x = h.pop();
    if (y !== x) h.push(y - x);
  }
  return h.size() ? h.peek() : 0;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int lastStoneWeight(const vector<int>& stones) {
    priority_queue<int> pq(stones.begin(), stones.end());
    while (pq.size() > 1) {
        int y = pq.top(); pq.pop();
        int x = pq.top(); pq.pop();
        if (y != x) pq.push(y - x);
    }
    return pq.empty() ? 0 : pq.top();
}

int main() {
    cout << lastStoneWeight({2,7,4,1,8,1}) << "\\n";
    return 0;
}`,
        explanation: 'Repeatedly extracting the top two stones from a max-heap simulates all collisions in O(n log n) time.',
        dryRun: '[2,7,4,1,8,1] -> 8-7=1 -> 4-2=2 -> 2-1=1 -> 1-1=0 -> 1.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'connect-ropes-minimum-cost',
        title: 'Minimum Cost to Connect Ropes',
        difficulty: 'Easy',
        tags: ['Heap', 'Greedy', 'Huffman'],
        statement: 'Given rope lengths, connecting two ropes of lengths a and b costs a + b and creates one rope of length a + b. Return the minimum total cost to connect all ropes into one.',
        inputFormat: 'Positive integer array ropes.',
        outputFormat: 'Minimum total connection cost.',
        constraints: ['1 <= ropes.length <= 10^5'],
        samples: [
            { input: 'ropes = [4,3,2,6]', output: '29', explanation: '2+3=5 (5), 4+5=9 (14), 6+9=15 (29).', jsArgs: [[4, 3, 2, 6]] },
            { input: 'ropes = [1,2,3,4,5]', output: '33', explanation: 'Always merge the two shortest available ropes.', jsArgs: [[1, 2, 3, 4, 5]] },
        ],
        hints: [
            'This is identical to Huffman coding optimal merge trees.',
            'Always merge the two shortest ropes so their lengths are paid fewer times.',
            'Use a min-heap: pop two smallest, add sum to totalCost, push sum back.',
        ],
        fnName: 'minCostRopes',
        jsParams: 'ropes',
        jsSolution: `${MIN_HEAP_JS}
function minCostRopes(ropes) {
  const h = new MinHeap((a, b) => a - b);
  for (const r of ropes) h.push(r);
  let cost = 0;
  while (h.size() > 1) {
    const s = h.pop() + h.pop();
    cost += s;
    h.push(s);
  }
  return cost;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

long long minCostRopes(const vector<int>& ropes) {
    priority_queue<long long, vector<long long>, greater<long long>> pq(ropes.begin(), ropes.end());
    long long cost = 0;
    while (pq.size() > 1) {
        long long a = pq.top(); pq.pop();
        long long b = pq.top(); pq.pop();
        cost += a + b; pq.push(a + b);
    }
    return cost;
}

int main() {
    cout << minCostRopes({4,3,2,6}) << "\\n";
    return 0;
}`,
        explanation: 'Greedily merging the two shortest ropes minimizes weighted depth across the merge tree in O(n log n).',
        dryRun: '[4,3,2,6]: merge 2+3=5 (cost 5) -> merge 4+5=9 (cost 14) -> merge 6+9=15 (cost 29).',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'task-scheduler-cooldown',
        title: 'Task Scheduler with Cooldown',
        difficulty: 'Medium',
        tags: ['Heap', 'Greedy', 'Scheduling'],
        statement: 'Given CPU task characters tasks and cooldown interval n between identical tasks, return the minimum number of CPU intervals required to finish all tasks.',
        inputFormat: 'Array of uppercase task letters tasks and integer cooldown n.',
        outputFormat: 'Minimum total intervals.',
        constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
        samples: [
            { input: 'tasks = ["A","A","A","B","B","B"], n = 2', output: '8', explanation: 'A -> B -> idle -> A -> B -> idle -> A -> B (8 units).', jsArgs: [['A', 'A', 'A', 'B', 'B', 'B'], 2] },
            { input: 'tasks = ["A","A","A","B","B","B"], n = 0', output: '6', explanation: 'No cooldown needed -> 6 units.', jsArgs: [['A', 'A', 'A', 'B', 'B', 'B'], 0] },
        ],
        hints: [
            'The most frequent task(s) with count maxFreq dictate the skeleton frame.',
            'There are (maxFreq - 1) full cycles of length (n + 1), plus maxCount tasks in the final partial cycle.',
            'Answer is Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount).',
        ],
        fnName: 'leastInterval',
        jsParams: 'tasks, n',
        jsSolution: `function leastInterval(tasks, n) {
  const cnt = new Int32Array(26);
  let maxF = 0, maxCount = 0;
  for (const t of tasks) {
    const f = ++cnt[t.charCodeAt(0) - 65];
    if (f > maxF) { maxF = f; maxCount = 1; }
    else if (f === maxF) maxCount++;
  }
  return Math.max(tasks.length, (maxF - 1) * (n + 1) + maxCount);
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <array>
#include <algorithm>
using namespace std;

int leastInterval(const vector<char>& tasks, int n) {
    array<int, 26> cnt{};
    int maxF = 0, maxC = 0;
    for (char t : tasks) {
        int f = ++cnt[t - 'A'];
        if (f > maxF) { maxF = f; maxC = 1; }
        else if (f == maxF) maxC++;
    }
    return max((int)tasks.size(), (maxF - 1) * (n + 1) + maxC);
}

int main() {
    cout << leastInterval({'A','A','A','B','B','B'}, 2) << "\\n";
    return 0;
}`,
        explanation: 'Arranging highest-frequency tasks into (maxF - 1) frames of width (n + 1) yields the exact greedy lower bound in O(T) time.',
        dryRun: 'A:3, B:3, n=2 -> maxF=3, maxCount=2 -> (3-1)*(2+1) + 2 = 8.',
        timeComplexity: 'O(T)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'reorganize-string-no-adjacent',
        title: 'Reorganize String (No Adjacent Duplicates)',
        difficulty: 'Medium',
        tags: ['Heap', 'Greedy', 'Strings'],
        statement: 'Given a lowercase string s, rearrange its characters so that no two adjacent characters are the same. Return the lexicographically greedy rearranged string or "" if impossible.',
        inputFormat: 'Lowercase string s.',
        outputFormat: 'Valid rearranged string or "".',
        constraints: ['1 <= s.length <= 500'],
        samples: [
            { input: 's = "aab"', output: 'aba', explanation: 'No two identical letters touch.', jsArgs: ['aab'] },
            { input: 's = "aaab"', output: '', explanation: '3 a’s cannot fit without touching in length 4.', jsArgs: ['aaab'] },
        ],
        hints: [
            'Impossible if any character occurs more than Math.ceil(n / 2) times.',
            'Push [count, char] into a max-heap by count.',
            'Each step pop the top two distinct characters (or pop top while holding the previously used one aside for one turn).',
        ],
        fnName: 'reorganizeString',
        jsParams: 's',
        jsSolution: `${MIN_HEAP_JS}
function reorganizeString(s) {
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  const heap = new MinHeap((a, b) => b[0] - a[0] || a[1].localeCompare(b[1]));
  for (const [ch, c] of freq) {
    if (c > Math.ceil(s.length / 2)) return '';
    heap.push([c, ch]);
  }
  let res = '', prev = null;
  while (heap.size() > 0) {
    const [c, ch] = heap.pop();
    res += ch;
    if (prev && prev[0] > 0) heap.push(prev);
    prev = [c - 1, ch];
  }
  return res.length === s.length ? res : '';
}`,
        cppSolution: `#include <iostream>
#include <string>
#include <queue>
#include <array>
using namespace std;

string reorganizeString(const string& s) {
    array<int, 26> f{};
    for (char c : s) f[c - 'a']++;
    priority_queue<pair<int,char>> pq;
    for (int i = 0; i < 26; i++) if (f[i]) pq.push({f[i], (char)('a' + i)});
    string res; pair<int,char> prev{0, 0};
    while (!pq.empty()) {
        auto cur = pq.top(); pq.pop();
        res.push_back(cur.second);
        if (prev.first > 0) pq.push(prev);
        prev = {cur.first - 1, cur.second};
    }
    return res.size() == s.size() ? res : "";
}

int main() {
    cout << reorganizeString("aab") << "\\n";
    return 0;
}`,
        explanation: 'Holding the just-used character out of the max-heap for one step forces alternation while always prioritizing the highest remaining frequency.',
        dryRun: '"aab": pop a -> prev=(1,a); pop b -> push(1,a), prev=(0,b); pop a -> "aba".',
        timeComplexity: 'O(n log 26)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'kth-smallest-sorted-matrix',
        title: 'Kth Smallest Element in a Sorted Matrix',
        difficulty: 'Medium',
        tags: ['Heap', 'Matrix', 'Binary Search'],
        statement: 'Given an n x n matrix where each row and column is sorted in ascending order, return the kth smallest element in the matrix.',
        inputFormat: 'n x n sorted matrix and integer k.',
        outputFormat: 'The kth smallest integer.',
        constraints: ['1 <= n <= 300', '1 <= k <= n^2'],
        samples: [
            { input: 'matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8', output: '13', explanation: '8th smallest is 13.', jsArgs: [[[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8] },
            { input: 'matrix = [[-5]], k = 1', output: '-5', explanation: 'Single element.', jsArgs: [[[-5]], 1] },
        ],
        hints: [
            'Each row is a sorted stream — just like Merge K Sorted Lists!',
            'Seed a min-heap with the first element of each row [val, r, 0].',
            'Pop k times, advancing (r, c + 1) into the heap on each pop.',
        ],
        fnName: 'kthSmallestMatrix',
        jsParams: 'matrix, k',
        jsSolution: `${MIN_HEAP_JS}
function kthSmallestMatrix(matrix, k) {
  const n = matrix.length;
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  for (let r = 0; r < Math.min(n, k); r++) heap.push([matrix[r][0], r, 0]);
  let ans = 0;
  for (let i = 0; i < k; i++) {
    const [val, r, c] = heap.pop();
    ans = val;
    if (c + 1 < n) heap.push([matrix[r][c + 1], r, c + 1]);
  }
  return ans;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <tuple>
using namespace std;

int kthSmallest(const vector<vector<int>>& m, int k) {
    using T = tuple<int,int,int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    int n = m.size();
    for (int r = 0; r < min(n, k); r++) pq.push({m[r][0], r, 0});
    int ans = 0;
    while (k--) {
        auto [v, r, c] = pq.top(); pq.pop(); ans = v;
        if (c + 1 < n) pq.push({m[r][c + 1], r, c + 1});
    }
    return ans;
}

int main() {
    cout << kthSmallest({{1,5,9},{10,11,13},{12,13,15}}, 8) << "\\n";
    return 0;
}`,
        explanation: 'Multi-way min-heap merging across the first min(n, k) rows extracts the kth smallest value in O(k log n).',
        dryRun: 'Pops in order: 1,5,9,10,11,12,13,13 -> 8th value is 13.',
        timeComplexity: 'O(k log n)',
        spaceComplexity: 'O(min(n, k))',
    },
    {
        id: 'sort-k-nearly-sorted-array',
        title: 'Sort a K-Sorted (Nearly Sorted) Array',
        difficulty: 'Medium',
        tags: ['Heap', 'Sorting'],
        statement: 'Given an array nums where every element is at most k positions away from its true sorted index, sort the array in O(n log k) time using a min-heap.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Fully sorted ascending array.',
        constraints: ['1 <= nums.length <= 10^5', '0 <= k < nums.length'],
        samples: [
            { input: 'nums = [6,5,3,2,8,10,9], k = 3', output: '[2,3,5,6,8,9,10]', explanation: 'Every element is within distance 3 of its final spot.', jsArgs: [[6, 5, 3, 2, 8, 10, 9], 3] },
            { input: 'nums = [10,9,8,7,4,70,60,50], k = 4', output: '[4,7,8,9,10,50,60,70]', explanation: 'Sorted in O(n log k).', jsArgs: [[10, 9, 8, 7, 4, 70, 60, 50], 4] },
        ],
        hints: [
            'The smallest element for index 0 must lie within indices [0..k].',
            'Push elements into a min-heap; whenever heap.size() > k, pop the minimum into the output array.',
            'Drain remaining elements from the heap at the end.',
        ],
        fnName: 'sortKSorted',
        jsParams: 'nums, k',
        jsSolution: `${MIN_HEAP_JS}
function sortKSorted(nums, k) {
  const heap = new MinHeap((a, b) => a - b);
  const out = [];
  for (const x of nums) {
    heap.push(x);
    if (heap.size() > k) out.push(heap.pop());
  }
  while (heap.size()) out.push(heap.pop());
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

vector<int> sortKSorted(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    vector<int> out;
    for (int x : a) { pq.push(x); if ((int)pq.size() > k) { out.push_back(pq.top()); pq.pop(); } }
    while (!pq.empty()) { out.push_back(pq.top()); pq.pop(); }
    return out;
}

int main() {
    for (int x : sortKSorted({6,5,3,2,8,10,9}, 3)) cout << x << " ";
    return 0;
}`,
        explanation: 'A sliding min-heap of window k + 1 guarantees the globally next sorted item is always at the root.',
        dryRun: '[6,5,3,2,8,10,9], k=3: window [6,5,3,2] pops 2, next adds 8 pops 3, etc. -> [2,3,5,6,8,9,10].',
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'k-pairs-smallest-sums',
        title: 'Find K Pairs with Smallest Sums',
        difficulty: 'Medium',
        tags: ['Heap', 'Two Sorted Arrays'],
        statement: 'Given two ascending arrays nums1 and nums2 and an integer k, return the k pairs [u, v] (one from each array) with the smallest sums u + v.',
        inputFormat: 'Two sorted arrays nums1, nums2 and integer k.',
        outputFormat: 'Array of k smallest-sum [u, v] pairs.',
        constraints: ['1 <= nums1.length, nums2.length <= 10^4', '1 <= k <= 1000'],
        samples: [
            { input: 'nums1 = [1,7,11], nums2 = [2,4,6], k = 3', output: '[[1,2],[1,4],[1,6]]', explanation: 'Smallest sums: 3, 5, 7.', jsArgs: [[1, 7, 11], [2, 4, 6], 3] },
            { input: 'nums1 = [1,1,2], nums2 = [1,2,3], k = 2', output: '[[1,1],[1,1]]', explanation: 'Two pairs sum to 2.', jsArgs: [[1, 1, 2], [1, 2, 3], 2] },
        ],
        hints: [
            'Seed a min-heap with [nums1[i] + nums2[0], i, 0] for i from 0 to Math.min(nums1.length, k) - 1.',
            'Pop the smallest sum pair [sum, i, j], record [nums1[i], nums2[j]].',
            'If j + 1 < nums2.length, push [nums1[i] + nums2[j + 1], i, j + 1].',
        ],
        fnName: 'kSmallestPairs',
        jsParams: 'nums1, nums2, k',
        jsSolution: `${MIN_HEAP_JS}
function kSmallestPairs(nums1, nums2, k) {
  const heap = new MinHeap((a, b) => a[0] - b[0]);
  for (let i = 0; i < Math.min(nums1.length, k); i++) {
    heap.push([nums1[i] + nums2[0], i, 0]);
  }
  const out = [];
  while (heap.size() && out.length < k) {
    const [, i, j] = heap.pop();
    out.push([nums1[i], nums2[j]]);
    if (j + 1 < nums2.length) heap.push([nums1[i] + nums2[j + 1], i, j + 1]);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <tuple>
using namespace std;

vector<vector<int>> kSmallestPairs(const vector<int>& a, const vector<int>& b, int k) {
    using T = tuple<int,int,int>;
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int i = 0; i < min((int)a.size(), k); i++) pq.push({a[i] + b[0], i, 0});
    vector<vector<int>> out;
    while (!pq.empty() && (int)out.size() < k) {
        auto [s, i, j] = pq.top(); pq.pop();
        out.push_back({a[i], b[j]});
        if (j + 1 < (int)b.size()) pq.push({a[i] + b[j + 1], i, j + 1});
    }
    return out;
}

int main() {
    auto r = kSmallestPairs({1,7,11}, {2,4,6}, 3);
    cout << r.size() << "\\n";
    return 0;
}`,
        explanation: 'Treating each nums1[i] as a sorted row paired with nums2 avoids building all m * n pairs, running in O(k log k).',
        dryRun: '[1,7,11] x [2,4,6]: pops (1,2)=3 -> pushes (1,4)=5 -> pops (1,4) -> pushes (1,6)=7 -> pops (1,6).',
        timeComplexity: 'O(k log k)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'ipo-maximize-capital',
        title: 'IPO Maximum Capital (Two Heaps)',
        difficulty: 'Hard',
        tags: ['Heap', 'Greedy'],
        statement: 'Given at most k projects you may complete, initial capital w, profits[i], and required capital[i] to start project i, return the maximum total capital achievable.',
        inputFormat: 'Integers k, w and integer arrays profits, capital.',
        outputFormat: 'Maximum final capital.',
        constraints: ['1 <= k <= 10^5', '1 <= profits.length == capital.length <= 10^5'],
        samples: [
            { input: 'k = 2, w = 0, profits = [1,2,3], capital = [0,1,1]', output: '4', explanation: 'Start project 0 (w=1), then project 2 (+3 -> w=4).', jsArgs: [2, 0, [1, 2, 3], [0, 1, 1]] },
            { input: 'k = 3, w = 0, profits = [1,2,3], capital = [0,1,2]', output: '6', explanation: 'Complete all 3 sequentially: 0->1->3->6.', jsArgs: [3, 0, [1, 2, 3], [0, 1, 2]] },
        ],
        hints: [
            'Sort projects by required capital ascending.',
            'Push all currently affordable projects (capital[i] <= w) into a max-heap ordered by profit.',
            'Greedily pop the highest-profit project and add its profit to w, repeating up to k times.',
        ],
        fnName: 'findMaximizedCapital',
        jsParams: 'k, w, profits, capital',
        jsSolution: `${MIN_HEAP_JS}
function findMaximizedCapital(k, w, profits, capital) {
  const projects = profits.map((p, i) => [capital[i], p]).sort((a, b) => a[0] - b[0]);
  const maxProfit = new MinHeap((a, b) => b - a);
  let idx = 0;
  for (let step = 0; step < k; step++) {
    while (idx < projects.length && projects[idx][0] <= w) {
      maxProfit.push(projects[idx++][1]);
    }
    if (!maxProfit.size()) break;
    w += maxProfit.pop();
  }
  return w;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>
using namespace std;

int findMaximizedCapital(int k, int w, const vector<int>& p, const vector<int>& c) {
    vector<pair<int,int>> proj;
    for (size_t i = 0; i < p.size(); i++) proj.push_back({c[i], p[i]});
    sort(proj.begin(), proj.end());
    priority_queue<int> pq;
    size_t idx = 0;
    while (k--) {
        while (idx < proj.size() && proj[idx].first <= w) pq.push(proj[idx++].second);
        if (pq.empty()) break;
        w += pq.top(); pq.pop();
    }
    return w;
}

int main() {
    cout << findMaximizedCapital(2, 0, {1,2,3}, {0,1,1}) << "\\n";
    return 0;
}`,
        explanation: 'Monotonically unlocking newly affordable projects into a profit max-heap ensures the greedy optimal project is picked at every round.',
        dryRun: 'w=0: unlock profit 1 -> w=1 -> unlock profits 2,3 -> pick 3 -> w=4.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
];
export const HEAPS_PROBLEMS = buildTopicProblems('heaps', 'Heaps & Priority Queues', 133, SEEDS);
