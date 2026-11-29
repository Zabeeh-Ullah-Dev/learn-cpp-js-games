import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'two-sum',
        title: 'Two Sum',
        difficulty: 'Easy',
        tags: ['Arrays', 'Hash Map'],
        statement: 'Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. Assume exactly one valid solution exists.',
        inputFormat: 'An integer array nums and an integer target.',
        outputFormat: 'A 2-element array [i, j] with i < j.',
        constraints: ['2 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9'],
        samples: [
            { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0,1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.', jsArgs: [[2, 7, 11, 15], 9] },
            { input: 'nums = [3, 2, 4], target = 6', output: '[1,2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.', jsArgs: [[3, 2, 4], 6] },
        ],
        hints: [
            'A brute-force nested loop checks all pairs in O(n^2) time.',
            'For each element x, you need to know if (target - x) has already been seen.',
            'Store value -> index in a hash map as you iterate once from left to right.',
        ],
        fnName: 'twoSum',
        jsParams: 'nums, target',
        jsSolution: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    auto ans = twoSum(nums, 9);
    cout << "[" << ans[0] << "," << ans[1] << "]\\n";
    return 0;
}`,
        explanation: 'A single-pass hash map achieves O(1) average lookup for each element’s complement (target - nums[i]), reducing total runtime from O(n^2) to O(n).',
        dryRun: 'nums=[2,7,11,15], target=9: i=0 (need=7, map={2:0}); i=1 (need=2 found at 0) -> return [0,1].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'maximum-subarray-kadane',
        title: 'Maximum Subarray (Kadane’s Algorithm)',
        difficulty: 'Medium',
        tags: ['Arrays', 'Dynamic Programming', 'Kadane'],
        statement: 'Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.',
        inputFormat: 'Non-empty integer array nums.',
        outputFormat: 'Maximum subarray sum as an integer.',
        constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
        samples: [
            { input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] has the largest sum 6.', jsArgs: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]] },
            { input: 'nums = [-5,-2,-8]', output: '-2', explanation: 'All elements negative; best subarray is [-2].', jsArgs: [[-5, -2, -8]] },
        ],
        hints: [
            'A negative running prefix sum can only hurt any subarray starting after it.',
            'At index i, decide whether to extend the previous subarray or start fresh at nums[i].',
            'Maintain curr = Math.max(nums[i], curr + nums[i]) and best = Math.max(best, curr).',
        ],
        fnName: 'maxSubArray',
        jsParams: 'nums',
        jsSolution: `function maxSubArray(nums) {
  let curr = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubArray(const vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    return best;
}

int main() {
    cout << maxSubArray({-2,1,-3,4,-1,2,1,-5,4}) << "\\n";
    return 0;
}`,
        explanation: 'Kadane’s algorithm tracks the maximum subarray ending at each index in O(1) space and updates the global maximum in one linear pass.',
        dryRun: '[-2,1,-3,4,-1,2,1]: curr goes -2 -> 1 -> -2 -> 4 -> 3 -> 5 -> 6. Best = 6.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'best-time-buy-sell-stock',
        title: 'Best Time to Buy and Sell Stock',
        difficulty: 'Easy',
        tags: ['Arrays', 'Greedy', 'Prefix Min'],
        statement: 'Given an array prices where prices[i] is the price of a stock on day i, return the maximum profit achievable from one buy and one later sell. If no profit is possible, return 0.',
        inputFormat: 'Array of non-negative integers prices.',
        outputFormat: 'Maximum profit integer.',
        constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
        samples: [
            { input: 'prices = [7,1,5,3,6,4]', output: '5', explanation: 'Buy at 1 (day 1), sell at 6 (day 4), profit = 5.', jsArgs: [[7, 1, 5, 3, 6, 4]] },
            { input: 'prices = [7,6,4,3,1]', output: '0', explanation: 'Prices strictly decrease, so max profit is 0.', jsArgs: [[7, 6, 4, 3, 1]] },
        ],
        hints: [
            'You must buy before you sell.',
            'To maximize profit on day i, you would have bought at the lowest price seen before day i.',
            'Track minPrice while scanning left to right and update maxProfit = max(maxProfit, price - minPrice).',
        ],
        fnName: 'maxProfit',
        jsParams: 'prices',
        jsSolution: `function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else if (p - minPrice > best) best = p - minPrice;
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxProfit(const vector<int>& prices) {
    int minP = 1e9, best = 0;
    for (int p : prices) {
        minP = min(minP, p);
        best = max(best, p - minP);
    }
    return best;
}

int main() {
    cout << maxProfit({7,1,5,3,6,4}) << "\\n";
    return 0;
}`,
        explanation: 'Maintaining the running minimum buy price allows evaluating the optimal sell profit for every day in a single O(n) pass.',
        dryRun: '[7,1,5,3,6,4]: minP=7 -> minP=1 -> profit 4 -> profit 2 -> profit 5 -> profit 3. Ans=5.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'product-of-array-except-self',
        title: 'Product of Array Except Self',
        difficulty: 'Medium',
        tags: ['Arrays', 'Prefix Product'],
        statement: 'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i], without using division.',
        inputFormat: 'An integer array nums of length >= 2.',
        outputFormat: 'Integer array answer of the same length.',
        constraints: ['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30'],
        samples: [
            { input: 'nums = [1,2,3,4]', output: '[24,12,8,6]', explanation: 'Products excluding each element: 24, 12, 8, 6.', jsArgs: [[1, 2, 3, 4]] },
            { input: 'nums = [-1,1,0,-3,3]', output: '[0,0,9,0,0]', explanation: 'Only index 2 excludes 0, giving (-1)*1*(-3)*3 = 9.', jsArgs: [[-1, 1, 0, -3, 3]] },
        ],
        hints: [
            'answer[i] is (product of elements to the left of i) * (product of elements to the right of i).',
            'First pass left-to-right storing prefix products into answer.',
            'Second pass right-to-left multiplying each answer[i] by a running suffix product variable.',
        ],
        fnName: 'productExceptSelf',
        jsParams: 'nums',
        jsSolution: `function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) {
    out[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] = out[i] * suffix || 0;
    suffix *= nums[i];
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> productExceptSelf(const vector<int>& nums) {
    int n = nums.size();
    vector<int> out(n, 1);
    int pre = 1;
    for (int i = 0; i < n; i++) { out[i] = pre; pre *= nums[i]; }
    int suf = 1;
    for (int i = n - 1; i >= 0; i--) { out[i] *= suf; suf *= nums[i]; }
    return out;
}

int main() {
    auto res = productExceptSelf({1,2,3,4});
    for (int x : res) cout << x << " ";
    return 0;
}`,
        explanation: 'Separating left (prefix) and right (suffix) products handles zeros cleanly without division and uses O(1) extra space beyond the output array.',
        dryRun: '[1,2,3,4] -> prefix pass: [1,1,2,6] -> suffix pass (1,4,12,24): [24,12,8,6].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'container-with-most-water',
        title: 'Container With Most Water',
        difficulty: 'Medium',
        tags: ['Arrays', 'Two Pointers', 'Greedy'],
        statement: 'Given an array height of n vertical lines, find two lines that together with the x-axis form a container holding the maximum amount of water.',
        inputFormat: 'Array of non-negative integers height.',
        outputFormat: 'Maximum water area as an integer.',
        constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
        samples: [
            { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Lines at indices 1 (h=8) and 8 (h=7) hold min(8,7) * 7 = 49.', jsArgs: [[1, 8, 6, 2, 5, 4, 8, 3, 7]] },
            { input: 'height = [1,1]', output: '1', explanation: 'Width 1 * height 1 = 1.', jsArgs: [[1, 1]] },
        ],
        hints: [
            'Area between l and r is (r - l) * min(height[l], height[r]).',
            'Start with the widest container (l = 0, r = n - 1).',
            'Always advance the pointer at the shorter line, because moving the taller line cannot increase min height while decreasing width.',
        ],
        fnName: 'maxArea',
        jsParams: 'height',
        jsSolution: `function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    const h = Math.min(height[l], height[r]);
    best = Math.max(best, h * (r - l));
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++; else r--;
    }
    return best;
}

