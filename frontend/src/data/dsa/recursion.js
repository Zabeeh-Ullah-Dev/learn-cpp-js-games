import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'subsets-power-set',
        title: 'Subsets (Power Set)',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Recursion'],
        statement: 'Given an integer array nums of unique elements, return all possible subsets (the power set) in lexicographical backtracking order.',
        inputFormat: 'Array of distinct integers nums.',
        outputFormat: '2D array containing all 2^n subsets.',
        constraints: ['0 <= nums.length <= 10'],
        samples: [
            { input: 'nums = [1,2,3]', output: '[[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]', explanation: 'All 8 subsets of [1,2,3].', jsArgs: [[1, 2, 3]] },
            { input: 'nums = [0]', output: '[[],[0]]', explanation: 'Empty set and [0].', jsArgs: [[0]] },
        ],
        hints: [
            'At every recursion node, record a copy of the current path.',
            'Loop i from start to nums.length - 1, push nums[i], recurse(i + 1), then pop.',
            'Total subsets generated is 2^n.',
        ],
        fnName: 'subsets',
        jsParams: 'nums',
        jsSolution: `function subsets(nums) {
  const res = [], path = [];
  const dfs = (start) => {
    res.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1);
      path.pop();
    }
  };
  dfs(0);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

void dfs(const vector<int>& a, int start, vector<int>& path, vector<vector<int>>& res) {
    res.push_back(path);
    for (int i = start; i < (int)a.size(); i++) {
        path.push_back(a[i]); dfs(a, i + 1, path, res); path.pop_back();
    }
}

int main() {
    vector<vector<int>> res; vector<int> path;
    dfs({1,2,3}, 0, path, res);
    cout << res.size() << "\\n";
    return 0;
}`,
        explanation: 'DFS backtracking systematically branches include/exclude choices to enumerate all 2^n subsets without duplicates.',
        dryRun: '[1,2]: [] -> [1] -> [1,2] -> pop -> [2].',
        timeComplexity: 'O(n * 2^n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'permutations-distinct',
        title: 'Generate All Permutations',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Recursion'],
        statement: 'Given an array nums of distinct integers, return all n! permutations.',
        inputFormat: 'Array of distinct integers nums.',
        outputFormat: '2D array of all permutations.',
        constraints: ['1 <= nums.length <= 6'],
        samples: [
            { input: 'nums = [1,2,3]', output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]', explanation: 'All 6 permutations of [1,2,3].', jsArgs: [[1, 2, 3]] },
            { input: 'nums = [0,1]', output: '[[0,1],[1,0]]', explanation: '2 permutations.', jsArgs: [[0, 1]] },
        ],
        hints: [
            'Track a boolean array used[] of length n.',
            'For each unused index i, mark used[i] = true, append nums[i], recurse, then undo both.',
            'Push a copy of path when path.length === nums.length.',
        ],
        fnName: 'permute',
        jsParams: 'nums',
        jsSolution: `function permute(nums) {
  const res = [], path = [], used = new Array(nums.length).fill(false);
  const dfs = () => {
    if (path.length === nums.length) { res.push([...path]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(nums[i]);
      dfs();
      path.pop(); used[i] = false;
    }
  };
  dfs();
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

void bt(const vector<int>& a, vector<bool>& used, vector<int>& cur, vector<vector<int>>& out) {
    if (cur.size() == a.size()) { out.push_back(cur); return; }
    for (size_t i = 0; i < a.size(); i++) {
        if (used[i]) continue;
        used[i] = true; cur.push_back(a[i]);
        bt(a, used, cur, out);
        cur.pop_back(); used[i] = false;
    }
}

int main() {
    vector<int> a = {1,2,3}, cur; vector<bool> used(3, false); vector<vector<int>> out;
    bt(a, used, cur, out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Marking chosen slots in a boolean array preserves lexicographical ordering across all n! permutations.',
        dryRun: '[0,1]: choose 0 -> choose 1 -> [0,1]; backtrack -> choose 1 -> choose 0 -> [1,0].',
        timeComplexity: 'O(n * n!)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'combination-sum',
        title: 'Combination Sum (Unlimited Reuse)',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Recursion'],
        statement: 'Given an array of distinct positive integers candidates and a target integer, return all unique combinations where chosen numbers sum to target. Each number may be reused unlimited times.',
        inputFormat: 'Integer array candidates and integer target.',
        outputFormat: '2D array of combinations.',
        constraints: ['1 <= candidates.length <= 30', '1 <= target <= 40'],
        samples: [
            { input: 'candidates = [2,3,6,7], target = 7', output: '[[2,2,3],[7]]', explanation: '2+2+3=7 and 7=7.', jsArgs: [[2, 3, 6, 7], 7] },
            { input: 'candidates = [2,3,5], target = 8', output: '[[2,2,2,2],[2,3,3],[3,5]]', explanation: 'Three valid combinations.', jsArgs: [[2, 3, 5], 8] },
        ],
        hints: [
            'Sort candidates ascending so you can prune as soon as candidates[i] > remaining.',
            'To allow reusing an element without creating permutations, recurse with index i (not i + 1).',
            'When remaining === 0, push a copy of path.',
        ],
        fnName: 'combinationSum',
        jsParams: 'candidates, target',
        jsSolution: `function combinationSum(candidates, target) {
  const arr = [...candidates].sort((a, b) => a - b);
  const res = [], path = [];
  const dfs = (start, rem) => {
    if (rem === 0) { res.push([...path]); return; }
    for (let i = start; i < arr.length && arr[i] <= rem; i++) {
      path.push(arr[i]);
      dfs(i, rem - arr[i]);
      path.pop();
    }
  };
  dfs(0, target);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void dfs(const vector<int>& c, int idx, int rem, vector<int>& cur, vector<vector<int>>& out) {
    if (rem == 0) { out.push_back(cur); return; }
    for (int i = idx; i < (int)c.size() && c[i] <= rem; i++) {
        cur.push_back(c[i]); dfs(c, i, rem - c[i], cur, out); cur.pop_back();
    }
}

int main() {
    vector<int> c = {2,3,6,7}, cur; vector<vector<int>> out;
    sort(c.begin(), c.end()); dfs(c, 0, 7, cur, out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Non-decreasing index progression prevents duplicate permutations while sorting enables instant branch pruning.',
        dryRun: '[2,3,6,7], target=7: 2->2->3 (sum 7) recorded; 7 (sum 7) recorded.',
        timeComplexity: 'O(N^(T/M))',
        spaceComplexity: 'O(T/M)',
    },
    {
        id: 'n-queens-count',
        title: 'N-Queens (Count Valid Arrangements)',
        difficulty: 'Hard',
        tags: ['Backtracking', 'Bitmask', 'Recursion'],
        statement: 'The n-queens puzzle places n chess queens on an n x n board so no two queens attack each other (no shared row, column, or diagonal). Return the number of distinct solutions.',
        inputFormat: 'Integer n.',
        outputFormat: 'Total distinct valid board configurations.',
        constraints: ['1 <= n <= 12'],
        samples: [
            { input: 'n = 4', output: '2', explanation: '4-Queens has 2 distinct solutions.', jsArgs: [4] },
            { input: 'n = 8', output: '92', explanation: 'Classic 8-Queens has 92 solutions.', jsArgs: [8] },
        ],
        hints: [
            'Place exactly one queen per row.',
            'Track occupied columns, main diagonals (r - c), and anti-diagonals (r + c) in O(1) using sets or bitmasks.',
            'Increment count whenever row === n.',
        ],
        fnName: 'totalNQueens',
        jsParams: 'n',
        jsSolution: `function totalNQueens(n) {
  let count = 0;
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const dfs = (r) => {
    if (r === n) { count++; return; }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      dfs(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
  };
  dfs(0);
  return count;
}`,
        cppSolution: `#include <iostream>
using namespace std;

int dfs(int n, int r, int cols, int d1, int d2) {
    if (r == n) return 1;
    int ans = 0, avail = ((1 << n) - 1) & ~(cols | d1 | d2);
    while (avail) {
        int bit = avail & -avail;
        avail -= bit;
        ans += dfs(n, r + 1, cols | bit, (d1 | bit) << 1, (d2 | bit) >> 1);
    }
    return ans;
}

int main() {
    cout << dfs(8, 0, 0, 0, 0) << "\\n";
    return 0;
}`,
        explanation: 'Row-by-row placement with O(1) column and diagonal conflict tracking aggressively prunes invalid subtrees.',
        dryRun: 'n=4: valid column placements are [1,3,0,2] and [2,0,3,1] -> count = 2.',
        timeComplexity: 'O(n!)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'generate-parentheses',
        title: 'Generate Valid Parentheses',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Strings', 'Catalan'],
        statement: 'Given n pairs of parentheses, generate all combinations of well-formed parentheses.',
        inputFormat: 'Positive integer n.',
        outputFormat: 'Array of all valid parenthesis strings.',
        constraints: ['1 <= n <= 8'],
        samples: [
            { input: 'n = 3', output: '["((()))","(()())","(())()","()(())","()()()"]', explanation: '5 Catalan combinations for n = 3.', jsArgs: [3] },
            { input: 'n = 1', output: '["()"]', explanation: 'Single valid pair.', jsArgs: [1] },
        ],
        hints: [
            'Track how many open and close parentheses have been placed so far.',
            'You can add "(" whenever open < n.',
            'You can add ")" whenever close < open.',
        ],
        fnName: 'generateParenthesis',
        jsParams: 'n',
        jsSolution: `function generateParenthesis(n) {
  const res = [];
  const dfs = (cur, open, close) => {
    if (cur.length === 2 * n) { res.push(cur); return; }
    if (open < n) dfs(cur + '(', open + 1, close);
    if (close < open) dfs(cur + ')', open, close + 1);
  };
  dfs('', 0, 0);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

void gen(int n, int o, int c, string cur, vector<string>& res) {
    if ((int)cur.size() == 2 * n) { res.push_back(cur); return; }
    if (o < n) gen(n, o + 1, c, cur + '(', res);
    if (c < o) gen(n, o, c + 1, cur + ')', res);
}

int main() {
    vector<string> res; gen(3, 0, 0, "", res);
    cout << res.size() << "\\n";
    return 0;
}`,
        explanation: 'Enforcing open <= n and close <= open guarantees every generated prefix can be completed into a valid Catalan string.',
        dryRun: 'n=2: "(" -> "((" -> "(()" -> "(())"; "(" -> "()" -> "()(" -> "()()".',
        timeComplexity: 'O(4^n / sqrt(n))',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'word-search-grid',
        title: 'Word Search in 2D Grid',
        difficulty: 'Medium',
        tags: ['Backtracking', 'DFS', 'Matrix'],
        statement: 'Given an m x n grid of characters board and a string word, return true if word can be constructed from sequentially adjacent (horizontal or vertical) cells without reusing the same cell.',
        inputFormat: '2D character array board and string word.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= m, n <= 10', '1 <= word.length <= 15'],
        samples: [
            { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: 'true', explanation: 'Path A->B->C->C->E->D exists.', jsArgs: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'] },
            { input: 'board = [["A","B"],["C","D"]], word = "ABDC"', output: 'true', explanation: 'Path A->B->D->C exists.', jsArgs: [[['A', 'B'], ['C', 'D']], 'ABDC'] },
        ],
        hints: [
            'Start DFS from every cell matching word[0].',
            'Temporarily mark visited cells (e.g., "#") before exploring the 4 neighbors.',
            'Restore the original character on backtrack.',
        ],
        fnName: 'existWord',
        jsParams: 'board, word',
        jsSolution: `function existWord(board, word) {
  const R = board.length, C = board[0].length;
  const dfs = (r, c, idx) => {
    if (idx === word.length) return true;
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[idx]) return false;
    const tmp = board[r][c];
    board[r][c] = '#';
    const found =
      dfs(r + 1, c, idx + 1) ||
      dfs(r - 1, c, idx + 1) ||
      dfs(r, c + 1, idx + 1) ||
      dfs(r, c - 1, idx + 1);
    board[r][c] = tmp;
    return found;
  };
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

bool dfs(vector<vector<char>>& b, const string& w, int r, int c, int i) {
    if (i == (int)w.size()) return true;
    if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[i]) return false;
    char tmp = b[r][c]; b[r][c] = '#';
    bool ok = dfs(b,w,r+1,c,i+1)||dfs(b,w,r-1,c,i+1)||dfs(b,w,r,c+1,i+1)||dfs(b,w,r,c-1,i+1);
    b[r][c] = tmp;
    return ok;
}

int main() {
    vector<vector<char>> b = {{'A','B'},{'C','D'}};
    cout << (dfs(b, "ABDC", 0, 0, 0) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'In-place cell marking prevents self-intersection during 4-way DFS while keeping auxiliary space O(L).',
        dryRun: '"ABDC" on [[A,B],[C,D]]: (0,0)A -> (0,1)B -> (1,1)D -> (1,0)C -> idx==4 -> true.',
        timeComplexity: 'O(m * n * 3^L)',
        spaceComplexity: 'O(L)',
    },
    {
        id: 'palindrome-partitioning',
        title: 'Palindrome Partitioning',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Strings', 'Recursion'],
        statement: 'Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitionings.',
        inputFormat: 'A string s.',
        outputFormat: '2D array of palindromic substring partitions.',
        constraints: ['1 <= s.length <= 16'],
        samples: [
            { input: 's = "aab"', output: '[["a","a","b"],["aa","b"]]', explanation: 'Two valid palindrome splits.', jsArgs: ['aab'] },
            { input: 's = "a"', output: '[["a"]]', explanation: 'Single character is always a palindrome.', jsArgs: ['a'] },
        ],
        hints: [
            'Try every cut position end from start to s.length - 1.',
            'Only recurse into end + 1 if s[start..end] is a palindrome.',
            'When start === s.length, push a copy of path.',
        ],
        fnName: 'partitionPalindromes',
        jsParams: 's',
        jsSolution: `function partitionPalindromes(s) {
  const res = [], path = [];
  const isPal = (l, r) => {
    while (l < r) if (s[l++] !== s[r--]) return false;
    return true;
  };
  const dfs = (start) => {
    if (start === s.length) { res.push([...path]); return; }
    for (let end = start; end < s.length; end++) {
      if (isPal(start, end)) {
        path.push(s.slice(start, end + 1));
        dfs(end + 1);
        path.pop();
      }
    }
  };
  dfs(0);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

bool isPal(const string& s, int l, int r) {
    while (l < r) if (s[l++] != s[r--]) return false;
    return true;
}

void dfs(const string& s, int start, vector<string>& cur, vector<vector<string>>& out) {
    if (start == (int)s.size()) { out.push_back(cur); return; }
    for (int e = start; e < (int)s.size(); e++) {
        if (isPal(s, start, e)) { cur.push_back(s.substr(start, e - start + 1)); dfs(s, e + 1, cur, out); cur.pop_back(); }
    }
}

int main() {
    vector<string> cur; vector<vector<string>> out;
    dfs("aab", 0, cur, out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Backtracking cuts only on verified palindromic prefixes, cleanly enumerating all valid decompositions.',
        dryRun: '"aab": cut "a" -> "a" -> "b"; backtrack -> cut "aa" -> "b".',
        timeComplexity: 'O(n * 2^n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'letter-combinations-phone',
        title: 'Letter Combinations of a Phone Number',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Strings'],
        statement: 'Given a string digits containing digits from 2–9 inclusive, return all possible letter combinations that the number could represent on a telephone keypad.',
        inputFormat: 'String digits.',
        outputFormat: 'Array of letter combination strings.',
        constraints: ['0 <= digits.length <= 4'],
        samples: [
            { input: 'digits = "23"', output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]', explanation: 'Cartesian product of "abc" and "def".', jsArgs: ['23'] },
            { input: 'digits = ""', output: '[]', explanation: 'Empty input yields empty output.', jsArgs: [''] },
        ],
        hints: [
            'Map digits 2–9 to their keypad letters ("abc", "def", ..., "wxyz").',
            'Return [] immediately if digits is empty.',
            'Recurse index by index appending each mapped character.',
        ],
        fnName: 'letterCombinations',
        jsParams: 'digits',
        jsSolution: `function letterCombinations(digits) {
  if (!digits) return [];
  const map = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz' };
  const res = [];
  const dfs = (i, cur) => {
    if (i === digits.length) { res.push(cur); return; }
    for (const ch of map[digits[i]]) dfs(i + 1, cur + ch);
  };
  dfs(0, '');
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

void dfs(const string& d, int i, string cur, vector<string>& res) {
    static const vector<string> mp = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};
    if (i == (int)d.size()) { res.push_back(cur); return; }
    for (char c : mp[d[i] - '0']) dfs(d, i + 1, cur + c, res);
}

int main() {
    vector<string> res; dfs("23", 0, "", res);
    cout << res.size() << "\\n";
    return 0;
}`,
        explanation: 'Depth-first enumeration builds the Cartesian product across digit groups in lexicographical order.',
        dryRun: '"23": a->{d,e,f}, b->{d,e,f}, c->{d,e,f} -> 9 strings.',
        timeComplexity: 'O(4^n * n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'tower-of-hanoi-moves',
        title: 'Tower of Hanoi Minimum Moves',
        difficulty: 'Easy',
        tags: ['Recursion', 'Divide & Conquer'],
        statement: 'Given n disks stacked on peg A, compute the exact sequence of moves ["A->C", ...] to transfer all n disks to peg C using auxiliary peg B without placing a larger disk on a smaller one.',
        inputFormat: 'Positive integer n (n <= 6).',
        outputFormat: 'Array of move strings.',
        constraints: ['1 <= n <= 6'],
        samples: [
            { input: 'n = 2', output: '["A->B","A->C","B->C"]', explanation: '3 moves for 2 disks.', jsArgs: [2] },
            { input: 'n = 3', output: '["A->C","A->B","C->B","A->C","B->A","B->C","A->C"]', explanation: '2^3 - 1 = 7 moves.', jsArgs: [3] },
        ],
        hints: [
            'Move the top n - 1 disks from source to auxiliary peg.',
            'Move disk n directly from source to destination peg.',
            'Move the n - 1 disks from auxiliary to destination peg.',
        ],
        fnName: 'towerOfHanoi',
        jsParams: 'n',
        jsSolution: `function towerOfHanoi(n) {
  const moves = [];
  const solve = (k, from, to, aux) => {
    if (k === 0) return;
    solve(k - 1, from, aux, to);
    moves.push(from + '->' + to);
    solve(k - 1, aux, to, from);
  };
  solve(n, 'A', 'C', 'B');
  return moves;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

void hanoi(int n, char from, char to, char aux, vector<string>& out) {
    if (n == 0) return;
    hanoi(n - 1, from, aux, to, out);
    out.push_back(string(1, from) + "->" + string(1, to));
    hanoi(n - 1, aux, to, from, out);
}

int main() {
    vector<string> out; hanoi(3, 'A', 'C', 'B', out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Classic recurrence T(n) = 2T(n - 1) + 1 produces the optimal 2^n - 1 move sequence.',
        dryRun: 'n=2: move(1,A,B) -> A->C -> move(1,B,C) -> ["A->B","A->C","B->C"].',
        timeComplexity: 'O(2^n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'rat-in-a-maze-paths',
        title: 'Rat in a Maze (All Paths)',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Grid DFS'],
        statement: 'Given an n x n binary matrix maze (1 = open, 0 = blocked), find all distinct paths from (0, 0) to (n - 1, n - 1) moving D, L, R, U without revisiting cells. Return paths sorted lexicographically.',
        inputFormat: '2D binary matrix maze.',
        outputFormat: 'Sorted array of direction strings (D, L, R, U).',
        constraints: ['2 <= n <= 6'],
        samples: [
            { input: 'maze = [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]', output: '["DDRDRR","DRDDRR"]', explanation: 'Two valid routes from top-left to bottom-right.', jsArgs: [[[1, 0, 0, 0], [1, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 1]]] },
            { input: 'maze = [[1,1],[1,1]]', output: '["DR","RD"]', explanation: 'Down-Right and Right-Down.', jsArgs: [[[1, 1], [1, 1]]] },
        ],
        hints: [
            'Explore directions in strict alphabetical order: D, L, R, U so results are naturally sorted.',
            'Mark visited cells as 0 during recursion and restore to 1 on backtrack.',
            'Check maze[0][0] === 1 before starting.',
        ],
        fnName: 'findMazePaths',
        jsParams: 'maze',
        jsSolution: `function findMazePaths(maze) {
  const n = maze.length;
  if (!maze[0][0] || !maze[n - 1][n - 1]) return [];
  const res = [];
  const dirs = [[1, 0, 'D'], [0, -1, 'L'], [0, 1, 'R'], [-1, 0, 'U']];
  const dfs = (r, c, path) => {
    if (r === n - 1 && c === n - 1) { res.push(path); return; }
    maze[r][c] = 0;
    for (const [dr, dc, ch] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < n && nc < n && maze[nr][nc] === 1) {
        dfs(nr, nc, path + ch);
      }
    }
    maze[r][c] = 1;
  };
  dfs(0, 0, '');
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

void dfs(vector<vector<int>>& m, int r, int c, string path, vector<string>& res) {
    int n = m.size();
    if (r == n - 1 && c == n - 1) { res.push_back(path); return; }
    static int dr[4] = {1,0,0,-1}, dc[4] = {0,-1,1,0};
    static char ch[4] = {'D','L','R','U'};
    m[r][c] = 0;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nc >= 0 && nr < n && nc < n && m[nr][nc] == 1) dfs(m, nr, nc, path + ch[d], res);
    }
    m[r][c] = 1;
}

int main() {
    vector<vector<int>> m = {{1,1},{1,1}}; vector<string> res;
    dfs(m, 0, 0, "", res);
    for (auto& s : res) cout << s << " ";
    return 0;
}`,
        explanation: 'Iterating transitions in D-L-R-U order generates every simple path in sorted order without needing a post-sort.',
        dryRun: '[[1,1],[1,1]]: (0,0)->D(1,0)->R(1,1) "DR"; (0,0)->R(0,1)->D(1,1) "RD".',
        timeComplexity: 'O(4^(n^2))',
        spaceComplexity: 'O(n^2)',
    },
    {
        id: 'combinations-n-choose-k',
        title: 'Combinations (1..N Choose K)',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Combinatorics'],
        statement: 'Given two integers n and k, return all possible combinations of k numbers chosen from the range [1, n].',
        inputFormat: 'Two integers n and k.',
        outputFormat: '2D array of k-element combinations.',
        constraints: ['1 <= k <= n <= 15'],
        samples: [
            { input: 'n = 4, k = 2', output: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]', explanation: 'C(4,2) = 6 combinations.', jsArgs: [4, 2] },
            { input: 'n = 3, k = 3', output: '[[1,2,3]]', explanation: 'Only one combination.', jsArgs: [3, 3] },
        ],
        hints: [
            'Pass start to enforce strictly increasing selections.',
            'Prune the loop upper bound: you need (k - path.length) more numbers, so stop at n - (k - path.length) + 1.',
            'Record [...path] when path.length === k.',
        ],
        fnName: 'combine',
        jsParams: 'n, k',
        jsSolution: `function combine(n, k) {
  const res = [], path = [];
  const dfs = (start) => {
    if (path.length === k) { res.push([...path]); return; }
    const limit = n - (k - path.length) + 1;
    for (let i = start; i <= limit; i++) {
      path.push(i);
      dfs(i + 1);
      path.pop();
    }
  };
  dfs(1);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

void dfs(int n, int k, int s, vector<int>& cur, vector<vector<int>>& out) {
    if ((int)cur.size() == k) { out.push_back(cur); return; }
    for (int i = s; i <= n - (k - (int)cur.size()) + 1; i++) {
        cur.push_back(i); dfs(n, k, i + 1, cur, out); cur.pop_back();
    }
}

int main() {
    vector<int> cur; vector<vector<int>> out;
    dfs(4, 2, 1, cur, out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Tight upper-bound pruning eliminates dead branches where insufficient numbers remain to fill k slots.',
        dryRun: 'n=4, k=2: start=1 picks [1,2],[1,3],[1,4]; start=2 picks [2,3],[2,4]; start=3 picks [3,4].',
        timeComplexity: 'O(k * C(n, k))',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'subsets-with-duplicates',
        title: 'Subsets II (With Duplicates)',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Sorting'],
        statement: 'Given an integer array nums that may contain duplicates, return all unique subsets without repeating any subset.',
        inputFormat: 'Integer array nums (may have duplicates).',
        outputFormat: '2D array of unique subsets.',
        constraints: ['1 <= nums.length <= 10'],
        samples: [
            { input: 'nums = [1,2,2]', output: '[[],[1],[1,2],[1,2,2],[2],[2,2]]', explanation: 'Duplicate [1,2] and [2] are skipped.', jsArgs: [[1, 2, 2]] },
            { input: 'nums = [0]', output: '[[],[0]]', explanation: 'Two subsets.', jsArgs: [[0]] },
        ],
        hints: [
            'Sort nums first so duplicate values stand next to each other.',
            'Inside the loop at depth start, skip i if i > start && nums[i] === nums[i - 1].',
            'This allows choosing duplicates across DIFFERENT recursion depths, while preventing duplicate siblings at the SAME depth.',
        ],
        fnName: 'subsetsWithDup',
        jsParams: 'nums',
        jsSolution: `function subsetsWithDup(nums) {
  const arr = [...nums].sort((a, b) => a - b);
  const res = [], path = [];
  const dfs = (start) => {
    res.push([...path]);
    for (let i = start; i < arr.length; i++) {
      if (i > start && arr[i] === arr[i - 1]) continue;
      path.push(arr[i]);
      dfs(i + 1);
      path.pop();
    }
  };
  dfs(0);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void dfs(const vector<int>& a, int s, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);
    for (int i = s; i < (int)a.size(); i++) {
        if (i > s && a[i] == a[i - 1]) continue;
        cur.push_back(a[i]); dfs(a, i + 1, cur, out); cur.pop_back();
    }
}

int main() {
    vector<int> a = {1,2,2}, cur; vector<vector<int>> out;
    sort(a.begin(), a.end()); dfs(a, 0, cur, out);
    cout << out.size() << "\\n";
    return 0;
}`,
        explanation: 'Skipping equal siblings (i > start && a[i] == a[i - 1]) deduplicates the recursion tree cleanly without a hash set.',
        dryRun: '[1,2,2]: at start=0, i=2(2) skipped because i>0 and a[2]==a[1] -> 6 unique subsets.',
        timeComplexity: 'O(n * 2^n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'restore-ip-addresses',
        title: 'Restore Valid IP Addresses',
        difficulty: 'Medium',
        tags: ['Backtracking', 'Strings'],
        statement: 'Given a digit string s, return all possible valid IPv4 addresses formed by inserting exactly three dots (each octet in 0..255 with no leading zeros).',
        inputFormat: 'Digit string s.',
        outputFormat: 'Array of valid IPv4 address strings.',
        constraints: ['1 <= s.length <= 20'],
        samples: [
            { input: 's = "25525511135"', output: '["255.255.11.135","255.255.111.35"]', explanation: 'Two valid IPv4 splits.', jsArgs: ['25525511135'] },
            { input: 's = "0000"', output: '["0.0.0.0"]', explanation: 'Single valid split.', jsArgs: ['0000'] },
        ],
        hints: [
            'Each segment has length 1, 2, or 3.',
            'Reject segments starting with "0" when length > 1, or numeric value > 255.',
            'Accept when 4 parts have been picked and index === s.length.',
        ],
        fnName: 'restoreIpAddresses',
        jsParams: 's',
        jsSolution: `function restoreIpAddresses(s) {
  const res = [], parts = [];
  const dfs = (idx) => {
    if (parts.length === 4) {
      if (idx === s.length) res.push(parts.join('.'));
      return;
    }
    for (let len = 1; len <= 3 && idx + len <= s.length; len++) {
      const seg = s.slice(idx, idx + len);
      if (seg.length > 1 && seg[0] === '0') break;
      if (Number(seg) > 255) break;
      parts.push(seg);
      dfs(idx + len);
      parts.pop();
    }
  };
  dfs(0);
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

void dfs(const string& s, int i, vector<string>& p, vector<string>& out) {
    if (p.size() == 4) {
        if (i == (int)s.size()) out.push_back(p[0]+"."+p[1]+"."+p[2]+"."+p[3]);
        return;
    }
    for (int len = 1; len <= 3 && i + len <= (int)s.size(); len++) {
        string seg = s.substr(i, len);
        if ((seg.size() > 1 && seg[0] == '0') || stoi(seg) > 255) break;
        p.push_back(seg); dfs(s, i + len, p, out); p.pop_back();
    }
}

int main() {
    vector<string> p, out; dfs("25525511135", 0, p, out);
    for (auto& ip : out) cout << ip << "\\n";
    return 0;
}`,
        explanation: 'Bounded depth (4 octets) and width (3 lengths) make IP restoration O(1) worst-case (at most 3^4 = 81 nodes).',
        dryRun: '"25525511135": 255 -> 255 -> 11 -> 135 and 255 -> 255 -> 111 -> 35.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'sudoku-validity-solver-check',
        title: 'Solve 4x4 Mini Sudoku (Backtracking)',
        difficulty: 'Hard',
        tags: ['Backtracking', 'Constraint Satisfaction'],
        statement: 'Given a 4x4 Sudoku board containing digits 1–4 and 0 for empty cells (with 2x2 sub-boxes), solve the board using backtracking and return the completed 4x4 matrix.',
        inputFormat: '4x4 integer grid with 0 denoting empty cells.',
        outputFormat: 'Solved 4x4 integer grid.',
        constraints: ['Board is 4x4 with a unique valid solution'],
        samples: [
            { input: 'board = [[1,0,0,4],[0,0,1,0],[0,1,0,0],[4,0,2,0]]', output: '[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]]', explanation: 'Every row, column, and 2x2 box contains 1..4.', jsArgs: [[[1, 0, 0, 4], [0, 0, 1, 0], [0, 1, 0, 0], [4, 0, 2, 0]]] },
            { input: 'board = [[0,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,0]]', output: '[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]]', explanation: 'Fills missing 1s at (0,0) and (3,3).', jsArgs: [[[0, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 0]]] },
        ],
        hints: [
            'Find the first empty cell (value 0). If none exists, the puzzle is solved!',
            'Try digits 1..4 checking row, column, and 2x2 box uniqueness.',
            'Assign valid digit and recurse; undo to 0 if recursion returns false.',
        ],
        fnName: 'solveMiniSudoku',
        jsParams: 'board',
        jsSolution: `function solveMiniSudoku(board) {
  const g = board.map((r) => [...r]);
  const valid = (r, c, v) => {
    for (let i = 0; i < 4; i++) if (g[r][i] === v || g[i][c] === v) return false;
    const br = (r >> 1) * 2, bc = (c >> 1) * 2;
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        if (g[br + i][bc + j] === v) return false;
    return true;
  };
  const solve = () => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (g[r][c] === 0) {
          for (let v = 1; v <= 4; v++) {
            if (valid(r, c, v)) {
              g[r][c] = v;
              if (solve()) return true;
              g[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  };
  solve();
  return g;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

bool valid(const vector<vector<int>>& g, int r, int c, int v) {
    for (int i = 0; i < 4; i++) if (g[r][i] == v || g[i][c] == v) return false;
    int br = (r / 2) * 2, bc = (c / 2) * 2;
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) if (g[br + i][bc + j] == v) return false;
    return true;
}

bool solve(vector<vector<int>>& g) {
    for (int r = 0; r < 4; r++) for (int c = 0; c < 4; c++) if (g[r][c] == 0) {
        for (int v = 1; v <= 4; v++) if (valid(g, r, c, v)) {
            g[r][c] = v; if (solve(g)) return true; g[r][c] = 0;
        }
        return false;
    }
    return true;
}

int main() {
    vector<vector<int>> g = {{1,0,0,4},{0,0,1,0},{0,1,0,0},{4,0,2,0}};
    solve(g);
    cout << g[0][1] << "\\n";
    return 0;
}`,
        explanation: 'Constraint-checking backtracking fills empty slots cell by cell and immediately backtracks on any row, column, or 2x2 sub-grid conflict.',
        dryRun: 'Row 0 has 1 and 4 -> tries 2 at (0,1), 3 at (0,2) -> cascades cleanly to the unique full grid.',
        timeComplexity: 'O(4^E)',
        spaceComplexity: 'O(E)',
    },
];
export const RECURSION_PROBLEMS = buildTopicProblems('recursion', 'Recursion & Backtracking', 89, SEEDS);
