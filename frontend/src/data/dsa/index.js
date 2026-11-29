import { COMPLEXITY_PROBLEMS } from './complexity';
import { ARRAYS_PROBLEMS } from './arrays';
import { STRINGS_PROBLEMS } from './strings';
import { SEARCHING_SORTING_PROBLEMS } from './searchingSorting';
import { LINKED_LISTS_PROBLEMS } from './linkedLists';
import { STACKS_QUEUES_PROBLEMS } from './stacksQueues';
import { RECURSION_PROBLEMS } from './recursion';
import { HASHING_PROBLEMS } from './hashing';
import { TREES_PROBLEMS } from './trees';
import { HEAPS_PROBLEMS } from './heaps';
import { GRAPHS_PROBLEMS } from './graphs';
import { GREEDY_PROBLEMS } from './greedy';
import { DP_PROBLEMS } from './dynamicProgramming';
import { ADVANCED_PROBLEMS } from './advanced';
export const DSA_TOPICS = [
    {
        id: 'complexity',
        name: 'Time & Space Complexity',
        shortName: 'Complexity',
        description: 'Big-O optimization, logarithmic math, bit tricks, and space compression.',
        order: 1,
        accent: '#3B82F6',
    },
    {
        id: 'arrays',
        name: 'Arrays',
        shortName: 'Arrays',
        description: 'Two pointers, prefix sums, Kadane’s algorithm, intervals, and in-place matrix transforms.',
        order: 2,
        accent: '#22D3EE',
    },
    {
        id: 'strings',
        name: 'Strings',
        shortName: 'Strings',
        description: 'Sliding windows, KMP pattern matching, palindromes, and parsing.',
        order: 3,
        accent: '#8B5CF6',
    },
    {
        id: 'searching-sorting',
        name: 'Searching & Sorting',
        shortName: 'Search & Sort',
        description: 'Binary search on answer, Merge Sort, Quick Sort, Quickselect, and inversion counting.',
        order: 4,
        accent: '#3B82F6',
    },
    {
        id: 'linked-lists',
        name: 'Linked Lists',
        shortName: 'Linked Lists',
        description: 'Pointer rewiring, Floyd’s cycle detection, k-group reversal, and LRU Cache.',
        order: 5,
        accent: '#22D3EE',
    },
    {
        id: 'stacks-queues',
        name: 'Stacks & Queues',
        shortName: 'Stacks & Queues',
        description: 'Monotonic stacks, sliding window deques, histogram areas, and expression parsers.',
        order: 6,
        accent: '#8B5CF6',
    },
    {
        id: 'recursion',
        name: 'Recursion & Backtracking',
        shortName: 'Backtracking',
        description: 'Power sets, permutations, N-Queens, Sudoku constraint satisfaction, and maze search.',
        order: 7,
        accent: '#3B82F6',
    },
    {
        id: 'hashing',
        name: 'Hashing',
        shortName: 'Hashing',
        description: 'O(1) lookups, frequency histograms, prefix congruence, and meet-in-the-middle maps.',
        order: 8,
        accent: '#22D3EE',
    },
    {
        id: 'trees',
        name: 'Trees & Binary Search Trees',
        shortName: 'Trees & BST',
        description: 'DFS/BFS traversals, LCA, BST invariants, tree DP, and reconstruction.',
        order: 9,
        accent: '#10B981',
    },
    {
        id: 'heaps',
        name: 'Heaps & Priority Queues',
        shortName: 'Heaps',
        description: 'Top-K selection, k-way merging, two-heap medians, and greedy priority scheduling.',
        order: 10,
        accent: '#F59E0B',
    },
    {
        id: 'graphs',
        name: 'Graphs',
        shortName: 'Graphs',
        description: 'BFS, DFS, topological sort, Dijkstra, Bellman–Ford, Kruskal MST, and Floyd–Warshall.',
        order: 11,
        accent: '#3B82F6',
    },
    {
        id: 'greedy',
        name: 'Greedy Algorithms',
        shortName: 'Greedy',
        description: 'Interval scheduling, jump frontiers, fractional knapsack, and two-pass optimization.',
        order: 12,
        accent: '#10B981',
    },
    {
        id: 'dynamic-programming',
        name: 'Dynamic Programming',
        shortName: 'Dynamic Prog.',
        description: '1D/2D DP, knapsack variants, LIS, LCS, Edit Distance, and interval DP.',
        order: 13,
        accent: '#8B5CF6',
    },
    {
        id: 'advanced',
        name: 'Advanced Data Structures & Algorithms',
        shortName: 'Advanced DSA',
        description: 'Tries, Segment Trees, Fenwick Trees, DSU, Sparse Tables, and Bitmask DP.',
        order: 14,
        accent: '#22D3EE',
    },
];
const RAW_PROBLEMS = [
    ...COMPLEXITY_PROBLEMS,
    ...ARRAYS_PROBLEMS,
    ...STRINGS_PROBLEMS,
    ...SEARCHING_SORTING_PROBLEMS,
    ...LINKED_LISTS_PROBLEMS,
    ...STACKS_QUEUES_PROBLEMS,
    ...RECURSION_PROBLEMS,
    ...HASHING_PROBLEMS,
    ...TREES_PROBLEMS,
    ...HEAPS_PROBLEMS,
    ...GRAPHS_PROBLEMS,
    ...GREEDY_PROBLEMS,
    ...DP_PROBLEMS,
    ...ADVANCED_PROBLEMS,
];
/**
 * Exact 200 unique DSA problems numbered cleanly 1..200.
 */
export const DSA_PROBLEMS = RAW_PROBLEMS.map((problem, index) => ({
    ...problem,
    number: index + 1,
}));
export const DSA_PROBLEM_BY_ID = new Map(DSA_PROBLEMS.map((p) => [p.id, p]));
export function getProblemById(id) {
    return DSA_PROBLEM_BY_ID.get(id);
}
export function getProblemsByTopic(topicId) {
    return DSA_PROBLEMS.filter((p) => p.topicId === topicId);
}
/**
 * Deterministic daily challenge selector picking directly from the existing 200 DSA problems
 * so there is never a duplicate problem outside the main 200 bank.
 */
export function getDailyChallengeForDate(dateKey) {
    let hash = 2166136261;
    for (let i = 0; i < dateKey.length; i++) {
        hash ^= dateKey.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % DSA_PROBLEMS.length;
    return DSA_PROBLEMS[idx];
}
export const FEATURED_PROBLEM_IDS = [
    'two-sum',
    'maximum-subarray-kadane',
    'longest-substring-without-repeating',
    'dijkstra-shortest-paths',
    'lru-cache-operations',
    'edit-distance-levenshtein',
];
