import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'binary-search-classic',
        title: 'Binary Search',
        difficulty: 'Easy',
        tags: ['Binary Search', 'Divide & Conquer'],
        statement: 'Given a strictly ascending integer array nums and an integer target, return the index of target if present, or -1 otherwise in O(log n) time.',
        inputFormat: 'Sorted array nums and integer target.',
        outputFormat: 'Index of target or -1.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: '9 is at index 4.', jsArgs: [[-1, 0, 3, 5, 9, 12], 9] },
            { input: 'nums = [-1,0,3,5,9,12], target = 2', output: '-1', explanation: '2 is not in nums.', jsArgs: [[-1, 0, 3, 5, 9, 12], 2] },
        ],
        hints: [
            'Set low = 0 and high = nums.length - 1.',
            'Compute mid = low + Math.floor((high - low) / 2) to prevent overflow.',
            'Discard half the range at every comparison.',
        ],
        fnName: 'binarySearch',
        jsParams: 'nums, target',
        jsSolution: `function binarySearch(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == target) return m;
        if (a[m] < target) l = m + 1; else r = m - 1;
    }
    return -1;
}

int main() {
    cout << binarySearch({-1,0,3,5,9,12}, 9) << "\\n";
    return 0;
}`,
        explanation: 'Halving the search interval on each comparison locates target or proves absence in O(log n) steps.',
        dryRun: '[-1,0,3,5,9,12], target=9: mid=2(3<9)->l=3; mid=4(9==9)->4.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'first-last-position-sorted',
        title: 'First and Last Position in Sorted Array',
        difficulty: 'Medium',
        tags: ['Binary Search', 'Lower/Upper Bound'],
        statement: 'Given a sorted array nums and a target value, find the starting and ending index of target. If not found, return [-1, -1].',
        inputFormat: 'Sorted integer array nums and integer target.',
        outputFormat: '2-element array [firstIndex, lastIndex].',
        constraints: ['0 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [5,7,7,8,8,10], target = 8', output: '[3,4]', explanation: '8 appears at indices 3 and 4.', jsArgs: [[5, 7, 7, 8, 8, 10], 8] },
            { input: 'nums = [5,7,7,8,8,10], target = 6', output: '[-1,-1]', explanation: '6 is absent.', jsArgs: [[5, 7, 7, 8, 8, 10], 6] },
        ],
        hints: [
            'Run two separate binary searches: one biased left (lower bound), one biased right (upper bound).',
            'When nums[mid] === target in the left search, record ans = mid and continue searching left (r = mid - 1).',
            'In the right search, record ans = mid and continue searching right (l = mid + 1).',
        ],
        fnName: 'searchRange',
        jsParams: 'nums, target',
        jsSolution: `function searchRange(nums, target) {
  const find = (leftBias) => {
    let l = 0, r = nums.length - 1, ans = -1;
    while (l <= r) {
      const m = l + ((r - l) >> 1);
      if (nums[m] === target) {
        ans = m;
        if (leftBias) r = m - 1;
        else l = m + 1;
      } else if (nums[m] < target) l = m + 1;
      else r = m - 1;
    }
    return ans;
  };
  return [find(true), find(false)];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

vector<int> searchRange(const vector<int>& a, int t) {
    auto it1 = lower_bound(a.begin(), a.end(), t);
    if (it1 == a.end() || *it1 != t) return {-1, -1};
    auto it2 = upper_bound(a.begin(), a.end(), t) - 1;
    return {(int)(it1 - a.begin()), (int)(it2 - a.begin())};
}

int main() {
    auto r = searchRange({5,7,7,8,8,10}, 8);
    cout << "[" << r[0] << "," << r[1] << "]\\n";
    return 0;
}`,
        explanation: 'Two boundary-biased binary searches locate both endpoints of a duplicate block in O(log n) time.',
        dryRun: '[5,7,7,8,8,10], target=8: left search finds 3, right search finds 4 -> [3,4].',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'search-rotated-sorted-array',
        title: 'Search in Rotated Sorted Array',
        difficulty: 'Medium',
        tags: ['Binary Search', 'Arrays'],
        statement: 'An ascending array of distinct integers was rotated at an unknown pivot. Given nums and target, return the index of target or -1 in O(log n) time.',
        inputFormat: 'Rotated distinct sorted array nums and integer target.',
        outputFormat: 'Index of target or -1.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4', explanation: '0 is at index 4.', jsArgs: [[4, 5, 6, 7, 0, 1, 2], 0] },
            { input: 'nums = [4,5,6,7,0,1,2], target = 3', output: '-1', explanation: '3 is not present.', jsArgs: [[4, 5, 6, 7, 0, 1, 2], 3] },
        ],
        hints: [
            'At every midpoint mid, at least ONE of the two halves [l..mid] or [mid..r] is strictly sorted.',
            'Check if nums[l] <= nums[mid] to identify which half is sorted.',
            'Check if target lies inside the sorted half’s range to decide which side to discard.',
        ],
        fnName: 'searchRotated',
        jsParams: 'nums, target',
        jsSolution: `function searchRotated(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const m = l + ((r - l) >> 1);
    if (nums[m] === target) return m;
    if (nums[l] <= nums[m]) {
      if (target >= nums[l] && target < nums[m]) r = m - 1;
      else l = m + 1;
    } else {
      if (target > nums[m] && target <= nums[r]) l = m + 1;
      else r = m - 1;
    }
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int searchRotated(const vector<int>& a, int t) {
    int l = 0, r = (int)a.size() - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == t) return m;
        if (a[l] <= a[m]) {
            if (t >= a[l] && t < a[m]) r = m - 1; else l = m + 1;
        } else {
            if (t > a[m] && t <= a[r]) l = m + 1; else r = m - 1;
        }
    }
    return -1;
}

int main() {
    cout << searchRotated({4,5,6,7,0,1,2}, 0) << "\\n";
    return 0;
}`,
        explanation: 'Identifying the sorted half at every split preserves logarithmic elimination despite the rotation pivot.',
        dryRun: '[4,5,6,7,0,1,2], t=0: mid=3(7), left [4..7] sorted, 0 not in [4..7] -> l=4; mid=5(1)->r=4; mid=4(0)->4.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-minimum-rotated-sorted',
        title: 'Find Minimum in Rotated Sorted Array',
        difficulty: 'Medium',
        tags: ['Binary Search', 'Arrays'],
        statement: 'Given a rotated ascending array of unique elements nums, return the minimum element in O(log n) time.',
        inputFormat: 'Rotated sorted array nums.',
        outputFormat: 'Minimum integer value.',
        constraints: ['1 <= nums.length <= 5000'],
        samples: [
            { input: 'nums = [3,4,5,1,2]', output: '1', explanation: 'Minimum element is 1.', jsArgs: [[3, 4, 5, 1, 2]] },
            { input: 'nums = [4,5,6,7,0,1,2]', output: '0', explanation: 'Minimum element is 0.', jsArgs: [[4, 5, 6, 7, 0, 1, 2]] },
        ],
        hints: [
            'Compare nums[mid] with nums[r].',
            'If nums[mid] > nums[r], the pivot (minimum) must lie strictly to the right (l = mid + 1).',
            'Otherwise the minimum is at mid or to its left (r = mid).',
        ],
        fnName: 'findMinRotated',
        jsParams: 'nums',
        jsSolution: `function findMinRotated(nums) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const m = l + ((r - l) >> 1);
    if (nums[m] > nums[r]) l = m + 1;
    else r = m;
  }
  return nums[l];
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findMinRotated(const vector<int>& a) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int m = l + (r - l) / 2;
        if (a[m] > a[r]) l = m + 1; else r = m;
    }
    return a[l];
}

int main() {
    cout << findMinRotated({3,4,5,1,2}) << "\\n";
    return 0;
}`,
        explanation: 'Comparing against the right endpoint cleanly partitions the unsorted drop-off side from the ascending side.',
        dryRun: '[3,4,5,1,2]: m=2(5>2)->l=3; m=3(1<=2)->r=3 -> returns nums[3]=1.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-peak-element',
        title: 'Find Peak Element',
        difficulty: 'Medium',
        tags: ['Binary Search', 'Arrays'],
        statement: 'A peak element is strictly greater than its neighbors. Given an array nums where nums[i] != nums[i+1], return the index of any peak element in O(log n) time.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Index of a peak element.',
        constraints: ['1 <= nums.length <= 10^4'],
        samples: [
            { input: 'nums = [1,2,3,1]', output: '2', explanation: 'nums[2] = 3 is greater than both 2 and 1.', jsArgs: [[1, 2, 3, 1]] },
            { input: 'nums = [1,2,1,3,5,6,4]', output: '5', explanation: 'Index 5 (value 6) is a valid peak.', jsArgs: [[1, 2, 1, 3, 5, 6, 4]] },
        ],
        hints: [
            'Always walk uphill!',
            'Compare nums[mid] with nums[mid + 1].',
            'If nums[mid] < nums[mid + 1], a peak is guaranteed to exist on the right side (l = mid + 1); else on the left including mid (r = mid).',
        ],
        fnName: 'findPeakElement',
        jsParams: 'nums',
        jsSolution: `function findPeakElement(nums) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const m = l + ((r - l) >> 1);
    if (nums[m] < nums[m + 1]) l = m + 1;
    else r = m;
  }
  return l;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findPeakElement(const vector<int>& a) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int m = l + (r - l) / 2;
        if (a[m] < a[m + 1]) l = m + 1; else r = m;
    }
    return l;
}

int main() {
    cout << findPeakElement({1,2,3,1}) << "\\n";
    return 0;
}`,
        explanation: 'Because virtual boundaries at -1 and n are -infinity, following an ascending slope guarantees reaching a local maximum.',
        dryRun: '[1,2,3,1]: m=1(2<3)->l=2; m=2(3>1)->r=2 -> returns 2.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'koko-eating-bananas',
        title: 'Koko Eating Bananas (Binary Search on Answer)',
        difficulty: 'Medium',
        tags: ['Binary Search on Answer', 'Greedy'],
        statement: 'Given piles of bananas and h total hours, Koko eats at speed k bananas/hour (taking ceil(pile / k) hours per pile). Return the minimum integer k so she finishes within h hours.',
        inputFormat: 'Integer array piles and integer h.',
        outputFormat: 'Minimum integer eating speed k.',
        constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9'],
        samples: [
            { input: 'piles = [3,6,7,11], h = 8', output: '4', explanation: 'At k=4: ceil(3/4)+ceil(6/4)+ceil(7/4)+ceil(11/4) = 1+2+2+3 = 8.', jsArgs: [[3, 6, 7, 11], 8] },
            { input: 'piles = [30,11,23,4,20], h = 5', output: '30', explanation: 'Only 5 hours for 5 piles, so speed must equal max pile 30.', jsArgs: [[30, 11, 23, 4, 20], 5] },
        ],
        hints: [
            'Feasibility is monotonic: if speed k works, every speed > k also works.',
            'Binary search k over [1, max(piles)].',
            'For candidate mid, compute total hours = sum(Math.ceil(p / mid)) and shrink right if hours <= h.',
        ],
        fnName: 'minEatingSpeed',
        jsParams: 'piles, h',
        jsSolution: `function minEatingSpeed(piles, h) {
  let l = 1, r = Math.max(...piles);
  while (l < r) {
    const m = l + ((r - l) >> 1);
    let hrs = 0;
    for (const p of piles) hrs += Math.ceil(p / m);
    if (hrs <= h) r = m;
    else l = m + 1;
  }
  return l;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int minEatingSpeed(const vector<int>& piles, int h) {
    int l = 1, r = *max_element(piles.begin(), piles.end());
    while (l < r) {
        int m = l + (r - l) / 2;
        long long hrs = 0;
        for (int p : piles) hrs += (p + m - 1) / m;
        if (hrs <= h) r = m; else l = m + 1;
    }
    return l;
}

int main() {
    cout << minEatingSpeed({3,6,7,11}, 8) << "\\n";
    return 0;
}`,
        explanation: 'Binary searching the monotonic answer space [1..maxPile] evaluates feasibility in O(n) per probe for O(n log M) total time.',
        dryRun: '[3,6,7,11], h=8: l=1,r=11 -> m=6 (hrs=6<=8)->r=6 -> m=3 (hrs=10>8)->l=4 -> m=5(hrs=8)->r=5 -> m=4(hrs=8)->r=4.',
        timeComplexity: 'O(n log maxPile)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'allocate-minimum-pages',
        title: 'Allocate Minimum Book Pages',
        difficulty: 'Hard',
        tags: ['Binary Search on Answer', 'Partitioning'],
        statement: 'Given an array pages where pages[i] is the page count of book i, and m students, allocate contiguous books to every student so that the maximum pages assigned to any student is minimized. Return -1 if m > pages.length.',
        inputFormat: 'Integer array pages and integer m.',
        outputFormat: 'Minimized maximum page allocation or -1.',
        constraints: ['1 <= pages.length <= 10^5', '1 <= m <= 10^5'],
        samples: [
            { input: 'pages = [12,34,67,90], m = 2', output: '113', explanation: 'Split as [12,34,67]=113 and [90]=90; max is 113.', jsArgs: [[12, 34, 67, 90], 2] },
            { input: 'pages = [10,20,30,40], m = 2', output: '60', explanation: '[10,20,30]=60 and [40]=40.', jsArgs: [[10, 20, 30, 40], 2] },
        ],
        hints: [
            'The answer must be at least max(pages) and at most sum(pages).',
            'Given a cap limit, greedily pack books into the current student until adding the next book exceeds limit.',
            'If studentsNeeded <= m, limit is feasible and we search lower (r = mid).',
        ],
        fnName: 'allocatePages',
        jsParams: 'pages, m',
        jsSolution: `function allocatePages(pages, m) {
  if (m > pages.length) return -1;
  let l = Math.max(...pages);
  let r = pages.reduce((a, b) => a + b, 0);
  while (l < r) {
    const mid = l + Math.floor((r - l) / 2);
    let students = 1, cur = 0;
    for (const p of pages) {
      if (cur + p > mid) {
        students++;
        cur = p;
      } else {
        cur += p;
      }
    }
    if (students <= m) r = mid;
    else l = mid + 1;
  }
  return l;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>
using namespace std;

int allocatePages(const vector<int>& pages, int m) {
    if (m > (int)pages.size()) return -1;
    int l = *max_element(pages.begin(), pages.end());
    int r = accumulate(pages.begin(), pages.end(), 0);
    while (l < r) {
        int mid = l + (r - l) / 2, students = 1, cur = 0;
        for (int p : pages) {
            if (cur + p > mid) { students++; cur = p; }
            else cur += p;
        }
        if (students <= m) r = mid; else l = mid + 1;
    }
    return l;
}

int main() {
    cout << allocatePages({12,34,67,90}, 2) << "\\n";
    return 0;
}`,
        explanation: 'Binary search on the maximum load threshold combined with a greedy linear partition check finds the exact minimax split.',
        dryRun: '[12,34,67,90], m=2: range [90,203] converges to 113 ([12+34+67] and [90]).',
        timeComplexity: 'O(n log sum)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'median-two-sorted-arrays',
        title: 'Median of Two Sorted Arrays',
        difficulty: 'Hard',
        tags: ['Binary Search', 'Divide & Conquer'],
        statement: 'Given two sorted arrays nums1 and nums2 of sizes m and n, return the median of the two sorted arrays in O(log(min(m, n))) time.',
        inputFormat: 'Two sorted integer arrays nums1 and nums2.',
        outputFormat: 'Median as a number.',
        constraints: ['0 <= m, n <= 10^4', 'm + n >= 1'],
        samples: [
            { input: 'nums1 = [1,3], nums2 = [2]', output: '2', explanation: 'Merged [1,2,3] has median 2.', jsArgs: [[1, 3], [2]] },
            { input: 'nums1 = [1,2], nums2 = [3,4]', output: '2.5', explanation: 'Merged [1,2,3,4] has median (2+3)/2 = 2.5.', jsArgs: [[1, 2], [3, 4]] },
        ],
        hints: [
            'Always binary search the shorter array so the partition index in the longer array is valid.',
            'Partition both arrays so the left half has floor((m + n + 1) / 2) elements.',
            'Valid partition satisfies maxLeftA <= minRightB and maxLeftB <= minRightA.',
        ],
        fnName: 'findMedianSortedArrays',
        jsParams: 'nums1, nums2',
        jsSolution: `function findMedianSortedArrays(nums1, nums2) {
  let A = nums1, B = nums2;
  if (A.length > B.length) [A, B] = [B, A];
  const m = A.length, n = B.length, half = Math.floor((m + n + 1) / 2);
  let l = 0, r = m;
  while (l <= r) {
    const i = (l + r) >> 1;
    const j = half - i;
    const aL = i > 0 ? A[i - 1] : -Infinity;
    const aR = i < m ? A[i] : Infinity;
    const bL = j > 0 ? B[j - 1] : -Infinity;
    const bR = j < n ? B[j] : Infinity;
    if (aL <= bR && bL <= aR) {
      if ((m + n) % 2 === 1) return Math.max(aL, bL);
      return (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
    } else if (aL > bR) r = i - 1;
    else l = i + 1;
  }
  return 0;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <climits>
#include <algorithm>
using namespace std;

double findMedianSortedArrays(const vector<int>& nums1, const vector<int>& nums2) {
    const auto& A = nums1.size() <= nums2.size() ? nums1 : nums2;
    const auto& B = nums1.size() <= nums2.size() ? nums2 : nums1;
    int m = A.size(), n = B.size(), half = (m + n + 1) / 2;
    int l = 0, r = m;
    while (l <= r) {
        int i = (l + r) / 2, j = half - i;
        int aL = i > 0 ? A[i - 1] : INT_MIN, aR = i < m ? A[i] : INT_MAX;
        int bL = j > 0 ? B[j - 1] : INT_MIN, bR = j < n ? B[j] : INT_MAX;
        if (aL <= bR && bL <= aR) {
            if ((m + n) % 2) return max(aL, bL);
            return (max(aL, bL) + min(aR, bR)) / 2.0;
        }
        if (aL > bR) r = i - 1; else l = i + 1;
    }
    return 0.0;
}

int main() {
    cout << findMedianSortedArrays({1,2}, {3,4}) << "\\n";
    return 0;
}`,
        explanation: 'Binary searching the cut point in the smaller array finds the exact median split without merging either array.',
        dryRun: 'A=[1,2], B=[3,4]: half=2, i=2, j=0 -> aL=2<=bR=3, bL=-inf<=aR=inf -> (2+3)/2 = 2.5.',
        timeComplexity: 'O(log min(m, n))',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'merge-sort-implementation',
        title: 'Implement Merge Sort',
        difficulty: 'Medium',
        tags: ['Sorting', 'Divide & Conquer', 'Stable Sort'],
        statement: 'Sort an integer array nums in ascending order using Merge Sort (guaranteeing O(n log n) worst-case time) and return the sorted array.',
        inputFormat: 'Unsorted integer array nums.',
        outputFormat: 'Ascending sorted array.',
        constraints: ['0 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [5,2,3,1]', output: '[1,2,3,5]', explanation: 'Sorted via recursive split and merge.', jsArgs: [[5, 2, 3, 1]] },
            { input: 'nums = [10,-1,2,5,0,6,4,-5]', output: '[-5,-1,0,2,4,5,6,10]', explanation: 'Handles negatives and zero.', jsArgs: [[10, -1, 2, 5, 0, 6, 4, -5]] },
        ],
        hints: [
            'Base case: arrays of length <= 1 are already sorted.',
            'Split at mid = Math.floor(arr.length / 2) and recursively sort both halves.',
            'Merge the two sorted halves using two pointers in linear time.',
        ],
        fnName: 'mergeSort',
        jsParams: 'nums',
        jsSolution: `function mergeSort(nums) {
  if (nums.length <= 1) return nums;
  const mid = nums.length >> 1;
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  while (i < left.length) out.push(left[i++]);
  while (j < right.length) out.push(right[j++]);
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    vector<int> tmp;
    int i = l, j = m + 1;
    while (i <= m && j <= r) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
    while (i <= m) tmp.push_back(a[i++]);
    while (j <= r) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); k++) a[l + k] = tmp[k];
}

int main() {
    vector<int> a = {5,2,3,1};
    mergeSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Merge Sort guarantees O(n log n) time regardless of input order and maintains stability (equal elements preserve original order).',
        dryRun: '[5,2,3,1] -> [5,2],[3,1] -> [2,5],[1,3] -> merge -> [1,2,3,5].',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'quicksort-lomuto',
        title: 'Implement Quick Sort',
        difficulty: 'Medium',
        tags: ['Sorting', 'Divide & Conquer', 'Partition'],
        statement: 'Sort an integer array nums in ascending order in-place using Quick Sort with Lomuto partitioning and return the array.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Sorted array.',
        constraints: ['0 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [8,3,1,7,0,10,2]', output: '[0,1,2,3,7,8,10]', explanation: 'In-place Quick Sort.', jsArgs: [[8, 3, 1, 7, 0, 10, 2]] },
            { input: 'nums = [3,3,1,2]', output: '[1,2,3,3]', explanation: 'Duplicates handled cleanly.', jsArgs: [[3, 3, 1, 2]] },
        ],
        hints: [
            'Choose the middle element as pivot and swap it to the end to avoid O(n^2) on already-sorted inputs.',
            'Partition elements <= pivot to the left of store index i.',
            'Place pivot at i and recursively sort [l, i - 1] and [i + 1, r].',
        ],
        fnName: 'quickSort',
        jsParams: 'nums',
        jsSolution: `function quickSort(nums) {
  const sort = (l, r) => {
    if (l >= r) return;
    const mid = (l + r) >> 1;
    [nums[mid], nums[r]] = [nums[r], nums[mid]];
    const pivot = nums[r];
    let i = l;
    for (let j = l; j < r; j++) {
      if (nums[j] <= pivot) {
        [nums[i], nums[j]] = [nums[j], nums[i]];
        i++;
      }
    }
    [nums[i], nums[r]] = [nums[r], nums[i]];
    sort(l, i - 1);
    sort(i + 1, r);
  };
  sort(0, nums.length - 1);
  return nums;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;

void quickSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    swap(a[(l + r) / 2], a[r]);
    int pivot = a[r], i = l;
    for (int j = l; j < r; j++) if (a[j] <= pivot) swap(a[i++], a[j]);
    swap(a[i], a[r]);
    quickSort(a, l, i - 1);
    quickSort(a, i + 1, r);
}