int main() {
    cout << maxArea({1,8,6,2,5,4,8,3,7}) << "\\n";
    return 0;
}`,
        explanation: 'The two-pointer greedy invariant safely discards the shorter wall at each step, guaranteeing every potentially optimal pair is inspected in O(n).',
        dryRun: 'l=0(1), r=8(7) -> area 8 -> l=1(8), r=8(7) -> area 49 -> r=7(3) -> ... max=49.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'trapping-rain-water',
        title: 'Trapping Rain Water',
        difficulty: 'Hard',
        tags: ['Arrays', 'Two Pointers', 'Prefix Max'],
        statement: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
        inputFormat: 'Array of non-negative integers height.',
        outputFormat: 'Total units of trapped rain water.',
        constraints: ['1 <= height.length <= 10^5', '0 <= height[i] <= 10^5'],
        samples: [
            { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: '6 units of rain water are trapped between bars.', jsArgs: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]] },
            { input: 'height = [4,2,0,3,2,5]', output: '9', explanation: 'Trapped water sums to 2+4+1+2 = 9.', jsArgs: [[4, 2, 0, 3, 2, 5]] },
        ],
        hints: [
            'Water above bar i equals min(maxLeft[i], maxRight[i]) - height[i].',
            'Precomputing prefix/suffix max arrays uses O(n) space; can you do O(1) space?',
            'Use two pointers l and r with leftMax and rightMax: whichever side has the smaller max determines the exact water level on that side.',
        ],
        fnName: 'trapWater',
        jsParams: 'height',
        jsSolution: `function trapWater(height) {
  let l = 0, r = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      if (height[l] >= leftMax) leftMax = height[l];
      else water += leftMax - height[l];
      l++;
    } else {
      if (height[r] >= rightMax) rightMax = height[r];
      else water += rightMax - height[r];
      r--;
    }
  }
  return water;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int trapWater(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, lMax = 0, rMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            if (h[l] >= lMax) lMax = h[l];
            else water += lMax - h[l];
            l++;
        } else {
            if (h[r] >= rMax) rMax = h[r];
            else water += rMax - h[r];
            r--;
        }
    }
    return water;
}

