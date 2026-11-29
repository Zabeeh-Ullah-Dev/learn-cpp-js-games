import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'implement-trie-prefix-tree',
        title: 'Implement Trie (Prefix Tree)',
        difficulty: 'Medium',
        tags: ['Trie', 'Strings', 'Design'],
        statement: 'Simulate a Trie supporting ["insert", word], ["search", word], and ["startsWith", prefix]. Return an array of boolean outputs for every "search" and "startsWith" operation.',
        inputFormat: 'Array of operations ops.',
        outputFormat: 'Array of booleans.',
        constraints: ['1 <= ops.length <= 10^4'],
        samples: [
            { input: 'ops = [["insert","apple"],["search","apple"],["search","app"],["startsWith","app"],["insert","app"],["search","app"]]', output: '[true,false,true,true]', explanation: '"app" is a prefix first, then becomes a complete word after insert.', jsArgs: [[['insert', 'apple'], ['search', 'apple'], ['search', 'app'], ['startsWith', 'app'], ['insert', 'app'], ['search', 'app']]] },
            { input: 'ops = [["insert","code"],["startsWith","co"],["search","cod"]]', output: '[true,false]', explanation: '"co" matches prefix; "cod" is not terminal.', jsArgs: [[['insert', 'code'], ['startsWith', 'co'], ['search', 'cod']]] },
        ],
        hints: [
            'Each Trie node stores a children map and a boolean isEnd flag.',
            'insert walks/creates nodes per character and sets isEnd = true at the final node.',
            'search requires reaching a node with isEnd === true; startsWith only requires reaching the node.',
        ],
        fnName: 'runTrie',
        jsParams: 'ops',
        jsSolution: `function runTrie(ops) {
  const root = { ch: {}, end: false };
  const walk = (word) => {
    let cur = root;
    for (const c of word) {
      if (!cur.ch[c]) return null;
      cur = cur.ch[c];
    }
    return cur;
  };
  const out = [];
  for (const [cmd, w] of ops) {
    if (cmd === 'insert') {
      let cur = root;
      for (const c of w) {
        if (!cur.ch[c]) cur.ch[c] = { ch: {}, end: false };
        cur = cur.ch[c];
      }
      cur.end = true;
    } else if (cmd === 'search') {
      const node = walk(w);
      out.push(Boolean(node && node.end));
    } else if (cmd === 'startsWith') {
      out.push(Boolean(walk(w)));
    }
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <array>
#include <string>
using namespace std;

struct TrieNode { array<TrieNode*, 26> ch{}; bool end = false; };

class Trie {
    TrieNode* root = new TrieNode();
public:
    void insert(const string& w) {
        auto* c = root;
        for (char ch : w) { int i = ch - 'a'; if (!c->ch[i]) c->ch[i] = new TrieNode(); c = c->ch[i]; }
        c->end = true;
    }
    bool search(const string& w, bool prefix = false) {
        auto* c = root;
        for (char ch : w) { int i = ch - 'a'; if (!c->ch[i]) return false; c = c->ch[i]; }
        return prefix || c->end;
    }
};

int main() {
    Trie t; t.insert("apple"); cout << t.search("apple") << " " << t.search("app", true) << "\\n";
    return 0;
}`,
        explanation: 'Character-indexed tree edges share common prefixes, delivering O(L) insert, lookup, and prefix queries independent of dictionary size.',
        dryRun: 'insert("apple") -> search("apple")=true, search("app")=false, startsWith("app")=true.',
        timeComplexity: 'O(L) per op',
        spaceComplexity: 'O(total chars)',
    },
    {
        id: 'segment-tree-range-sum',
        title: 'Segment Tree Range Sum & Point Update',
        difficulty: 'Hard',
        tags: ['Segment Tree', 'Range Queries'],
        statement: 'Given an initial integer array nums and queries: ["update", index, val] sets nums[index] = val, and ["sum", left, right] returns the inclusive range sum nums[left..right]. Return an array of all "sum" results.',
        inputFormat: 'Integer array nums and array of operations queries.',
        outputFormat: 'Array of range sum query answers.',
        constraints: ['1 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [1,3,5], queries = [["sum",0,2],["update",1,2],["sum",0,2]]', output: '[9,8]', explanation: '1+3+5=9, update index 1 to 2 -> 1+2+5=8.', jsArgs: [[1, 3, 5], [['sum', 0, 2], ['update', 1, 2], ['sum', 0, 2]]] },
            { input: 'nums = [2,4,6,8], queries = [["sum",1,3],["update",2,10],["sum",1,3]]', output: '[18,22]', explanation: '4+6+8=18, after update 4+10+8=22.', jsArgs: [[2, 4, 6, 8], [['sum', 1, 3], ['update', 2, 10], ['sum', 1, 3]]] },
        ],
        hints: [
            'Use an iterative bottom-up Segment Tree of size 2 * n.',
            'Leaves sit at indices [n .. 2n - 1]; internal nodes store tree[i] = tree[2i] + tree[2i + 1].',
            'Point updates climb i >>= 1; range queries move l and r upward in O(log n).',
        ],
        fnName: 'runSegmentTree',
        jsParams: 'nums, queries',
        jsSolution: `function runSegmentTree(nums, queries) {
  const n = nums.length;
  const tree = new Array(2 * n).fill(0);
  for (let i = 0; i < n; i++) tree[n + i] = nums[i];
  for (let i = n - 1; i > 0; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
  const out = [];
  for (const q of queries) {
    if (q[0] === 'update') {
      let i = q[1] + n;
      tree[i] = q[2];
      for (i >>= 1; i > 0; i >>= 1) tree[i] = tree[2 * i] + tree[2 * i + 1];
    } else {
      let l = q[1] + n, r = q[2] + n, sum = 0;
      while (l <= r) {
        if (l & 1) sum += tree[l++];
        if (!(r & 1)) sum += tree[r--];
        l >>= 1; r >>= 1;
      }
      out.push(sum);
    }
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

struct SegTree {
    int n; vector<long long> t;
    SegTree(const vector<int>& a): n(a.size()), t(2 * n) {
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i > 0; i--) t[i] = t[2*i] + t[2*i + 1];
    }
    void update(int i, int v) { for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = t[i] + t[i ^ 1]; }
    long long query(int l, int r) {
        long long s = 0;
        for (l += n, r += n; l <= r; l >>= 1, r >>= 1) {
            if (l & 1) s += t[l++];
            if (!(r & 1)) s += t[r--];
        }
        return s;
    }
};

int main() {
    SegTree st({1,3,5}); cout << st.query(0, 2) << " "; st.update(1, 2); cout << st.query(0, 2) << "\\n";
    return 0;
}`,
        explanation: 'An iterative 2n Segment Tree supports both point mutations and arbitrary range aggregations in guaranteed O(log n).',
        dryRun: 'nums=[1,3,5]: query(0,2)=9 -> update(1,2) propagates up -> query(0,2)=8.',
        timeComplexity: 'O(log n) per op',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'fenwick-tree-prefix-sum',
        title: 'Fenwick Tree (Binary Indexed Tree)',
        difficulty: 'Hard',
        tags: ['Fenwick Tree', 'BIT', 'Range Queries'],
        statement: 'Implement a Fenwick Tree over nums supporting ["add", idx, delta] (adds delta to nums[idx]) and ["prefix", idx] (returns sum of nums[0..idx]). Return all "prefix" results.',
        inputFormat: 'Integer array nums and operations queries.',
        outputFormat: 'Array of prefix sum results.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [3,2,-1,6,5], queries = [["prefix",3],["add",1,4],["prefix",3]]', output: '[10,14]', explanation: '3+2-1+6=10; after +4 at idx 1 -> 14.', jsArgs: [[3, 2, -1, 6, 5], [['prefix', 3], ['add', 1, 4], ['prefix', 3]]] },
            { input: 'nums = [1,1,1,1], queries = [["add",0,5],["prefix",2]]', output: '[8]', explanation: '6+1+1 = 8.', jsArgs: [[1, 1, 1, 1], [['add', 0, 5], ['prefix', 2]]] },
        ],
        hints: [
            'Fenwick trees are 1-indexed.',
            'add(i, delta) climbs i += i & -i while i <= n.',
            'prefix(i) descends i -= i & -i while i > 0.',
        ],
        fnName: 'runFenwickTree',
        jsParams: 'nums, queries',
        jsSolution: `function runFenwickTree(nums, queries) {
  const n = nums.length;
  const bit = new Array(n + 1).fill(0);
  const add = (idx, delta) => {
    for (let i = idx + 1; i <= n; i += i & -i) bit[i] += delta;
  };
  const prefix = (idx) => {
    let s = 0;
    for (let i = idx + 1; i > 0; i -= i & -i) s += bit[i];
    return s;
  };
  nums.forEach((v, i) => add(i, v));
  const out = [];
  for (const q of queries) {
    if (q[0] === 'add') add(q[1], q[2]);
    else out.push(prefix(q[1]));
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

struct BIT {
    int n; vector<long long> bit;
    BIT(int n): n(n), bit(n + 1, 0) {}
    void add(int i, long long d) { for (++i; i <= n; i += i & -i) bit[i] += d; }
    long long prefix(int i) { long long s = 0; for (++i; i > 0; i -= i & -i) s += bit[i]; return s; }
};

int main() {
    BIT b(5); vector<int> a = {3,2,-1,6,5};
    for (int i = 0; i < 5; i++) b.add(i, a[i]);
    cout << b.prefix(3) << "\\n";
    return 0;
}`,
        explanation: 'Lowest-set-bit jumps (i & -i) partition prefix intervals into at most log2(n) buckets using only an n + 1 array.',
        dryRun: 'prefix(3) reads bit[4] (covering 1..4) in a single step -> 10.',
        timeComplexity: 'O(log n) per op',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'disjoint-set-union-connectivity',
        title: 'Disjoint Set Union (Dynamic Connectivity)',
        difficulty: 'Medium',
        tags: ['Union-Find', 'DSU', 'Graphs'],
        statement: 'Given n elements (0..n-1) and operations ["union", u, v] and ["connected", u, v], execute them using Union-Find with path compression & union by rank. Return an array of booleans for each "connected" query.',
        inputFormat: 'Integer n and array of operations ops.',
        outputFormat: 'Array of booleans.',
        constraints: ['1 <= n <= 10^5'],
        samples: [
            { input: 'n = 5, ops = [["union",0,1],["union",1,2],["connected",0,2],["connected",0,4],["union",2,4],["connected",0,4]]', output: '[true,false,true]', explanation: '0-1-2 connected first, then linked to 4.', jsArgs: [5, [['union', 0, 1], ['union', 1, 2], ['connected', 0, 2], ['connected', 0, 4], ['union', 2, 4], ['connected', 0, 4]]] },
            { input: 'n = 3, ops = [["connected",0,1],["union",0,1],["connected",0,1]]', output: '[false,true]', explanation: 'Disconnected before union, connected after.', jsArgs: [3, [['connected', 0, 1], ['union', 0, 1], ['connected', 0, 1]]] },
        ],
        hints: [
            'Track parent[i] = i and rank[i] = 0.',
            'find(x) compresses paths directly to the root.',
            'union(u, v) attaches the shorter-rank root under the taller-rank root.',
        ],
        fnName: 'runDSU',
        jsParams: 'n, ops',
        jsSolution: `function runDSU(n, ops) {
  const p = Array.from({ length: n }, (_, i) => i);
  const r = new Int32Array(n);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  const out = [];
  for (const [cmd, u, v] of ops) {
    const a = find(u), b = find(v);
    if (cmd === 'union') {
      if (a !== b) {
        if (r[a] < r[b]) p[a] = b;
        else if (r[a] > r[b]) p[b] = a;
        else { p[b] = a; r[a]++; }
      }
    } else {
      out.push(a === b);
    }
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

struct DSU {
    vector<int> p, r;
    DSU(int n): p(n), r(n, 0) { for (int i = 0; i < n; i++) p[i] = i; }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    void unite(int u, int v) {
        int a = find(u), b = find(v); if (a == b) return;
        if (r[a] < r[b]) swap(a, b);
        p[b] = a; if (r[a] == r[b]) r[a]++;
    }
};

int main() {
    DSU d(5); d.unite(0,1); d.unite(1,2);
    cout << (d.find(0) == d.find(2) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Combining path compression with union by rank yields O(α(n)) inverse-Ackermann amortized time per operation.',
        dryRun: 'union(0,1), union(1,2) -> find(0)==find(2) true; find(0)==find(4) false -> union(2,4) -> true.',
        timeComplexity: 'O(α(n)) per op',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'single-number-xor',
        title: 'Single Number (Bit Manipulation XOR)',
        difficulty: 'Easy',
        tags: ['Bit Manipulation', 'XOR'],
        statement: 'Every element in non-empty integer array nums appears exactly twice except for one unique element. Find that single element in O(n) time and O(1) space.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'The unique integer.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [4,1,2,1,2]', output: '4', explanation: '1^1=0 and 2^2=0 leaving 4.', jsArgs: [[4, 1, 2, 1, 2]] },
            { input: 'nums = [2,2,1]', output: '1', explanation: '1 appears only once.', jsArgs: [[2, 2, 1]] },
        ],
        hints: [
            'XOR is commutative and associative: x ^ x = 0 and x ^ 0 = x.',
            'XOR every element in nums into a single accumulator.',
            'All paired numbers cancel out automatically.',
        ],
        fnName: 'singleNumber',
        jsParams: 'nums',
        jsSolution: `function singleNumber(nums) {
  let ans = 0;
  for (const x of nums) ans ^= x;
  return ans;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int singleNumber(const vector<int>& a) {
    int ans = 0;
    for (int x : a) ans ^= x;
    return ans;
}

int main() {
    cout << singleNumber({4,1,2,1,2}) << "\\n";
    return 0;
}`,
        explanation: 'Self-cancellation of bitwise XOR isolates the sole unpaired element without hash tables.',
        dryRun: '0 ^ 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ 0 ^ 0 = 4.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'counting-bits-dp',
        title: 'Counting Set Bits (0 to N)',
        difficulty: 'Easy',
        tags: ['Bit Manipulation', 'DP'],
        statement: 'Given a non-negative integer n, return an array ans of length n + 1 such that ans[i] is the number of 1-bits (popcount) in the binary representation of i.',
        inputFormat: 'Non-negative integer n.',
        outputFormat: 'Array of set-bit counts for 0..n.',
        constraints: ['0 <= n <= 10^5'],
        samples: [
            { input: 'n = 5', output: '[0,1,1,2,1,2]', explanation: '0(0), 1(1), 10(1), 11(2), 100(1), 101(2).', jsArgs: [5] },
            { input: 'n = 2', output: '[0,1,1]', explanation: '0, 1, 10.', jsArgs: [2] },
        ],
        hints: [
            'Right-shifting i by 1 drops only its least-significant bit (i & 1).',
            'Therefore popcount(i) = popcount(i >> 1) + (i & 1).',
            'Compute every index in O(1) from already computed smaller entries.',
        ],
        fnName: 'countBits',
        jsParams: 'n',
        jsSolution: `function countBits(n) {
  const dp = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1);
  return dp;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> countBits(int n) {
    vector<int> dp(n + 1, 0);
    for (int i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1);
    return dp;
}

int main() {
    for (int x : countBits(5)) cout << x << " ";
    return 0;
}`,
        explanation: 'Bit-shift recurrence computes every integer’s popcount in strictly O(n) total time.',
        dryRun: 'n=5: dp[0]=0, dp[1]=1, dp[2]=dp[1]+0=1, dp[3]=dp[1]+1=2, dp[4]=dp[2]+0=1, dp[5]=dp[2]+1=2.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'maximum-xor-two-numbers',
        title: 'Maximum XOR of Two Numbers (Bitwise Trie)',
        difficulty: 'Hard',
        tags: ['Trie', 'Bit Manipulation'],
        statement: 'Given an array of non-negative integers nums, return the maximum result of nums[i] XOR nums[j] across all pairs (0 <= i <= j < n) in O(32 * n) time.',
        inputFormat: 'Non-negative integer array nums.',
        outputFormat: 'Maximum XOR integer.',
        constraints: ['1 <= nums.length <= 5 * 10^4'],
        samples: [
            { input: 'nums = [3,10,5,25,2,8]', output: '28', explanation: '5 XOR 25 = 28.', jsArgs: [[3, 10, 5, 25, 2, 8]] },
            { input: 'nums = [14,70,53,83,49,91,36,80,92,51,66,70]', output: '127', explanation: 'Maximum XOR pair yields 127.', jsArgs: [[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]] },
        ],
        hints: [
            'Insert all numbers from MSB (bit 30) down to LSB (bit 0) into a binary Trie.',
            'To maximize XOR for x, greedily take the OPPOSITE bit (1 - bit) at every level if that branch exists.',
            'Track the global maximum across all numbers.',
        ],
        fnName: 'findMaximumXOR',
        jsParams: 'nums',
        jsSolution: `function findMaximumXOR(nums) {
  const root = [null, null];
  for (const x of nums) {
    let cur = root;
    for (let b = 30; b >= 0; b--) {
      const bit = (x >> b) & 1;
      if (!cur[bit]) cur[bit] = [null, null];
      cur = cur[bit];
    }
  }
  let best = 0;
  for (const x of nums) {
    let cur = root, val = 0;
    for (let b = 30; b >= 0; b--) {
      const bit = (x >> b) & 1;
      const want = bit ^ 1;
      if (cur[want]) { val |= (1 << b); cur = cur[want]; }
      else cur = cur[bit];
    }
    if (val > best) best = val;
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Node { Node* ch[2]{nullptr, nullptr}; };

int findMaximumXOR(const vector<int>& nums) {
    Node* root = new Node();
    for (int x : nums) {
        Node* c = root;
        for (int b = 30; b >= 0; b--) { int bit = (x >> b) & 1; if (!c->ch[bit]) c->ch[bit] = new Node(); c = c->ch[bit]; }
    }
    int best = 0;
    for (int x : nums) {
        Node* c = root; int val = 0;
        for (int b = 30; b >= 0; b--) {
            int bit = (x >> b) & 1, want = bit ^ 1;
            if (c->ch[want]) { val |= (1 << b); c = c->ch[want]; } else c = c->ch[bit];
        }
        best = max(best, val);
    }
    return best;
}

int main() {
    cout << findMaximumXOR({3,10,5,25,2,8}) << "\\n";
    return 0;
}`,
        explanation: 'Greedily matching complementary bits from MSB to LSB in a binary Trie maximizes XOR in O(31 * n) time.',
        dryRun: '5 (00101) walks opposite bits to 25 (11001) -> 11100_2 = 28.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'word-search-ii-trie',
        title: 'Word Search II (Multi-Word Trie Pruning)',
        difficulty: 'Hard',
        tags: ['Trie', 'Backtracking', 'Matrix'],
        statement: 'Given an m x n character board and a list of words, return all words from the list that can be formed by sequentially adjacent cells without reusing a cell, sorted alphabetically.',
        inputFormat: '2D character array board and string array words.',
        outputFormat: 'Sorted array of found words.',
        constraints: ['1 <= m, n <= 12', '1 <= words.length <= 1000'],
        samples: [
            { input: 'board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]', output: '["eat","oath"]', explanation: '"eat" and "oath" exist on the board.', jsArgs: [[['o', 'a', 'a', 'n'], ['e', 't', 'a', 'e'], ['i', 'h', 'k', 'r'], ['i', 'f', 'l', 'v']], ['oath', 'pea', 'eat', 'rain']] },
            { input: 'board = [["a","b"],["c","d"]], words = ["abcb","abcd","abdc"]', output: '["abdc"]', explanation: 'Only "abdc" forms a valid simple path.', jsArgs: [[['a', 'b'], ['c', 'd']], ['abcb', 'abcd', 'abdc']] },
        ],
        hints: [
            'Insert all dictionary words into a Trie storing word at terminal nodes.',
            'Run a single DFS from each board cell guided by the Trie children.',
            'Null out node.word once found to avoid duplicate results.',
        ],
        fnName: 'findWordsTrie',
        jsParams: 'board, words',
        jsSolution: `function findWordsTrie(board, words) {
  const root = {};
  for (const w of words) {
    let cur = root;
    for (const c of w) cur = cur[c] || (cur[c] = {});
    cur.word = w;
  }
  const R = board.length, C = board[0].length, found = [];
  const g = board.map((r) => [...r]);
  const dfs = (r, c, node) => {
    const ch = g[r][c];
    const next = node[ch];
    if (!next) return;
    if (next.word) { found.push(next.word); next.word = null; }
    g[r][c] = '#';
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] !== '#') dfs(nr, nc, next);
    }
    g[r][c] = ch;
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) dfs(r, c, root);
  return found.sort();
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

struct Node { Node* ch[26]{}; string word; };

void dfs(vector<vector<char>>& b, int r, int c, Node* u, vector<string>& out) {
    char ch = b[r][c]; if (ch == '#' || !u->ch[ch - 'a']) return;
    u = u->ch[ch - 'a'];
    if (!u->word.empty()) { out.push_back(u->word); u->word.clear(); }
    b[r][c] = '#';
    int dr[4]={1,-1,0,0}, dc[4]={0,0,1,-1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nc >= 0 && nr < (int)b.size() && nc < (int)b[0].size()) dfs(b, nr, nc, u, out);
    }
    b[r][c] = ch;
}