int main() {
    vector<int> a = {8,3,1,7,0,10,2};
    quickSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";
    return 0;
}`,
        explanation: 'Quick Sort partitions elements in-place around a pivot, achieving O(n log n) average runtime and O(log n) stack space.',
        dryRun: '[8,3,1,7,0,10,2]: pivot 7 partitions <=7 left, >7 right, then recurses on each half.',
        timeComplexity: 'O(n log n) avg',
        spaceComplexity: 'O(log n)',
    },
    {
        id: 'count-inversions',
        title: 'Count Inversions in an Array',
        difficulty: 'Hard',
        tags: ['Sorting', 'Merge Sort', 'Divide & Conquer'],
        statement: 'Given an integer array nums, return the number of inversions: pairs (i, j) such that i < j and nums[i] > nums[j].',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Total inversion count.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [2,4,1,3,5]', output: '3', explanation: 'Inversions: (2,1), (4,1), (4,3).', jsArgs: [[2, 4, 1, 3, 5]] },
            { input: 'nums = [5,4,3,2,1]', output: '10', explanation: 'Every pair is inverted: 5*4/2 = 10.', jsArgs: [[5, 4, 3, 2, 1]] },
        ],
        hints: [
            'An inversion occurs whenever an element from the right half is placed before remaining elements in the left half during Merge Sort.',
            'Since the left half [i..mid] is sorted, if right[j] < left[i], then right[j] is smaller than ALL (left.length - i) remaining elements in left.',
            'Accumulate count += left.length - i during the merge step.',
        ],
        fnName: 'countInversions',
        jsParams: 'nums',
        jsSolution: `function countInversions(nums) {
  let inv = 0;
  const sort = (arr) => {
    if (arr.length <= 1) return arr;
    const mid = arr.length >> 1;
    const L = sort(arr.slice(0, mid));
    const R = sort(arr.slice(mid));
    const merged = [];
    let i = 0, j = 0;
    while (i < L.length && j < R.length) {
      if (L[i] <= R[j]) merged.push(L[i++]);
      else {
        inv += L.length - i;
        merged.push(R[j++]);
      }
    }
    while (i < L.length) merged.push(L[i++]);
    while (j < R.length) merged.push(R[j++]);
    return merged;
  };
  sort(nums);
  return inv;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

long long mergeCount(vector<int>& a, int l, int r) {
    if (l >= r) return 0;
    int m = l + (r - l) / 2;
    long long cnt = mergeCount(a, l, m) + mergeCount(a, m + 1, r);
    vector<int> tmp;
    int i = l, j = m + 1;
    while (i <= m && j <= r) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else { cnt += (m - i + 1); tmp.push_back(a[j++]); }
    }
    while (i <= m) tmp.push_back(a[i++]);
    while (j <= r) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); k++) a[l + k] = tmp[k];
    return cnt;
}