int main() {
    cout << trapWater({0,1,0,2,1,0,1,3,2,1,2,1}) << "\\n";
    return 0;
}`,
        explanation: 'When height[l] < height[r], a wall at least as tall as leftMax exists to the right, so water at l is strictly bounded by leftMax - height[l].',
        dryRun: '[4,2,0,3,2,5]: l=0(lMax=4), l=1(+2), l=2(+4), l=3(+1), l=4(+2) -> total = 9.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'three-sum',
        title: '3Sum Unique Triplets',
        difficulty: 'Medium',
        tags: ['Arrays', 'Two Pointers', 'Sorting'],
        statement: 'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] in sorted order such that i != j != k and their sum equals 0.',
        inputFormat: 'An integer array nums.',
        outputFormat: 'Array of unique sorted triplets summing to 0.',
        constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
        samples: [
            { input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'The two unique zero-sum triplets are [-1,-1,2] and [-1,0,1].', jsArgs: [[-1, 0, 1, 2, -1, -4]] },
            { input: 'nums = [0,0,0]', output: '[[0,0,0]]', explanation: 'Only one unique triplet [0,0,0].', jsArgs: [[0, 0, 0]] },
        ],
        hints: [
            'Sort the array first so duplicates sit adjacent and two-pointer search works.',
            'Fix index i, then run left = i + 1 and right = n - 1 to find pairs summing to -nums[i].',
            'Skip duplicate values for i, left, and right to guarantee unique triplets.',
        ],
        fnName: 'threeSum',
        jsParams: 'nums',
        jsSolution: `function threeSum(nums) {
  const arr = [...nums].sort((a, b) => a - b);
  const res = [];
  for (let i = 0; i < arr.length - 2; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) continue;
    let l = i + 1, r = arr.length - 1;
    while (l < r) {
      const sum = arr[i] + arr[l] + arr[r];
      if (sum === 0) {
        res.push([arr[i], arr[l], arr[r]]);
        while (l < r && arr[l] === arr[l + 1]) l++;
        while (l < r && arr[r] === arr[r - 1]) r--;
        l++; r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

vector<vector<int>> threeSum(vector<int> a) {
    sort(a.begin(), a.end());
    vector<vector<int>> res;
    int n = a.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s == 0) {
                res.push_back({a[i], a[l], a[r]});
                while (l < r && a[l] == a[l + 1]) l++;
                while (l < r && a[r] == a[r - 1]) r--;
                l++; r--;
            } else if (s < 0) l++; else r--;
        }
    }
    return res;
}

int main() {
    auto ans = threeSum({-1,0,1,2,-1,-4});
    cout << ans.size() << "\\n";
    return 0;
}`,
        explanation: 'Sorting reduces 3Sum to n instances of sorted Two Sum using opposite-direction pointers in O(n^2) total time.',
        dryRun: 'Sorted: [-4,-1,-1,0,1,2]. i=1 (-1): l=2(-1), r=5(2) -> [-1,-1,2]; l=3(0), r=4(1) -> [-1,0,1].',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'merge-intervals',
        title: 'Merge Overlapping Intervals',
        difficulty: 'Medium',
        tags: ['Arrays', 'Intervals', 'Sorting'],
        statement: 'Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return the resulting non-overlapping array sorted by start time.',
        inputFormat: 'Array of [start, end] integer pairs.',
        outputFormat: 'Merged array of intervals.',
        constraints: ['1 <= intervals.length <= 10^4', '0 <= start_i <= end_i <= 10^4'],
        samples: [
            { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1,3] and [2,6] overlap and merge into [1,6].', jsArgs: [[[1, 3], [2, 6], [8, 10], [15, 18]]] },
            { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]', explanation: 'Touching intervals [1,4] and [4,5] merge into [1,5].', jsArgs: [[[1, 4], [4, 5]]] },
        ],
        hints: [
            'Sorting by start time ensures overlapping intervals appear consecutively.',
            'Compare the current interval’s start with the last merged interval’s end.',
            'If curr[0] <= last[1], extend last[1] = Math.max(last[1], curr[1]); else push curr.',
        ],
        fnName: 'mergeIntervals',
        jsParams: 'intervals',
        jsSolution: `function mergeIntervals(intervals) {
  const sorted = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    if (sorted[i][0] <= last[1]) {
      last[1] = Math.max(last[1], sorted[i][1]);
    } else {
      merged.push(sorted[i]);
    }
  }
  return merged;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>> iv) {
    sort(iv.begin(), iv.end());
    vector<vector<int>> out;
    for (const auto& cur : iv) {
        if (out.empty() || cur[0] > out.back()[1]) out.push_back(cur);
        else out.back()[1] = max(out.back()[1], cur[1]);
    }
    return out;
}