int main() {
    cout << "Word Search II Trie Ready\\n";
    return 0;
}`,
        explanation: 'Sharing prefixes across all target words inside a Trie prunes impossible grid paths immediately.',
        dryRun: 'Trie contains "oath","pea","eat","rain"; DFS discovers "oath" and "eat" -> sorted ["eat","oath"].',
        timeComplexity: 'O(m * n * 3^L)',
        spaceComplexity: 'O(total chars)',
    },
    {
        id: 'sparse-table-rmq',
        title: 'Range Minimum Query (Sparse Table)',
        difficulty: 'Hard',
        tags: ['Sparse Table', 'RMQ', 'Bit Manipulation'],
        statement: 'Given a static integer array nums and an array of inclusive queries [L, R], answer every Range Minimum Query in O(1) per query after O(n log n) Sparse Table preprocessing.',
        inputFormat: 'Integer array nums and array of [L, R] queries.',
        outputFormat: 'Array of minimum values for each query.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [4,2,3,7,1,5,3,3,9,6], queries = [[0,3],[4,9],[1,6]]', output: '[2,1,1]', explanation: 'Min in [0..3]=2, [4..9]=1, [1..6]=1.', jsArgs: [[4, 2, 3, 7, 1, 5, 3, 3, 9, 6], [[0, 3], [4, 9], [1, 6]]] },
            { input: 'nums = [10,5,8,2,9], queries = [[0,2],[2,4]]', output: '[5,2]', explanation: 'Min([10,5,8])=5, Min([8,2,9])=2.', jsArgs: [[10, 5, 8, 2, 9], [[0, 2], [2, 4]]] },
        ],
        hints: [
            'st[k][i] stores the minimum of the subarray starting at i of length 2^k.',
            'Build st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]).',
            'Answer [L, R] with k = floor(log2(R - L + 1)) as Math.min(st[k][L], st[k][R - (1 << k) + 1]).',
        ],
        fnName: 'rangeMinQueries',
        jsParams: 'nums, queries',
        jsSolution: `function rangeMinQueries(nums, queries) {
  const n = nums.length;
  const K = Math.floor(Math.log2(n)) + 1;
  const st = Array.from({ length: K }, () => new Int32Array(n));
  for (let i = 0; i < n; i++) st[0][i] = nums[i];
  for (let k = 1; k < K; k++) {
    const step = 1 << (k - 1);
    for (let i = 0; i + (1 << k) <= n; i++) {
      st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + step]);
    }
  }
  return queries.map(([l, r]) => {
    const k = Math.floor(Math.log2(r - l + 1));
    return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
  });
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>
using namespace std;