int main() {
    vector<int> a = {2,4,1,3,5};
    cout << mergeCount(a, 0, a.size() - 1) << "\\n";
    return 0;
}`,
        explanation: 'Augmenting Merge Sort’s merge step counts cross-half inversions in O(1) per right-side pick, dropping complexity from O(n^2) to O(n log n).',
        dryRun: '[2,4] & [1,3,5]: 1<2 (+2 for 2,4), 2<3, 3<4 (+1 for 4) -> total 3.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'kth-largest-quickselect',
        title: 'Kth Largest Element (Quickselect)',
        difficulty: 'Medium',
        tags: ['Quickselect', 'Sorting', 'Divide & Conquer'],
        statement: 'Given an integer array nums and an integer k, return the kth largest element in the array (1-indexed, not necessarily distinct).',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'The kth largest integer.',
        constraints: ['1 <= k <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [3,2,1,5,6,4], k = 2', output: '5', explanation: 'Sorted descending: [6,5,4,3,2,1]; 2nd largest is 5.', jsArgs: [[3, 2, 1, 5, 6, 4], 2] },
            { input: 'nums = [3,2,3,1,2,4,5,5,6], k = 4', output: '4', explanation: '4th largest is 4.', jsArgs: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4] },
        ],
        hints: [
            'The kth largest element sits at index target = n - k in the ascending sorted array.',
            'Use Quickselect partitioning: only recurse into the half containing target.',
            'Average runtime drops from O(n log n) to O(n).',
        ],
        fnName: 'findKthLargest',
        jsParams: 'nums, k',
        jsSolution: `function findKthLargest(nums, k) {
  const target = nums.length - k;
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = (l + r) >> 1;
    [nums[mid], nums[r]] = [nums[r], nums[mid]];
    const pivot = nums[r];
    let p = l;
    for (let i = l; i < r; i++) {
      if (nums[i] <= pivot) {
        [nums[p], nums[i]] = [nums[i], nums[p]];
        p++;
      }
    }
    [nums[p], nums[r]] = [nums[r], nums[p]];
    if (p === target) return nums[p];
    if (p < target) l = p + 1;
    else r = p - 1;
  }
  return nums[target];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findKthLargest(vector<int> a, int k) {
    int target = a.size() - k;
    nth_element(a.begin(), a.begin() + target, a.end());
    return a[target];
}

