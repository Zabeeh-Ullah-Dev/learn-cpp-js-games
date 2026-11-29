import { buildTopicProblems } from './builder';
const BUILD_TREE_JS = `function buildTree(arr) {
  if (!arr || !arr.length || arr[0] === null) return null;
  const root = { val: arr[0], left: null, right: null };
  const q = [root];
  let i = 1;
  while (q.length && i < arr.length) {
    const cur = q.shift();
    if (i < arr.length && arr[i] !== null) { cur.left = { val: arr[i], left: null, right: null }; q.push(cur.left); }
    i++;
    if (i < arr.length && arr[i] !== null) { cur.right = { val: arr[i], left: null, right: null }; q.push(cur.right); }
    i++;
  }
  return root;
}`;
const SEEDS = [
    {
        id: 'binary-tree-inorder-traversal',
        title: 'Binary Tree Inorder Traversal',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS', 'Stack'],
        statement: 'Given a binary tree represented as a level-order array (with null for missing children), return its inorder traversal (Left → Root → Right).',
        inputFormat: 'Level-order array tree (integers and nulls).',
        outputFormat: 'Array of node values in inorder sequence.',
        constraints: ['0 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [1,null,2,3]', output: '[1,3,2]', explanation: '1 has right child 2, which has left child 3 -> [1,3,2].', jsArgs: [[1, null, 2, 3]] },
            { input: 'tree = [4,2,6,1,3,5,7]', output: '[1,2,3,4,5,6,7]', explanation: 'Inorder of a BST yields sorted order.', jsArgs: [[4, 2, 6, 1, 3, 5, 7]] },
        ],
        hints: [
            'Inorder visits left subtree, then node value, then right subtree.',
            'Iteratively push left spines onto a stack, pop and visit, then step right.',
            'Each node is pushed and popped once -> O(n).',
        ],
        fnName: 'inorderTraversal',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function inorderTraversal(tree) {
  const root = buildTree(tree);
  const res = [], st = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop();
    res.push(cur.val);
    cur = cur.right;
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

vector<int> inorder(TreeNode* root) {
    vector<int> res; stack<TreeNode*> st; TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop(); res.push_back(cur->val); cur = cur->right;
    }
    return res;
}

int main() {
    TreeNode a(1), b(2), c(3); a.right = &b; b.left = &c;
    for (int x : inorder(&a)) cout << x << " ";
    return 0;
}`,
        explanation: 'Simulating the call stack explicitly traverses Left → Node → Right in O(n) time and O(h) height space.',
        dryRun: '[1,null,2,3]: push 1 -> pop 1 -> right 2 -> push 2,3 -> pop 3 -> pop 2 -> [1,3,2].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'binary-tree-level-order',
        title: 'Binary Tree Level Order Traversal (BFS)',
        difficulty: 'Medium',
        tags: ['Trees', 'BFS', 'Queue'],
        statement: 'Given a binary tree as a level-order array, return its nodes grouped level by level from left to right.',
        inputFormat: 'Level-order array tree.',
        outputFormat: '2D array where element k contains level k node values.',
        constraints: ['0 <= tree.length <= 2000'],
        samples: [
            { input: 'tree = [3,9,20,null,null,15,7]', output: '[[3],[9,20],[15,7]]', explanation: '3 levels grouped cleanly.', jsArgs: [[3, 9, 20, null, null, 15, 7]] },
            { input: 'tree = [1]', output: '[[1]]', explanation: 'Single root level.', jsArgs: [[1]] },
        ],
        hints: [
            'Initialize a FIFO queue with root.',
            'At each iteration, snapshot size = queue.length to process exactly one depth level.',
            'Push each popped node’s non-null left and right children.',
        ],
        fnName: 'levelOrder',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function levelOrder(tree) {
  const root = buildTree(tree);
  if (!root) return [];
  const res = [], q = [root];
  while (q.length) {
    const size = q.length, level = [];
    for (let i = 0; i < size; i++) {
      const node = q.shift();
      level.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> out; if (!root) return out;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        int sz = q.size(); vector<int> lvl;
        while (sz--) {
            auto* u = q.front(); q.pop(); lvl.push_back(u->val);
            if (u->left) q.push(u->left);
            if (u->right) q.push(u->right);
        }
        out.push_back(lvl);
    }
    return out;
}

int main() {
    TreeNode r(3), a(9), b(20); r.left = &a; r.right = &b;
    cout << levelOrder(&r).size() << "\\n";
    return 0;
}`,
        explanation: 'Breadth-first traversal snapshots queue size per frontier to isolate each tree depth in O(n) time.',
        dryRun: '[3,9,20,null,null,15,7]: lvl0=[3], lvl1=[9,20], lvl2=[15,7].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(w)',
    },
    {
        id: 'maximum-depth-binary-tree',
        title: 'Maximum Depth of Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS', 'Recursion'],
        statement: 'Given a binary tree as a level-order array, return its maximum depth (number of nodes along the longest path from root to leaf).',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Integer maximum depth.',
        constraints: ['0 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [3,9,20,null,null,15,7]', output: '3', explanation: 'Longest root-to-leaf path has 3 nodes.', jsArgs: [[3, 9, 20, null, null, 15, 7]] },
            { input: 'tree = []', output: '0', explanation: 'Empty tree has depth 0.', jsArgs: [[]] },
        ],
        hints: [
            'Depth of null is 0.',
            'Depth of a node is 1 + Math.max(depth(left), depth(right)).',
            'Post-order recursion computes this cleanly in O(n).',
        ],
        fnName: 'maxDepth',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function maxDepth(tree) {
  const depth = (n) => (!n ? 0 : 1 + Math.max(depth(n.left), depth(n.right)));
  return depth(buildTree(tree));
}`,
        cppSolution: `#include <iostream>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int maxDepth(TreeNode* r) { return r ? 1 + max(maxDepth(r->left), maxDepth(r->right)) : 0; }