int main() {
    auto res = mergeIntervals({{1,3},{2,6},{8,10},{15,18}});
    cout << res.size() << "\\n";
    return 0;
}`,
        explanation: 'Once sorted by start coordinate, any overlap must occur against the active rightmost merged interval.',
        dryRun: '[[1,3],[2,6],[8,10],[15,18]]: start [1,3] -> [2,6] overlaps -> [1,6] -> push [8,10] -> push [15,18].',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'rotate-array-k',
        title: 'Rotate Array by K Steps',
        difficulty: 'Medium',
        tags: ['Arrays', 'In-Place', 'Reversal'],
        statement: 'Given an integer array nums and a non-negative integer k, rotate the array to the right by k steps in-place and return the rotated array.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Rotated array.',
        constraints: ['1 <= nums.length <= 10^5', '0 <= k <= 10^5'],
        samples: [
            { input: 'nums = [1,2,3,4,5,6,7], k = 3', output: '[5,6,7,1,2,3,4]', explanation: 'Last 3 elements move to the front.', jsArgs: [[1, 2, 3, 4, 5, 6, 7], 3] },
            { input: 'nums = [-1,-100,3,99], k = 2', output: '[3,99,-1,-100]', explanation: 'Shifted right by 2.', jsArgs: [[-1, -100, 3, 99], 2] },
        ],
        hints: [
            'Reduce k modulo n since rotating by n restores the original array.',
            'You can rotate in O(1) extra space using three array reversals.',
            'Reverse the entire array, reverse the first k elements, then reverse the remaining n - k elements.',
        ],
        fnName: 'rotateArray',
        jsParams: 'nums, k',
        jsSolution: `function rotateArray(nums, k) {
  const n = nums.length;
  k = ((k % n) + n) % n;
  const rev = (l, r) => {
    while (l < r) {
      [nums[l], nums[r]] = [nums[r], nums[l]];
      l++; r--;
    }
  };
  rev(0, n - 1);
  rev(0, k - 1);
  rev(k, n - 1);
  return nums;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void rotateArray(vector<int>& nums, int k) {
    int n = nums.size();
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}

int main() {
    vector<int> a = {1,2,3,4,5,6,7};
    rotateArray(a, 3);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Three in-place reversals reposition the suffix of length k to the front while preserving relative order in both halves.',
        dryRun: '[1,2,3,4,5,6,7], k=3 -> full rev [7,6,5,4,3,2,1] -> rev 0..2 [5,6,7,4,3,2,1] -> rev 3..6 [5,6,7,1,2,3,4].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'move-zeroes-end',
        title: 'Move Zeroes to End',
        difficulty: 'Easy',
        tags: ['Arrays', 'Two Pointers', 'In-Place'],
        statement: 'Given an integer array nums, move all 0s to the end of the array while maintaining the relative order of the non-zero elements, and return the modified array.',
        inputFormat: 'An integer array nums.',
        outputFormat: 'Array with zeroes moved to the end.',
        constraints: ['1 <= nums.length <= 10^4'],
        samples: [
            { input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]', explanation: 'Non-zero order [1,3,12] is preserved.', jsArgs: [[0, 1, 0, 3, 12]] },
            { input: 'nums = [0]', output: '[0]', explanation: 'Single zero remains unchanged.', jsArgs: [[0]] },
        ],
        hints: [
            'Use a slow write pointer pointing to the next slot for a non-zero value.',
            'Iterate fast across the array; whenever nums[fast] !== 0, swap nums[write] and nums[fast] and increment write.',
            'This does a single pass with zero extra space.',
        ],
        fnName: 'moveZeroes',
        jsParams: 'nums',
        jsSolution: `function moveZeroes(nums) {
  let write = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) {
      [nums[write], nums[i]] = [nums[i], nums[write]];
      write++;
    }
  }
  return nums;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] != 0) swap(nums[write++], nums[i]);
    }
}

int main() {
    vector<int> a = {0,1,0,3,12};
    moveZeroes(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Swapping every non-zero element to the write cursor compacts all non-zero values at the front and shifts zeroes to the tail.',
        dryRun: '[0,1,0,3,12]: i=1 swap(0,1)->[1,0,0,3,12]; i=3 swap(1,3)->[1,3,0,0,12]; i=4 swap(2,4)->[1,3,12,0,0].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'remove-duplicates-sorted',
        title: 'Remove Duplicates from Sorted Array',
        difficulty: 'Easy',
        tags: ['Arrays', 'Two Pointers'],
        statement: 'Given a non-decreasing sorted array nums, remove duplicates in-place and return the count of unique elements.',
        inputFormat: 'Sorted integer array nums.',
        outputFormat: 'Integer count k of unique elements.',
        constraints: ['1 <= nums.length <= 3 * 10^4'],
        samples: [
            { input: 'nums = [1,1,2]', output: '2', explanation: 'Unique elements are [1, 2], count = 2.', jsArgs: [[1, 1, 2]] },
            { input: 'nums = [0,0,1,1,1,2,2,3,3,4]', output: '5', explanation: 'Unique elements are [0,1,2,3,4], count = 5.', jsArgs: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]] },
        ],
        hints: [
            'Because the array is sorted, equal elements are always contiguous.',
            'Keep pointer write = 1; compare nums[i] with nums[write - 1].',
            'Whenever nums[i] differs, write it to nums[write++] and return write.',
        ],
        fnName: 'removeDuplicates',
        jsParams: 'nums',
        jsSolution: `function removeDuplicates(nums) {
  if (nums.length === 0) return 0;
  let write = 1;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[write - 1]) {
      nums[write++] = nums[i];
    }
  }
  return write;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int removeDuplicates(vector<int>& nums) {
    if (nums.empty()) return 0;
    int w = 1;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] != nums[w - 1]) nums[w++] = nums[i];
    }
    return w;
}