vector<int> rmq(const vector<int>& a, const vector<pair<int,int>>& qs) {
    int n = a.size(), K = (int)log2(n) + 1;
    vector<vector<int>> st(K, vector<int>(n));
    st[0] = a;
    for (int k = 1; k < K; k++)
        for (int i = 0; i + (1 << k) <= n; i++)
            st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
    vector<int> out;
    for (auto [l, r] : qs) {
        int k = (int)log2(r - l + 1);
        out.push_back(min(st[k][l], st[k][r - (1 << k) + 1]));
    }
    return out;
}

int main() {
    for (int x : rmq({4,2,3,7,1,5,3,3,9,6}, {{0,3},{4,9},{1,6}})) cout << x << " ";
    return 0;
}`,
        explanation: 'Because min is idempotent, overlapping two power-of-two blocks answers static RMQ in strict O(1) time.',
        dryRun: 'Query [1,6] (len 6, k=2, block=4): min(st[2][1], st[2][3]) = min(1, 1) = 1.',
        timeComplexity: 'O(n log n) build, O(1) query',
        spaceComplexity: 'O(n log n)',
    },
    {
        id: 'travelling-salesman-bitmask-dp',
        title: 'Shortest Hamiltonian Tour (Bitmask DP / TSP)',
        difficulty: 'Hard',
        tags: ['Bitmask DP', 'Graphs', 'NP-Hard'],
        statement: 'Given an n x n distance matrix cost between n cities (0..n-1), return the minimum cost of a closed tour starting at city 0, visiting every city exactly once, and returning to city 0.',
        inputFormat: 'n x n integer matrix cost.',
        outputFormat: 'Minimum closed tour cost.',
        constraints: ['2 <= n <= 14'],
        samples: [
            { input: 'cost = [[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]', output: '80', explanation: 'Tour 0 -> 1 -> 3 -> 2 -> 0 = 10 + 25 + 30 + 15 = 80.', jsArgs: [[[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]] },
            { input: 'cost = [[0,5,9],[5,0,6],[9,6,0]]', output: '20', explanation: '0 -> 1 -> 2 -> 0 = 5 + 6 + 9 = 20.', jsArgs: [[[0, 5, 9], [5, 0, 6], [9, 6, 0]]] },
        ],
        hints: [
            'Encode the visited city set as an n-bit integer mask.',
            'State dp[mask][u] = minimum cost to visit subset mask and end at city u.',
            'Transition to each unvisited city v: dp[mask | (1 << v)][v] = min(..., dp[mask][u] + cost[u][v]), then close the loop back to 0.',
        ],
        fnName: 'tspMinCost',
        jsParams: 'cost',
        jsSolution: `function tspMinCost(cost) {
  const n = cost.length, full = (1 << n) - 1;
  const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(Infinity));
  dp[1][0] = 0;
  for (let mask = 1; mask <= full; mask++) {
    for (let u = 0; u < n; u++) {
      if (dp[mask][u] === Infinity) continue;
      for (let v = 0; v < n; v++) {
        if (mask & (1 << v)) continue;
        const nm = mask | (1 << v);
        if (dp[mask][u] + cost[u][v] < dp[nm][v]) {
          dp[nm][v] = dp[mask][u] + cost[u][v];
        }
      }
    }
  }
  let best = Infinity;
  for (let u = 1; u < n; u++) best = Math.min(best, dp[full][u] + cost[u][0]);
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int tsp(const vector<vector<int>>& c) {
    int n = c.size(), full = (1 << n) - 1, INF = 1e9;
    vector<vector<int>> dp(1 << n, vector<int>(n, INF));
    dp[1][0] = 0;
    for (int mask = 1; mask <= full; mask++)
        for (int u = 0; u < n; u++) if (dp[mask][u] < INF)
            for (int v = 0; v < n; v++) if (!(mask & (1 << v)))
                dp[mask | (1 << v)][v] = min(dp[mask | (1 << v)][v], dp[mask][u] + c[u][v]);
    int ans = INF;
    for (int u = 1; u < n; u++) ans = min(ans, dp[full][u] + c[u][0]);
    return ans;
}

int main() {
    cout << tsp({{0,10,15,20},{10,0,35,25},{15,35,0,30},{20,25,30,0}}) << "\\n";
    return 0;
}`,
        explanation: 'Held–Karp bitmask DP reduces factorial O(n!) permutations to O(n^2 * 2^n) subset states.',
        dryRun: '4 cities: dp[1111][2]=65 (0->1->3->2) + cost[2][0](15) = 80.',
        timeComplexity: 'O(n^2 * 2^n)',
        spaceComplexity: 'O(n * 2^n)',
    },
];
export const ADVANCED_PROBLEMS = buildTopicProblems('advanced', 'Advanced Data Structures & Algorithms', 191, SEEDS);