int main() {
    TreeNode r(3), a(9), b(20); r.left = &a; r.right = &b;
    cout << maxDepth(&r) << "\\n";
    return 0;
}`,
        explanation: 'Tree height satisfies the optimal substructure height(u) = 1 + max(height(left), height(right)).',
        dryRun: 'depth(15)=1, depth(7)=1 -> depth(20)=2, depth(9)=1 -> depth(3)=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'diameter-of-binary-tree',
        title: 'Diameter of Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS'],
        statement: 'Return the diameter of a binary tree: the length (number of edges) of the longest path between any two nodes in the tree.',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Integer diameter in edges.',
        constraints: ['1 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [1,2,3,4,5]', output: '3', explanation: 'Path 4->2->1->3 (or 5->2->1->3) has 3 edges.', jsArgs: [[1, 2, 3, 4, 5]] },
            { input: 'tree = [1,2]', output: '1', explanation: 'Single edge 1-2.', jsArgs: [[1, 2]] },
        ],
        hints: [
            'The longest path through node u has length leftHeight + rightHeight.',
            'Compute subtree heights bottom-up and update global best = Math.max(best, L + R).',
            'Return 1 + Math.max(L, R) upward to the parent.',
        ],
        fnName: 'diameterOfBinaryTree',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function diameterOfBinaryTree(tree) {
  let best = 0;
  const h = (n) => {
    if (!n) return 0;
    const L = h(n.left), R = h(n.right);
    best = Math.max(best, L + R);
    return 1 + Math.max(L, R);
  };
  h(buildTree(tree));
  return best;
}`,
        cppSolution: `#include <iostream>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int dfs(TreeNode* r, int& best) {
    if (!r) return 0;
    int L = dfs(r->left, best), R = dfs(r->right, best);
    best = max(best, L + R);
    return 1 + max(L, R);
}

int main() {
    TreeNode n1(1), n2(2), n3(3), n4(4), n5(5);
    n1.left=&n2; n1.right=&n3; n2.left=&n4; n2.right=&n5;
    int best = 0; dfs(&n1, best); cout << best << "\\n";
    return 0;
}`,
        explanation: 'A single post-order DFS computes every node’s height while recording the maximum left + right bridge path.',
        dryRun: 'At node 2: L=1, R=1 -> best=2; at node 1: L=2, R=1 -> best=3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'balanced-binary-tree',
        title: 'Check Height-Balanced Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS'],
        statement: 'Return true if the binary tree is height-balanced (for every node, the heights of left and right subtrees differ by at most 1).',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Boolean true or false.',
        constraints: ['0 <= tree.length <= 5000'],
        samples: [
            { input: 'tree = [3,9,20,null,null,15,7]', output: 'true', explanation: 'All subtrees differ by at most 1.', jsArgs: [[3, 9, 20, null, null, 15, 7]] },
            { input: 'tree = [1,2,2,3,3,null,null,4,4]', output: 'false', explanation: 'Left subtree height is 3 vs right height 1.', jsArgs: [[1, 2, 2, 3, 3, null, null, 4, 4]] },
        ],
        hints: [
            'Avoid recomputing height from every node (which takes O(n^2)).',
            'Return -1 as a sentinel error code bottom-up as soon as an imbalance is found.',
            'Tree is balanced iff check(root) !== -1.',
        ],
        fnName: 'isBalancedTree',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function isBalancedTree(tree) {
  const check = (n) => {
    if (!n) return 0;
    const L = check(n.left);
    if (L === -1) return -1;
    const R = check(n.right);
    if (R === -1 || Math.abs(L - R) > 1) return -1;
    return 1 + Math.max(L, R);
  };
  return check(buildTree(tree)) !== -1;
}`,
        cppSolution: `#include <iostream>
#include <cmath>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int check(TreeNode* r) {
    if (!r) return 0;
    int L = check(r->left); if (L == -1) return -1;
    int R = check(r->right); if (R == -1 || abs(L - R) > 1) return -1;
    return 1 + max(L, R);
}