int main() {
    vector<int> a = {0,0,1,1,1,2,2,3,3,4};
    cout << removeDuplicates(a) << "\\n";
    return 0;
}`,
        explanation: 'Two pointers filter adjacent duplicates in a single O(n) scan with O(1) extra memory.',
        dryRun: '[1,1,2]: write=1; i=1 (1==1 skip); i=2 (2!=1 -> nums[1]=2, write=2) -> returns 2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-missing-number',
        title: 'Find Missing Number in 0..N',
        difficulty: 'Easy',
        tags: ['Arrays', 'Math', 'Bit Manipulation'],
        statement: 'Given an array nums containing n distinct numbers in the range [0, n], return the single number in the range that is missing from the array.',
        inputFormat: 'Integer array nums of length n.',
        outputFormat: 'The missing integer in [0, n].',
        constraints: ['1 <= n <= 10^4', 'All numbers in nums are unique'],
        samples: [
            { input: 'nums = [3,0,1]', output: '2', explanation: 'Range is [0..3]; 2 is missing.', jsArgs: [[3, 0, 1]] },
            { input: 'nums = [9,6,4,2,3,5,7,0,1]', output: '8', explanation: 'Range is [0..9]; 8 is missing.', jsArgs: [[9, 6, 4, 2, 3, 5, 7, 0, 1]] },
        ],
        hints: [
            'Sum of 0..n is n * (n + 1) / 2.',
            'Subtract the sum of elements present in nums.',
            'Alternatively, XOR all indices 0..n with all elements in nums to avoid overflow.',
        ],
        fnName: 'missingNumber',
        jsParams: 'nums',
        jsSolution: `function missingNumber(nums) {
  let xor = nums.length;
  for (let i = 0; i < nums.length; i++) {
    xor ^= i ^ nums[i];
  }
  return xor;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int missingNumber(const vector<int>& nums) {
    int x = nums.size();
    for (int i = 0; i < (int)nums.size(); i++) x ^= i ^ nums[i];
    return x;
}

int main() {
    cout << missingNumber({3,0,1}) << "\\n";
    return 0;
}`,
        explanation: 'Because a ^ a = 0 and a ^ 0 = a, XORing all indices 0..n with all array elements cancels every present number, leaving only the missing one.',
        dryRun: '[3,0,1]: xor=3 ^ (0^3) ^ (1^0) ^ (2^1) = 2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-duplicate-floyd',
        title: 'Find the Duplicate Number (Floyd’s Cycle)',
        difficulty: 'Medium',
        tags: ['Arrays', 'Floyd Cycle', 'Two Pointers'],
        statement: 'Given an array nums containing n + 1 integers where each integer is in [1, n], return the single repeated number without modifying the array and using O(1) extra space.',
        inputFormat: 'Integer array nums of length n + 1.',
        outputFormat: 'The duplicate integer.',
        constraints: ['1 <= n <= 10^5', '1 <= nums[i] <= n'],
        samples: [
            { input: 'nums = [1,3,4,2,2]', output: '2', explanation: '2 appears twice.', jsArgs: [[1, 3, 4, 2, 2]] },
            { input: 'nums = [3,1,3,4,2]', output: '3', explanation: '3 appears twice.', jsArgs: [[3, 1, 3, 4, 2]] },
        ],
        hints: [
            'View the array as a linked list where node i points to node nums[i].',
            'A duplicate value means two indices point to the same node, forming a cycle.',
            'Use Floyd’s tortoise & hare pointers to intersect inside the cycle, then reset slow to nums[0] and step both by 1 to find the cycle entry.',
        ],
        fnName: 'findDuplicate',
        jsParams: 'nums',
        jsSolution: `function findDuplicate(nums) {
  let slow = nums[0], fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);
  slow = nums[0];
  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[fast];
  }
  return slow;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findDuplicate(const vector<int>& nums) {
    int slow = nums[0], fast = nums[0];
    do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
    slow = nums[0];
    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
    return slow;
}

int main() {
    cout << findDuplicate({1,3,4,2,2}) << "\\n";
    return 0;
}`,
        explanation: 'Mapping i -> nums[i] turns duplicate detection into cycle-entrance detection, solved in O(n) time and O(1) space.',
        dryRun: '[1,3,4,2,2]: 0->1->3->2->4->2 cycle at 2. Phase 1 meets at 2; phase 2 converges at 2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'majority-element-boyer-moore',
        title: 'Majority Element (Boyer–Moore Voting)',
        difficulty: 'Easy',
        tags: ['Arrays', 'Boyer-Moore', 'Greedy'],
        statement: 'Given an array nums of size n, return the majority element that appears strictly more than floor(n / 2) times.',
        inputFormat: 'Integer array nums guaranteed to have a majority element.',
        outputFormat: 'The majority integer.',
        constraints: ['1 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [3,2,3]', output: '3', explanation: '3 appears twice out of 3 elements.', jsArgs: [[3, 2, 3]] },
            { input: 'nums = [2,2,1,1,1,2,2]', output: '2', explanation: '2 appears 4 times (> 3.5).', jsArgs: [[2, 2, 1, 1, 1, 2, 2]] },
        ],
        hints: [
            'Pairing every majority element with a distinct non-majority element still leaves at least one majority element standing.',
            'Maintain a candidate and a vote count.',
            'When count hits 0, adopt the current value as candidate; increment on match, decrement on mismatch.',
        ],
        fnName: 'majorityElement',
        jsParams: 'nums',
        jsSolution: `function majorityElement(nums) {
  let candidate = 0, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int majorityElement(const vector<int>& nums) {
    int cand = 0, cnt = 0;
    for (int x : nums) {
        if (cnt == 0) cand = x;
        cnt += (x == cand ? 1 : -1);
    }
    return cand;
}

int main() {
    cout << majorityElement({2,2,1,1,1,2,2}) << "\\n";
    return 0;
}`,
        explanation: 'Boyer–Moore voting cancels pairs of distinct values, guaranteeing the true > n/2 majority element survives with a positive count.',
        dryRun: '[2,2,1,1,1,2,2]: cand=2(cnt=2)->1(cnt=1)->1(cnt=0)->cand=1(cnt=1)->2(cnt=0)->cand=2(cnt=1).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'maximum-product-subarray',
        title: 'Maximum Product Subarray',
        difficulty: 'Medium',
        tags: ['Arrays', 'Dynamic Programming'],
        statement: 'Given an integer array nums, find a contiguous subarray that has the largest product, and return that product.',
        inputFormat: 'Non-empty integer array nums.',
        outputFormat: 'Maximum product integer.',
        constraints: ['1 <= nums.length <= 2 * 10^4', '-10 <= nums[i] <= 10'],
        samples: [
            { input: 'nums = [2,3,-2,4]', output: '6', explanation: 'Subarray [2,3] has product 6.', jsArgs: [[2, 3, -2, 4]] },
            { input: 'nums = [-2,0,-1]', output: '0', explanation: 'Subarray [0] gives product 0.', jsArgs: [[-2, 0, -1]] },
        ],
        hints: [
            'A negative number turns the smallest negative product into the largest positive product!',
            'Track both curMax and curMin ending at the current index.',
            'When nums[i] < 0, swap curMax and curMin before multiplying by nums[i].',
        ],
        fnName: 'maxProduct',
        jsParams: 'nums',
        jsSolution: `function maxProduct(nums) {
  let curMax = nums[0], curMin = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) [curMax, curMin] = [curMin, curMax];
    curMax = Math.max(x, curMax * x);
    curMin = Math.min(x, curMin * x);
    best = Math.max(best, curMax);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxProduct(const vector<int>& nums) {
    int cMax = nums[0], cMin = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] < 0) swap(cMax, cMin);
        cMax = max(nums[i], cMax * nums[i]);
        cMin = min(nums[i], cMin * nums[i]);
        best = max(best, cMax);
    }
    return best;
}