int main() {
    cout << findKthLargest({3,2,1,5,6,4}, 2) << "\\n";
    return 0;
}`,
        explanation: 'Quickselect prunes the irrelevant partition at each step, achieving expected O(n) selection time without sorting the entire array.',
        dryRun: '[3,2,1,5,6,4], k=2 (target=4): partitions shrink directly onto index 4 -> value 5.',
        timeComplexity: 'O(n) avg',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'search-2d-matrix',
        title: 'Search a Sorted 2D Matrix',
        difficulty: 'Medium',
        tags: ['Binary Search', 'Matrix'],
        statement: 'Given an m x n matrix where each row is sorted ascending and the first integer of each row is greater than the last integer of the previous row, return true if target is in matrix.',
        inputFormat: '2D matrix and integer target.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= m, n <= 100'],
        samples: [
            { input: 'matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3', output: 'true', explanation: '3 is at (0, 1).', jsArgs: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3] },
            { input: 'matrix = [[1,3,5,7],[10,11,16,20]], target = 13', output: 'false', explanation: '13 is absent.', jsArgs: [[[1, 3, 5, 7], [10, 11, 16, 20]], 13] },
        ],
        hints: [
            'Treat the m x n matrix as a single virtual sorted 1D array of length m * n.',
            'Convert virtual index mid into row = Math.floor(mid / n) and col = mid % n.',
            'Run standard binary search over [0, m * n - 1].',
        ],
        fnName: 'searchMatrix',
        jsParams: 'matrix, target',
        jsSolution: `function searchMatrix(matrix, target) {
  const m = matrix.length, n = matrix[0].length;
  let l = 0, r = m * n - 1;
  while (l <= r) {
    const mid = (l + r) >> 1;
    const val = matrix[Math.floor(mid / n)][mid % n];
    if (val === target) return true;
    if (val < target) l = mid + 1;
    else r = mid - 1;
  }
  return false;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

bool searchMatrix(const vector<vector<int>>& mat, int t) {
    int m = mat.size(), n = mat[0].size(), l = 0, r = m * n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        int val = mat[mid / n][mid % n];
        if (val == t) return true;
        if (val < t) l = mid + 1; else r = mid - 1;
    }
    return false;
}