int main() {
    TreeNode r(3), a(9), b(20); r.left = &a; r.right = &b;
    cout << (check(&r) != -1 ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Propagating -1 immediately short-circuits unbalanced branches, validating the whole tree in O(n).',
        dryRun: '[1,2,2,3,3,null,null,4,4]: node 2 sees L=2, R=0 (diff 2) -> returns -1 -> false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'invert-binary-tree',
        title: 'Invert (Mirror) Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS', 'Recursion'],
        statement: 'Invert a binary tree (swap every node’s left and right subtrees) and return the inverted tree’s level-order values (trimmed of trailing nulls).',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Level-order array of inverted tree.',
        constraints: ['0 <= tree.length <= 2000'],
        samples: [
            { input: 'tree = [4,2,7,1,3,6,9]', output: '[4,7,2,9,6,3,1]', explanation: 'Every level is mirrored left-to-right.', jsArgs: [[4, 2, 7, 1, 3, 6, 9]] },
            { input: 'tree = [2,1,3]', output: '[2,3,1]', explanation: 'Children 1 and 3 swap places.', jsArgs: [[2, 1, 3]] },
        ],
        hints: [
            'Swap node.left and node.right, then recursively invert both children.',
            'Serialize back to trimmed level-order array.',
            'Each node is visited once in O(n) time.',
        ],
        fnName: 'invertTree',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function invertTree(tree) {
  const root = buildTree(tree);
  if (!root) return [];
  const inv = (n) => {
    if (!n) return;
    [n.left, n.right] = [n.right, n.left];
    inv(n.left); inv(n.right);
  };
  inv(root);
  const out = [], q = [root];
  while (q.length) {
    const cur = q.shift();
    if (!cur) { out.push(null); continue; }
    out.push(cur.val);
    q.push(cur.left, cur.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}`,
        cppSolution: `#include <iostream>
#include <utility>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

TreeNode* invertTree(TreeNode* r) {
    if (!r) return nullptr;
    swap(r->left, r->right);
    invertTree(r->left); invertTree(r->right);
    return r;
}

int main() {
    TreeNode r(2), a(1), b(3); r.left = &a; r.right = &b;
    invertTree(&r); cout << r.left->val << " " << r.right->val << "\\n";
    return 0;
}`,
        explanation: 'Recursively swapping child pointers mirrors the entire tree structure in linear time.',
        dryRun: '[4,2,7,1,3,6,9] -> root swaps (7,2), 7 swaps (9,6), 2 swaps (3,1) -> [4,7,2,9,6,3,1].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'symmetric-binary-tree',
        title: 'Symmetric Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS'],
        statement: 'Given a binary tree, return true if it is a mirror image of itself around its center.',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Boolean true or false.',
        constraints: ['0 <= tree.length <= 2000'],
        samples: [
            { input: 'tree = [1,2,2,3,4,4,3]', output: 'true', explanation: 'Left and right subtrees mirror each other.', jsArgs: [[1, 2, 2, 3, 4, 4, 3]] },
            { input: 'tree = [1,2,2,null,3,null,3]', output: 'false', explanation: 'Both 3s are right children, not mirrored.', jsArgs: [[1, 2, 2, null, 3, null, 3]] },
        ],
        hints: [
            'Write a two-node recursive helper isMirror(a, b).',
            'Both null -> true; one null or values differ -> false.',
            'Compare outer children (a.left, b.right) AND inner children (a.right, b.left).',
        ],
        fnName: 'isSymmetricTree',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function isSymmetricTree(tree) {
  const root = buildTree(tree);
  const mirror = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return !root || mirror(root.left, root.right);
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

bool mirror(TreeNode* a, TreeNode* b) {
    if (!a && !b) return true;
    if (!a || !b || a->val != b->val) return false;
    return mirror(a->left, b->right) && mirror(a->right, b->left);
}

int main() {
    TreeNode r(1), a(2), b(2); r.left = &a; r.right = &b;
    cout << (mirror(r.left, r.right) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Paired mirror comparison checks outer and inner subtree symmetry simultaneously in O(n) time.',
        dryRun: '[1,2,2,3,4,4,3]: (2,2) ok -> (3,3) ok & (4,4) ok -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'validate-bst',
        title: 'Validate Binary Search Tree',
        difficulty: 'Medium',
        tags: ['BST', 'Trees', 'DFS'],
        statement: 'Given a binary tree, determine if it is a strictly valid Binary Search Tree (all left descendants < node.val < all right descendants).',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [2,1,3]', output: 'true', explanation: '1 < 2 < 3.', jsArgs: [[2, 1, 3]] },
            { input: 'tree = [5,1,4,null,null,3,6]', output: 'false', explanation: 'Right child 4 is less than root 5.', jsArgs: [[5, 1, 4, null, null, 3, 6]] },
        ],
        hints: [
            'Checking only immediate children is insufficient — a deep right-left descendant can violate an ancestor’s bound.',
            'Pass strict (minBound, maxBound) intervals down the recursion.',
            'Left child updates maxBound = node.val; right child updates minBound = node.val.',
        ],
        fnName: 'isValidBST',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function isValidBST(tree) {
  const valid = (n, lo, hi) => {
    if (!n) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
  };
  return valid(buildTree(tree), -Infinity, Infinity);
}`,
        cppSolution: `#include <iostream>
#include <climits>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

bool valid(TreeNode* r, long long lo, long long hi) {
    if (!r) return true;
    if (r->val <= lo || r->val >= hi) return false;
    return valid(r->left, lo, r->val) && valid(r->right, r->val, hi);
}

int main() {
    TreeNode r(2), a(1), b(3); r.left = &a; r.right = &b;
    cout << (valid(&r, LLONG_MIN, LLONG_MAX) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Top-down open-interval propagation enforces global ancestor ordering invariants across the entire tree.',
        dryRun: '[5,1,4,null,null,3,6]: right child 4 must be in (5, +inf) -> fails -> false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'lowest-common-ancestor-binary-tree',
        title: 'Lowest Common Ancestor of a Binary Tree',
        difficulty: 'Medium',
        tags: ['Trees', 'DFS', 'LCA'],
        statement: 'Given a binary tree with unique node values and two values p and q present in the tree, return the value of their Lowest Common Ancestor (LCA).',
        inputFormat: 'Level-order array tree and integers p, q.',
        outputFormat: 'Integer value of the LCA node.',
        constraints: ['2 <= tree.length <= 10^4', 'All values unique'],
        samples: [
            { input: 'tree = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1', output: '3', explanation: '3 is the lowest ancestor of 5 and 1.', jsArgs: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1] },
            { input: 'tree = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 4', output: '5', explanation: 'A node can be an ancestor of itself.', jsArgs: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4] },
        ],
        hints: [
            'If current node is null, p, or q, return current node.',
            'Recurse into left and right subtrees.',
            'If BOTH sides return non-null, current node is the split point (LCA); otherwise propagate whichever side is non-null.',
        ],
        fnName: 'lowestCommonAncestor',
        jsParams: 'tree, p, q',
        jsSolution: `${BUILD_TREE_JS}
function lowestCommonAncestor(tree, p, q) {
  const lca = (n) => {
    if (!n || n.val === p || n.val === q) return n;
    const L = lca(n.left), R = lca(n.right);
    if (L && R) return n;
    return L || R;
  };
  const ans = lca(buildTree(tree));
  return ans ? ans.val : -1;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

TreeNode* lca(TreeNode* r, int p, int q) {
    if (!r || r->val == p || r->val == q) return r;
    TreeNode *L = lca(r->left, p, q), *R = lca(r->right, p, q);
    if (L && R) return r;
    return L ? L : R;
}

int main() {
    TreeNode r(3), a(5), b(1); r.left = &a; r.right = &b;
    cout << lca(&r, 5, 1)->val << "\\n";
    return 0;
}`,
        explanation: 'Post-order bubbling detects the exact deepest node where p and q appear in opposite subtrees (or one is an ancestor of the other).',
        dryRun: 'p=5, q=1: node 3 gets L=5 and R=1 -> both non-null -> returns 3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'kth-smallest-in-bst',
        title: 'Kth Smallest Element in a BST',
        difficulty: 'Medium',
        tags: ['BST', 'Trees', 'Inorder'],
        statement: 'Given a Binary Search Tree and a positive integer k, return the kth smallest element (1-indexed) in the BST.',
        inputFormat: 'Level-order BST array tree and integer k.',
        outputFormat: 'Integer value of kth smallest node.',
        constraints: ['1 <= k <= nodes <= 10^4'],
        samples: [
            { input: 'tree = [3,1,4,null,2], k = 1', output: '1', explanation: 'Inorder [1,2,3,4], 1st is 1.', jsArgs: [[3, 1, 4, null, 2], 1] },
            { input: 'tree = [5,3,6,2,4,null,null,1], k = 3', output: '3', explanation: 'Inorder [1,2,3,4,5,6], 3rd is 3.', jsArgs: [[5, 3, 6, 2, 4, null, null, 1], 3] },
        ],
        hints: [
            'Inorder traversal of a BST visits elements in strictly ascending order.',
            'Use an iterative stack and decrement k on every pop.',
            'Stop immediately when k === 0 (O(h + k) time).',
        ],
        fnName: 'kthSmallestBST',
        jsParams: 'tree, k',
        jsSolution: `${BUILD_TREE_JS}
function kthSmallestBST(tree, k) {
  let cur = buildTree(tree);
  const st = [];
  while (cur || st.length) {
    while (cur) { st.push(cur); cur = cur.left; }
    cur = st.pop();
    if (--k === 0) return cur.val;
    cur = cur.right;
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <stack>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int kthSmallest(TreeNode* root, int k) {
    stack<TreeNode*> st; TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (--k == 0) return cur->val;
        cur = cur->right;
    }
    return -1;
}

int main() {
    TreeNode r(3), a(1), b(4); r.left = &a; r.right = &b;
    cout << kthSmallest(&r, 2) << "\\n";
    return 0;
}`,
        explanation: 'Early-exit iterative inorder visits only the smallest k elements instead of traversing the whole tree.',
        dryRun: '[5,3,6,2,4,null,null,1], k=3: pops 1(k=2), 2(k=1), 3(k=0) -> returns 3.',
        timeComplexity: 'O(h + k)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'binary-tree-right-side-view',
        title: 'Binary Tree Right Side View',
        difficulty: 'Medium',
        tags: ['Trees', 'BFS'],
        statement: 'Standing on the right side of a binary tree, return the values of the nodes visible from top to bottom (the rightmost node at every depth).',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Array of visible node values.',
        constraints: ['0 <= tree.length <= 2000'],
        samples: [
            { input: 'tree = [1,2,3,null,5,null,4]', output: '[1,3,4]', explanation: 'Rightmost per level: 1, 3, 4.', jsArgs: [[1, 2, 3, null, 5, null, 4]] },
            { input: 'tree = [1,2,3,4]', output: '[1,3,4]', explanation: 'Node 4 is visible at depth 2.', jsArgs: [[1, 2, 3, 4]] },
        ],
        hints: [
            'Perform BFS level by level.',
            'For each level of size s, record the value of the last node (i === s - 1).',
            'Alternatively run right-first DFS recording the first node seen at each depth.',
        ],
        fnName: 'rightSideView',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function rightSideView(tree) {
  const root = buildTree(tree);
  if (!root) return [];
  const res = [], q = [root];
  while (q.length) {
    const sz = q.length;
    for (let i = 0; i < sz; i++) {
      const u = q.shift();
      if (i === sz - 1) res.push(u.val);
      if (u.left) q.push(u.left);
      if (u.right) q.push(u.right);
    }
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

vector<int> rightSideView(TreeNode* root) {
    vector<int> out; if (!root) return out;
    queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            auto* u = q.front(); q.pop();
            if (i == sz - 1) out.push_back(u->val);
            if (u->left) q.push(u->left);
            if (u->right) q.push(u->right);
        }
    }
    return out;
}

int main() {
    TreeNode r(1), a(2), b(3); r.left = &a; r.right = &b;
    for (int x : rightSideView(&r)) cout << x << " ";
    return 0;
}`,
        explanation: 'Capturing the final element of every BFS depth frontier yields the exact right-side silhouette.',
        dryRun: '[1,2,3,null,5,null,4]: lvl0 last=1, lvl1 last=3, lvl2 last=4 -> [1,3,4].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(w)',
    },
    {
        id: 'binary-tree-maximum-path-sum',
        title: 'Binary Tree Maximum Path Sum',
        difficulty: 'Hard',
        tags: ['Trees', 'DFS', 'Dynamic Programming'],
        statement: 'A path in a binary tree is any sequence of connected nodes (without repeating nodes). Return the maximum path sum across any non-empty path.',
        inputFormat: 'Level-order array tree (may contain negative values).',
        outputFormat: 'Maximum path sum integer.',
        constraints: ['1 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [-10,9,20,null,null,15,7]', output: '42', explanation: 'Path 15 -> 20 -> 7 has sum 42.', jsArgs: [[-10, 9, 20, null, null, 15, 7]] },
            { input: 'tree = [1,2,3]', output: '6', explanation: 'Path 2 -> 1 -> 3 sums to 6.', jsArgs: [[1, 2, 3]] },
        ],
        hints: [
            'A negative branch contribution should be clamped to 0 (ignored).',
            'At node u, the best arch through u is u.val + max(0, leftGain) + max(0, rightGain).',
            'Return only ONE downward branch u.val + max(0, leftGain, rightGain) to u’s parent.',
        ],
        fnName: 'maxPathSum',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function maxPathSum(tree) {
  let best = -Infinity;
  const gain = (n) => {
    if (!n) return 0;
    const L = Math.max(0, gain(n.left));
    const R = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + L + R);
    return n.val + Math.max(L, R);
  };
  gain(buildTree(tree));
  return best;
}`,
        cppSolution: `#include <iostream>
#include <climits>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int gain(TreeNode* r, int& best) {
    if (!r) return 0;
    int L = max(0, gain(r->left, best)), R = max(0, gain(r->right, best));
    best = max(best, r->val + L + R);
    return r->val + max(L, R);
}

int main() {
    TreeNode r(-10), a(9), b(20), c(15), d(7);
    r.left=&a; r.right=&b; b.left=&c; b.right=&d;
    int best = INT_MIN; gain(&r, best); cout << best << "\\n";
    return 0;
}`,
        explanation: 'Separating the arch value (used to update the global answer) from the single-branch gain (returned upward) solves tree DP in O(n).',
        dryRun: 'At 20: L=15, R=7 -> arch=42 (best=42), returns 35 upward; at -10: L=9, R=35 -> arch=34 -> max=42.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'path-sum-root-to-leaf',
        title: 'Root-to-Leaf Path Sum',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS'],
        statement: 'Given a binary tree and an integer targetSum, return true if there exists a root-to-leaf path whose node values add up to targetSum.',
        inputFormat: 'Level-order array tree and integer targetSum.',
        outputFormat: 'Boolean true or false.',
        constraints: ['0 <= tree.length <= 5000'],
        samples: [
            { input: 'tree = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22', output: 'true', explanation: '5->4->11->2 sums to 22.', jsArgs: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], 22] },
            { input: 'tree = [1,2,3], targetSum = 5', output: 'false', explanation: 'Paths sum to 3 and 4.', jsArgs: [[1, 2, 3], 5] },
        ],
        hints: [
            'Subtract node.val from remaining target as you descend.',
            'Only check rem === node.val when BOTH node.left and node.right are null (a true leaf).',
            'Return dfs(left, rem - val) || dfs(right, rem - val).',
        ],
        fnName: 'hasPathSum',
        jsParams: 'tree, targetSum',
        jsSolution: `${BUILD_TREE_JS}
function hasPathSum(tree, targetSum) {
  const dfs = (n, rem) => {
    if (!n) return false;
    if (!n.left && !n.right) return rem === n.val;
    return dfs(n.left, rem - n.val) || dfs(n.right, rem - n.val);
  };
  return dfs(buildTree(tree), targetSum);
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

bool hasPathSum(TreeNode* r, int rem) {
    if (!r) return false;
    if (!r->left && !r->right) return rem == r->val;
    return hasPathSum(r->left, rem - r->val) || hasPathSum(r->right, rem - r->val);
}

int main() {
    TreeNode r(1), a(2), b(3); r.left = &a; r.right = &b;
    cout << (hasPathSum(&r, 4) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Checking remaining sum strictly at leaf nodes prevents matching partial root-to-internal paths.',
        dryRun: '5(rem 22) -> 4(17) -> 11(13) -> 2(2==2, leaf) -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'construct-tree-preorder-inorder',
        title: 'Construct Binary Tree from Preorder & Inorder',
        difficulty: 'Medium',
        tags: ['Trees', 'Divide & Conquer', 'Hashing'],
        statement: 'Given preorder and inorder traversal arrays of a binary tree with unique values, reconstruct the tree and return its postorder traversal.',
        inputFormat: 'Two integer arrays preorder and inorder.',
        outputFormat: 'Postorder traversal array of the reconstructed tree.',
        constraints: ['1 <= preorder.length == inorder.length <= 3000'],
        samples: [
            { input: 'preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]', output: '[9,15,7,20,3]', explanation: 'Root 3, left 9, right subtree (20 -> 15,7) gives postorder [9,15,7,20,3].', jsArgs: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]] },
            { input: 'preorder = [1,2,3], inorder = [2,1,3]', output: '[2,3,1]', explanation: 'Root 1 with children 2 and 3.', jsArgs: [[1, 2, 3], [2, 1, 3]] },
        ],
        hints: [
            'The next element of preorder is always the root of the current subtree.',
            'Locate that root in inorder (via a precomputed Hash Map in O(1)) to split left and right subtrees.',
            'Build left subtree first, then right subtree, then append root value for postorder.',
        ],
        fnName: 'buildTreePostorder',
        jsParams: 'preorder, inorder',
        jsSolution: `function buildTreePostorder(preorder, inorder) {
  const idxMap = new Map();
  inorder.forEach((v, i) => idxMap.set(v, i));
  let preIdx = 0;
  const post = [];
  const build = (l, r) => {
    if (l > r) return;
    const rootVal = preorder[preIdx++];
    const mid = idxMap.get(rootVal);
    build(l, mid - 1);
    build(mid + 1, r);
    post.push(rootVal);
  };
  build(0, inorder.length - 1);
  return post;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

void build(const vector<int>& pre, unordered_map<int,int>& mp, int& pi, int l, int r, vector<int>& post) {
    if (l > r) return;
    int root = pre[pi++], mid = mp[root];
    build(pre, mp, pi, l, mid - 1, post);
    build(pre, mp, pi, mid + 1, r, post);
    post.push_back(root);
}

int main() {
    vector<int> pre = {3,9,20,15,7}, in = {9,3,15,20,7}, post;
    unordered_map<int,int> mp; for (int i = 0; i < (int)in.size(); i++) mp[in[i]] = i;
    int pi = 0; build(pre, mp, pi, 0, in.size() - 1, post);
    for (int x : post) cout << x << " ";
    return 0;
}`,
        explanation: 'Hash-indexed inorder splits avoid linear scans, reconstructing the exact binary tree in O(n) time.',
        dryRun: 'root=3 (mid=1) -> left [9] pushes 9 -> right [15,20,7] pushes 15,7,20 -> pushes 3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'zigzag-level-order-traversal',
        title: 'Binary Tree Zigzag Level Order Traversal',
        difficulty: 'Medium',
        tags: ['Trees', 'BFS'],
        statement: 'Return the zigzag level order traversal of a binary tree: left-to-right on level 0, right-to-left on level 1, alternating each depth.',
        inputFormat: 'Level-order array tree.',
        outputFormat: '2D array of zigzag levels.',
        constraints: ['0 <= tree.length <= 2000'],
        samples: [
            { input: 'tree = [3,9,20,null,null,15,7]', output: '[[3],[20,9],[15,7]]', explanation: 'Level 1 is reversed to [20, 9].', jsArgs: [[3, 9, 20, null, null, 15, 7]] },
            { input: 'tree = [1,2,3,4,5,6,7]', output: '[[1],[3,2],[4,5,6,7]]', explanation: 'Alternates direction every depth.', jsArgs: [[1, 2, 3, 4, 5, 6, 7]] },
        ],
        hints: [
            'Run standard BFS level by level.',
            'Maintain a boolean leftToRight flipped after every level.',
            'Place values at index i when leftToRight is true, or (size - 1 - i) when false.',
        ],
        fnName: 'zigzagLevelOrder',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function zigzagLevelOrder(tree) {
  const root = buildTree(tree);
  if (!root) return [];
  const res = [], q = [root];
  let ltr = true;
  while (q.length) {
    const sz = q.length, lvl = new Array(sz);
    for (let i = 0; i < sz; i++) {
      const u = q.shift();
      lvl[ltr ? i : sz - 1 - i] = u.val;
      if (u.left) q.push(u.left);
      if (u.right) q.push(u.right);
    }
    res.push(lvl);
    ltr = !ltr;
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

vector<vector<int>> zigzag(TreeNode* root) {
    vector<vector<int>> out; if (!root) return out;
    queue<TreeNode*> q; q.push(root); bool ltr = true;
    while (!q.empty()) {
        int sz = q.size(); vector<int> lvl(sz);
        for (int i = 0; i < sz; i++) {
            auto* u = q.front(); q.pop();
            lvl[ltr ? i : sz - 1 - i] = u->val;
            if (u->left) q.push(u->left);
            if (u->right) q.push(u->right);
        }
        out.push_back(lvl); ltr = !ltr;
    }
    return out;
}

int main() {
    TreeNode r(3), a(9), b(20); r.left = &a; r.right = &b;
    cout << zigzag(&r)[1][0] << "\\n";
    return 0;
}`,
        explanation: 'Writing directly into mirrored array indices reverses odd depths in O(1) without calling reverse().',
        dryRun: '[3,9,20,null,null,15,7]: lvl0(ltr)=[3], lvl1(rtl)=[20,9], lvl2(ltr)=[15,7].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(w)',
    },
    {
        id: 'count-good-nodes-binary-tree',
        title: 'Count Good Nodes in Binary Tree',
        difficulty: 'Medium',
        tags: ['Trees', 'DFS'],
        statement: 'A node X in a binary tree is named "good" if on the path from root to X there are no nodes with a value strictly greater than X. Return the count of good nodes.',
        inputFormat: 'Level-order array tree.',
        outputFormat: 'Integer count of good nodes.',
        constraints: ['1 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [3,1,4,3,null,1,5]', output: '4', explanation: 'Good nodes: 3 (root), 3 (left leaf), 4, and 5.', jsArgs: [[3, 1, 4, 3, null, 1, 5]] },
            { input: 'tree = [3,3,null,4,2]', output: '3', explanation: 'Good nodes: 3, 3, 4.', jsArgs: [[3, 3, null, 4, 2]] },
        ],
        hints: [
            'Pass maxSoFar down the root-to-node DFS path.',
            'A node is good iff node.val >= maxSoFar.',
            'Update nextMax = Math.max(maxSoFar, node.val) for both children.',
        ],
        fnName: 'goodNodes',
        jsParams: 'tree',
        jsSolution: `${BUILD_TREE_JS}
function goodNodes(tree) {
  const dfs = (n, maxSoFar) => {
    if (!n) return 0;
    const good = n.val >= maxSoFar ? 1 : 0;
    const nextMax = Math.max(maxSoFar, n.val);
    return good + dfs(n.left, nextMax) + dfs(n.right, nextMax);
  };
  return dfs(buildTree(tree), -Infinity);
}`,
        cppSolution: `#include <iostream>
#include <climits>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int dfs(TreeNode* r, int mx) {
    if (!r) return 0;
    int g = r->val >= mx ? 1 : 0;
    mx = max(mx, r->val);
    return g + dfs(r->left, mx) + dfs(r->right, mx);
}

int main() {
    TreeNode r(3), a(1), b(4); r.left = &a; r.right = &b;
    cout << dfs(&r, INT_MIN) << "\\n";
    return 0;
}`,
        explanation: 'Carrying the running path maximum top-down evaluates every node’s goodness in O(1) per visit.',
        dryRun: '[3,1,4,3,null,1,5]: 3(good)->1(no)->3(good); 3->4(good)->1(no), 5(good) -> 4.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
    },
    {
        id: 'lowest-common-ancestor-bst',
        title: 'Lowest Common Ancestor of a BST',
        difficulty: 'Easy',
        tags: ['BST', 'Trees'],
        statement: 'Given a Binary Search Tree with unique values and two values p and q, return the value of their Lowest Common Ancestor in O(h) time and O(1) space.',
        inputFormat: 'Level-order BST array tree and integers p, q.',
        outputFormat: 'Integer value of the LCA.',
        constraints: ['2 <= tree.length <= 10^4'],
        samples: [
            { input: 'tree = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8', output: '6', explanation: '2 < 6 < 8 so 6 is the split node.', jsArgs: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8] },
            { input: 'tree = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4', output: '2', explanation: 'Both <= 2? 2==2 so 2 is ancestor of 4.', jsArgs: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4] },
        ],
        hints: [
            'Exploit the BST ordering property.',
            'If both p and q are smaller than cur.val, move left; if both are larger, move right.',
            'Otherwise cur is the exact split point (LCA).',
        ],
        fnName: 'lowestCommonAncestorBST',
        jsParams: 'tree, p, q',
        jsSolution: `${BUILD_TREE_JS}
function lowestCommonAncestorBST(tree, p, q) {
  let cur = buildTree(tree);
  while (cur) {
    if (p < cur.val && q < cur.val) cur = cur.left;
    else if (p > cur.val && q > cur.val) cur = cur.right;
    else return cur.val;
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

TreeNode* lcaBST(TreeNode* cur, int p, int q) {
    while (cur) {
        if (p < cur->val && q < cur->val) cur = cur->left;
        else if (p > cur->val && q > cur->val) cur = cur->right;
        else return cur;
    }
    return nullptr;
}

int main() {
    TreeNode r(6), a(2), b(8); r.left = &a; r.right = &b;
    cout << lcaBST(&r, 2, 8)->val << "\\n";
    return 0;
}`,
        explanation: 'Walking iteratively down the BST finds the first node separating p and q in O(h) time and O(1) space.',
        dryRun: 'p=2, q=4: at 6 (both < 6) -> move left to 2 -> split -> returns 2.',
        timeComplexity: 'O(h)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'subtree-of-another-tree',
        title: 'Subtree of Another Binary Tree',
        difficulty: 'Easy',
        tags: ['Trees', 'DFS'],
        statement: 'Given two binary trees root and subRoot as level-order arrays, return true if there is a subtree of root with the exact same structure and node values as subRoot.',
        inputFormat: 'Two level-order arrays root and subRoot.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= root.length, subRoot.length <= 2000'],
        samples: [
            { input: 'root = [3,4,5,1,2], subRoot = [4,1,2]', output: 'true', explanation: 'Left child 4 matches [4,1,2] identically.', jsArgs: [[3, 4, 5, 1, 2], [4, 1, 2]] },
            { input: 'root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2]', output: 'false', explanation: 'Extra leaf 0 breaks exact subtree match.', jsArgs: [[3, 4, 5, 1, 2, null, null, null, null, 0], [4, 1, 2]] },
        ],
        hints: [
            'Write a helper isSameTree(a, b) checking identical structure and values.',
            'For each node in root, return isSameTree(node, subRoot) || isSubtree(left, subRoot) || isSubtree(right, subRoot).',
            'Null root cannot contain a non-null subRoot.',
        ],
        fnName: 'isSubtree',
        jsParams: 'rootArr, subArr',
        jsSolution: `${BUILD_TREE_JS}
function isSubtree(rootArr, subArr) {
  const root = buildTree(rootArr), sub = buildTree(subArr);
  const same = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return same(a.left, b.left) && same(a.right, b.right);
  };
  const check = (r) => {
    if (!r) return false;
    return same(r, sub) || check(r.left) || check(r.right);
  };
  return check(root);
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

bool same(TreeNode* a, TreeNode* b) {
    if (!a && !b) return true;
    if (!a || !b || a->val != b->val) return false;
    return same(a->left, b->left) && same(a->right, b->right);
}

bool isSubtree(TreeNode* r, TreeNode* s) {
    if (!r) return false;
    return same(r, s) || isSubtree(r->left, s) || isSubtree(r->right, s);
}

int main() {
    TreeNode r(3), a(4), b(5); r.left = &a; r.right = &b;
    TreeNode s(4);
    cout << (isSubtree(&r, &s) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Testing tree equivalence at every node in root cleanly identifies exact structural subtrees.',
        dryRun: 'root=[3,4,5,1,2], sub=[4,1,2]: fails at 3, succeeds at 4 -> true.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(h)',
    },
];
export const TREES_PROBLEMS = buildTopicProblems('trees', 'Trees & Binary Search Trees', 115, SEEDS);