int main() {
    cout << maxProduct({2,3,-2,4}) << "\\n";
    return 0;
}`,
        explanation: 'Tracking both maximum and minimum products ending at each position preserves negative parity flips while staying O(1) space.',
        dryRun: '[2,3,-2,4]: (2,2)->(6,3)->(-2,-12)->(4,-48). Best = 6.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'subarray-sum-equals-k',
        title: 'Subarray Sum Equals K',
        difficulty: 'Medium',
        tags: ['Arrays', 'Prefix Sum', 'Hash Map'],
        statement: 'Given an integer array nums and an integer k, return the total number of contiguous subarrays whose sum equals k.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Total count of matching subarrays.',
        constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000'],
        samples: [
            { input: 'nums = [1,1,1], k = 2', output: '2', explanation: 'Subarrays [1,1] at indices 0..1 and 1..2.', jsArgs: [[1, 1, 1], 2] },
            { input: 'nums = [1,2,3], k = 3', output: '2', explanation: '[1,2] and [3] sum to 3.', jsArgs: [[1, 2, 3], 3] },
        ],
        hints: [
            'Sliding window fails when negative numbers exist; use prefix sums instead.',
            'Sum(l..r) = prefix[r] - prefix[l - 1] = k means prefix[l - 1] = prefix[r] - k.',
            'Maintain a frequency map of seen prefix sums seeded with {0: 1}.',
        ],
        fnName: 'subarraySum',
        jsParams: 'nums, k',
        jsSolution: `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += freq.get(sum - k) || 0;
    freq.set(sum, (freq.get(sum) || 0) + 1);
  }
  return count;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int subarraySum(const vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    freq[0] = 1;
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        if (freq.count(sum - k)) count += freq[sum - k];
        freq[sum]++;
    }
    return count;
}

int main() {
    cout << subarraySum({1,2,3}, 3) << "\\n";
    return 0;
}`,
        explanation: 'Counting how many earlier prefix sums equal currentSum - k finds all valid subarrays ending at each index in O(1) amortized time.',
        dryRun: '[1,2,3], k=3: sum=1 (need -2, 0); sum=3 (need 0 -> +1); sum=6 (need 3 -> +1). Total=2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'sort-colors-dutch-flag',
        title: 'Sort Colors (Dutch National Flag)',
        difficulty: 'Medium',
        tags: ['Arrays', 'Three Pointers', 'Partition'],
        statement: 'Given an array nums containing only 0s, 1s, and 2s, sort them in-place in one pass without using a library sort and return the array.',
        inputFormat: 'Array of integers from {0, 1, 2}.',
        outputFormat: 'Sorted array.',
        constraints: ['1 <= nums.length <= 3 * 10^4'],
        samples: [
            { input: 'nums = [2,0,2,1,1,0]', output: '[0,0,1,1,2,2]', explanation: 'Partitioned into 0s, 1s, and 2s.', jsArgs: [[2, 0, 2, 1, 1, 0]] },
            { input: 'nums = [2,0,1]', output: '[0,1,2]', explanation: 'Sorted in one pass.', jsArgs: [[2, 0, 1]] },
        ],
        hints: [
            'Maintain three regions: [0..low-1] = 0s, [low..mid-1] = 1s, [high+1..n-1] = 2s.',
            'Inspect nums[mid]: if 0 swap with low and advance both; if 1 advance mid.',
            'If 2 swap with high and decrement high without advancing mid (since the swapped-in item is uninspected).',
        ],
        fnName: 'sortColors',
        jsParams: 'nums',
        jsSolution: `function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++; mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
  return nums;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