int main() {
    cout << (searchMatrix({{1,3,5,7},{10,11,16,20}}, 3) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Row-major index mapping flattens the matrix logically in O(1) space so a single binary search runs in O(log(m * n)).',
        dryRun: '3x4 matrix, target=3: mid=5(11>3)->r=4; mid=2(5>3)->r=1; mid=0(1<3)->l=1; mid=1(3==3)->true.',
        timeComplexity: 'O(log(m * n))',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'square-root-binary-search',
        title: 'Integer Square Root (Binary Search)',
        difficulty: 'Easy',
        tags: ['Binary Search', 'Math'],
        statement: 'Given a non-negative integer x, compute and return floor(sqrt(x)) without using any built-in exponent or sqrt function.',
        inputFormat: 'A non-negative integer x.',
        outputFormat: 'Integer floor(sqrt(x)).',
        constraints: ['0 <= x <= 2^31 - 1'],
        samples: [
            { input: 'x = 8', output: '2', explanation: 'sqrt(8) ≈ 2.828, floor is 2.', jsArgs: [8] },
            { input: 'x = 144', output: '12', explanation: '12 * 12 = 144.', jsArgs: [144] },
        ],
        hints: [
            'For x >= 2, sqrt(x) lies in [1, Math.floor(x / 2)].',
            'Binary search the largest m such that m * m <= x.',
            'Track ans = m whenever m * m <= x and move l = m + 1.',
        ],
        fnName: 'mySqrt',
        jsParams: 'x',
        jsSolution: `function mySqrt(x) {
  if (x < 2) return x;
  let l = 1, r = Math.floor(x / 2), ans = 1;
  while (l <= r) {
    const m = l + Math.floor((r - l) / 2);
    if (m * m <= x) {
      ans = m;
      l = m + 1;
    } else {
      r = m - 1;
    }
  }
  return ans;
}`,
        cppSolution: `#include <iostream>
using namespace std;

int mySqrt(int x) {
    if (x < 2) return x;
    long long l = 1, r = x / 2, ans = 1;
    while (l <= r) {
        long long m = l + (r - l) / 2;
        if (m * m <= x) { ans = m; l = m + 1; }
        else r = m - 1;
    }
    return (int)ans;
}

int main() {
    cout << mySqrt(8) << "\\n";
    return 0;
}`,
        explanation: 'Monotonicity of m^2 enables finding the exact integer floor root in O(log x) iterations.',
        dryRun: 'x=8: l=1,r=4 -> m=2(4<=8,ans=2,l=3) -> m=3(9>8,r=2) -> returns 2.',
        timeComplexity: 'O(log x)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'aggressive-cows-distance',
        title: 'Aggressive Cows (Maximize Min Distance)',
        difficulty: 'Hard',
        tags: ['Binary Search on Answer', 'Greedy', 'Sorting'],
        statement: 'Given stall positions along a straight line and k cows, place all k cows in stalls such that the minimum distance between any two cows is as large as possible. Return that maximum minimum distance.',
        inputFormat: 'Integer array stalls and integer k.',
        outputFormat: 'Maximum achievable minimum distance.',
        constraints: ['2 <= k <= stalls.length <= 10^5'],
        samples: [
            { input: 'stalls = [1,2,8,4,9], k = 3', output: '3', explanation: 'Place cows at 1, 4, 8 (or 9); min distance = 3.', jsArgs: [[1, 2, 8, 4, 9], 3] },
            { input: 'stalls = [0,3,4,7,10,9], k = 4', output: '3', explanation: 'Place at 0, 3, 7, 10 -> min gap 3.', jsArgs: [[0, 3, 4, 7, 10, 9], 4] },
        ],
        hints: [
            'Sort stall coordinates ascending first.',
            'Binary search candidate distance d over [1, stalls[n-1] - stalls[0]].',
            'Greedily place the first cow at stalls[0] and each subsequent cow at the earliest stall >= lastPos + d.',
        ],
        fnName: 'aggressiveCows',
        jsParams: 'stalls, k',
        jsSolution: `function aggressiveCows(stalls, k) {
  const s = [...stalls].sort((a, b) => a - b);
  let l = 1, r = s[s.length - 1] - s[0], ans = 0;
  while (l <= r) {
    const mid = l + Math.floor((r - l) / 2);
    let placed = 1, last = s[0];
    for (let i = 1; i < s.length; i++) {
      if (s[i] - last >= mid) {
        placed++;
        last = s[i];
      }
    }
    if (placed >= k) {
      ans = mid;
      l = mid + 1;
    } else {
      r = mid - 1;
    }
  }
  return ans;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int aggressiveCows(vector<int> s, int k) {
    sort(s.begin(), s.end());
    int l = 1, r = s.back() - s.front(), ans = 0;
    while (l <= r) {
        int mid = l + (r - l) / 2, placed = 1, last = s[0];
        for (size_t i = 1; i < s.size(); i++) {
            if (s[i] - last >= mid) { placed++; last = s[i]; }
        }
        if (placed >= k) { ans = mid; l = mid + 1; }
        else r = mid - 1;
    }
    return ans;
}

int main() {
    cout << aggressiveCows({1,2,8,4,9}, 3) << "\\n";
    return 0;
}`,
        explanation: 'Greedy earliest-placement checks whether distance d is feasible in O(n), and binary search maximizes d in O(n log(maxCoord)).',
        dryRun: 'Sorted [1,2,4,8,9], k=3: d=4 fails (1,8 -> 2 cows); d=3 succeeds (1,4,8 -> 3 cows) -> 3.',
        timeComplexity: 'O(n log n + n log D)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'ship-packages-within-d-days',
        title: 'Capacity To Ship Packages Within D Days',
        difficulty: 'Medium',
        tags: ['Binary Search on Answer', 'Greedy'],
        statement: 'Packages with weights[i] must be shipped in order within days days. Return the least weight capacity of the ship that will result in all packages being shipped within days.',
        inputFormat: 'Integer array weights and integer days.',
        outputFormat: 'Minimum ship capacity.',
        constraints: ['1 <= days <= weights.length <= 5 * 10^4'],
        samples: [
            { input: 'weights = [1,2,3,4,5,6,7,8,9,10], days = 5', output: '15', explanation: 'Days: [1..5]=15, [6,7]=13, [8]=8, [9]=9, [10]=10.', jsArgs: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5] },
            { input: 'weights = [3,2,2,4,1,4], days = 3', output: '6', explanation: '[3,2], [2,4], [1,4] fits in 3 days with cap 6.', jsArgs: [[3, 2, 2, 4, 1, 4], 3] },
        ],
        hints: [
            'Lower bound is max(weights), upper bound is sum(weights).',
            'Simulate loading packages greedily in order for a candidate capacity.',
            'If daysNeeded <= days, try smaller capacities (r = mid).',
        ],
        fnName: 'shipWithinDays',
        jsParams: 'weights, days',
        jsSolution: `function shipWithinDays(weights, days) {
  let l = Math.max(...weights);
  let r = weights.reduce((a, b) => a + b, 0);
  while (l < r) {
    const mid = l + Math.floor((r - l) / 2);
    let need = 1, cur = 0;
    for (const w of weights) {
      if (cur + w > mid) {
        need++;
        cur = w;
      } else {
        cur += w;
      }
    }
    if (need <= days) r = mid;
    else l = mid + 1;
  }
  return l;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>
using namespace std;

int shipWithinDays(const vector<int>& weights, int days) {
    int l = *max_element(weights.begin(), weights.end());
    int r = accumulate(weights.begin(), weights.end(), 0);
    while (l < r) {
        int mid = l + (r - l) / 2, need = 1, cur = 0;
        for (int w : weights) {
            if (cur + w > mid) { need++; cur = w; }
            else cur += w;
        }
        if (need <= days) r = mid; else l = mid + 1;
    }
    return l;
}

int main() {
    cout << shipWithinDays({1,2,3,4,5,6,7,8,9,10}, 5) << "\\n";
    return 0;
}`,
        explanation: 'Monotonic capacity feasibility allows binary search over [maxWeight, totalWeight] in O(n log sum).',
        dryRun: '[3,2,2,4,1,4], days=3: cap 5 takes 4 days; cap 6 takes 3 days -> returns 6.',
        timeComplexity: 'O(n log sum)',
        spaceComplexity: 'O(1)',
    },
];
export const SEARCHING_SORTING_PROBLEMS = buildTopicProblems('searching-sorting', 'Searching & Sorting', 41, SEEDS);