void sortColors(vector<int>& a) {
    int low = 0, mid = 0, high = (int)a.size() - 1;
    while (mid <= high) {
        if (a[mid] == 0) swap(a[low++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[high--]);
    }
}

int main() {
    vector<int> a = {2,0,2,1,1,0};
    sortColors(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Dijkstra’s Dutch National Flag algorithm partitions three distinct keys in a single O(n) pass with O(1) space.',
        dryRun: '[2,0,1]: mid=0(2) swap with high=2 -> [1,0,2], high=1; mid=0(1)->mid=1; mid=1(0) swap with low=0 -> [0,1,2].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'spiral-matrix-traversal',
        title: 'Spiral Matrix Traversal',
        difficulty: 'Medium',
        tags: ['Arrays', 'Matrix', 'Simulation'],
        statement: 'Given an m x n 2D matrix, return all elements of the matrix in clockwise spiral order.',
        inputFormat: '2D array matrix of dimensions m x n.',
        outputFormat: '1D array of elements in spiral order.',
        constraints: ['1 <= m, n <= 100'],
        samples: [
            { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]', explanation: 'Outer perimeter clockwise, then center 5.', jsArgs: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]] },
            { input: 'matrix = [[1,2,3,4],[5,6,7,8]]', output: '[1,2,3,4,8,7,6,5]', explanation: 'Top row right, bottom row left.', jsArgs: [[[1, 2, 3, 4], [5, 6, 7, 8]]] },
        ],
        hints: [
            'Track four shrinking boundaries: top, bottom, left, right.',
            'Traverse top row, right column, then conditionally bottom row and left column.',
            'Always re-check top <= bottom and left <= right before sweeping back to avoid double-visiting single-row/column remainders.',
        ],
        fnName: 'spiralOrder',
        jsParams: 'matrix',
        jsSolution: `function spiralOrder(matrix) {
  const res = [];
  let top = 0, bottom = matrix.length - 1;
  let left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) res.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) res.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) res.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) res.push(matrix[r][left]);
      left++;
    }
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> spiralOrder(const vector<vector<int>>& m) {
    vector<int> res;
    int top = 0, bot = m.size() - 1, left = 0, right = m[0].size() - 1;
    while (top <= bot && left <= right) {
        for (int c = left; c <= right; c++) res.push_back(m[top][c]);
        top++;
        for (int r = top; r <= bot; r++) res.push_back(m[r][right]);
        right--;
        if (top <= bot) { for (int c = right; c >= left; c--) res.push_back(m[bot][c]); bot--; }
        if (left <= right) { for (int r = bot; r >= top; r--) res.push_back(m[r][left]); left++; }
    }
    return res;
}

int main() {
    auto res = spiralOrder({{1,2,3},{4,5,6},{7,8,9}});
    for (int x : res) cout << x << " ";
    return 0;
}`,
        explanation: 'Peeling one perimeter layer per iteration using four boundary pointers visits each cell exactly once.',
        dryRun: '3x3: top(1,2,3), right(6,9), bot(8,7), left(4), inner top(5) -> [1,2,3,6,9,8,7,4,5].',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'next-permutation',
        title: 'Next Lexicographical Permutation',
        difficulty: 'Medium',
        tags: ['Arrays', 'Two Pointers', 'Combinatorics'],
        statement: 'Rearrange an integer array nums into its lexicographically next greater permutation in-place. If it is the largest permutation, rearrange it into the lowest (ascending) order and return it.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Next permutation array.',
        constraints: ['1 <= nums.length <= 100'],
        samples: [
            { input: 'nums = [1,2,3]', output: '[1,3,2]', explanation: 'Next permutation after [1,2,3] is [1,3,2].', jsArgs: [[1, 2, 3]] },
            { input: 'nums = [3,2,1]', output: '[1,2,3]', explanation: 'Wraps around to ascending order.', jsArgs: [[3, 2, 1]] },
        ],
        hints: [
            'Scan right-to-left for the first index i where nums[i] < nums[i + 1] (the pivot).',
            'If a pivot exists, swap nums[i] with the smallest element to its right that is strictly greater than nums[i].',
            'Reverse the suffix starting at i + 1 so it becomes lexicographically smallest.',
        ],
        fnName: 'nextPermutation',
        jsParams: 'nums',
        jsSolution: `function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  let l = i + 1, r = nums.length - 1;
  while (l < r) {
    [nums[l], nums[r]] = [nums[r], nums[l]];
    l++; r--;
  }
  return nums;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void nextPermutation(vector<int>& a) {
    int i = (int)a.size() - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i >= 0) {
        int j = (int)a.size() - 1;
        while (a[j] <= a[i]) j--;
        swap(a[i], a[j]);
    }
    reverse(a.begin() + i + 1, a.end());
}

int main() {
    vector<int> a = {1,2,3};
    nextPermutation(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Finding the rightmost ascending step, minimally bumping it, and reversing the descending tail produces the immediate lexicographical successor.',
        dryRun: '[1,3,2]: pivot i=0(1), swap with j=2(2)->[2,3,1], reverse suffix [3,1]->[2,1,3].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'rotate-image-90',
        title: 'Rotate Square Matrix 90° Clockwise',
        difficulty: 'Medium',
        tags: ['Arrays', 'Matrix', 'In-Place'],
        statement: 'Given an n x n 2D matrix, rotate the matrix by 90 degrees clockwise in-place and return the rotated matrix.',
        inputFormat: 'Square n x n integer matrix.',
        outputFormat: 'Matrix rotated 90 degrees clockwise.',
        constraints: ['1 <= n <= 100'],
        samples: [
            { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '[[7,4,1],[8,5,2],[9,6,3]]', explanation: 'Rows become reversed columns.', jsArgs: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]] },
            { input: 'matrix = [[1,2],[3,4]]', output: '[[3,1],[4,2]]', explanation: 'Rotated clockwise by 90°.', jsArgs: [[[1, 2], [3, 4]]] },
        ],
        hints: [
            'A 90° clockwise rotation decomposes into two simple reflections.',
            'First transpose the matrix across its main diagonal: swap matrix[r][c] with matrix[c][r] for c > r.',
            'Then reverse every row in-place.',
        ],
        fnName: 'rotateMatrix',
        jsParams: 'matrix',
        jsSolution: `function rotateMatrix(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
    }
  }
  for (let r = 0; r < n; r++) matrix[r].reverse();
  return matrix;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void rotateMatrix(vector<vector<int>>& m) {
    int n = m.size();
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++) swap(m[r][c], m[c][r]);
    for (int r = 0; r < n; r++) reverse(m[r].begin(), m[r].end());
}

int main() {
    vector<vector<int>> m = {{1,2},{3,4}};
    rotateMatrix(m);
    cout << m[0][0] << " " << m[0][1] << "\\n";
    return 0;
}`,
        explanation: 'Transpose maps (r, c) -> (c, r), and horizontal row reversal maps (c, r) -> (c, n - 1 - r), which is the exact 90° clockwise rotation transform.',
        dryRun: '[[1,2],[3,4]] -> transpose [[1,3],[2,4]] -> reverse rows [[3,1],[4,2]].',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'longest-subarray-sum-zero',
        title: 'Longest Subarray with Zero Sum',
        difficulty: 'Medium',
        tags: ['Arrays', 'Prefix Sum', 'Hash Map'],
        statement: 'Given an integer array nums (containing positive, negative, and zero values), return the length of the longest contiguous subarray whose sum is 0.',
        inputFormat: 'An integer array nums.',
        outputFormat: 'Length of the longest zero-sum subarray.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [15,-2,2,-8,1,7,10,23]', output: '5', explanation: 'Subarray [-2,2,-8,1,7] sums to 0 and has length 5.', jsArgs: [[15, -2, 2, -8, 1, 7, 10, 23]] },
            { input: 'nums = [1,2,-3,3]', output: '3', explanation: '[1,2,-3] sums to 0 with length 3.', jsArgs: [[1, 2, -3, 3]] },
        ],
        hints: [
            'If prefixSum at index i equals prefixSum at an earlier index j, the subarray (j+1 .. i) sums to 0.',
            'To maximize length, only store the FIRST index where each prefixSum was seen.',
            'Seed the map with prefixSum 0 at index -1.',
        ],
        fnName: 'longestZeroSumSubarray',
        jsParams: 'nums',
        jsSolution: `function longestZeroSumSubarray(nums) {
  const firstSeen = new Map([[0, -1]]);
  let sum = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (firstSeen.has(sum)) {
      best = Math.max(best, i - firstSeen.get(sum));
    } else {
      firstSeen.set(sum, i);
    }
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

int longestZeroSumSubarray(const vector<int>& nums) {
    unordered_map<long long, int> firstSeen;
    firstSeen[0] = -1;
    long long sum = 0;
    int best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        sum += nums[i];
        if (firstSeen.count(sum)) best = max(best, i - firstSeen[sum]);
        else firstSeen[sum] = i;
    }
    return best;
}

int main() {
    cout << longestZeroSumSubarray({15,-2,2,-8,1,7,10,23}) << "\\n";
    return 0;
}`,
        explanation: 'Recording only the earliest occurrence of every prefix sum maximizes the span whenever the same prefix sum recurs.',
        dryRun: '[1,2,-3,3]: map={0:-1}; i=0 sum=1; i=1 sum=3; i=2 sum=0 -> len 2-(-1)=3; i=3 sum=3 -> len 3-1=2. Best=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'maximum-consecutive-ones',
        title: 'Maximum Consecutive Ones',
        difficulty: 'Easy',
        tags: ['Arrays', 'Sliding Window'],
        statement: 'Given a binary array nums containing only 0s and 1s, return the maximum number of consecutive 1s in the array.',
        inputFormat: 'Binary array nums.',
        outputFormat: 'Maximum length of consecutive 1s.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [1,1,0,1,1,1]', output: '3', explanation: 'Last three elements are consecutive 1s.', jsArgs: [[1, 1, 0, 1, 1, 1]] },
            { input: 'nums = [1,0,1,1,0,1]', output: '2', explanation: 'Longest run of 1s has length 2.', jsArgs: [[1, 0, 1, 1, 0, 1]] },
        ],
        hints: [
            'Track a counter for the current streak of 1s.',
            'Reset the streak to 0 whenever you hit a 0.',
            'Update best = Math.max(best, streak) at every 1.',
        ],
        fnName: 'findMaxConsecutiveOnes',
        jsParams: 'nums',
        jsSolution: `function findMaxConsecutiveOnes(nums) {
  let cur = 0, best = 0;
  for (const x of nums) {
    cur = x === 1 ? cur + 1 : 0;
    if (cur > best) best = cur;
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findMaxConsecutiveOnes(const vector<int>& nums) {
    int cur = 0, best = 0;
    for (int x : nums) {
        cur = (x == 1) ? cur + 1 : 0;
        best = max(best, cur);
    }
    return best;
}

int main() {
    cout << findMaxConsecutiveOnes({1,1,0,1,1,1}) << "\\n";
    return 0;
}`,
        explanation: 'A single linear scan resets the active streak on zeros and records the peak run length in O(1) space.',
        dryRun: '[1,1,0,1,1,1]: cur=1,2,0,1,2,3 -> best=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const ARRAYS_PROBLEMS = buildTopicProblems('arrays', 'Arrays', 9, SEEDS);
