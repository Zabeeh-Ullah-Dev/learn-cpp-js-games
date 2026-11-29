import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'valid-parentheses',
        title: 'Valid Parentheses',
        difficulty: 'Easy',
        tags: ['Stack', 'Strings'],
        statement: 'Given a string s containing just the characters (), {}, and [], determine if the input string is valid (every bracket closes in the exact reverse order it opened).',
        inputFormat: 'A bracket string s.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= s.length <= 10^4'],
        samples: [
            { input: 's = "()[]{}"', output: 'true', explanation: 'Every bracket pair matches cleanly.', jsArgs: ['()[]{}'] },
            { input: 's = "([)]"', output: 'false', explanation: 'Crossed closing order is invalid.', jsArgs: ['([)]'] },
        ],
        hints: [
            'Push opening brackets onto a stack.',
            'On a closing bracket, check if the stack top is its matching opener.',
            'Return true only if no mismatch occurred and the stack is empty at the end.',
        ],
        fnName: 'isValidParentheses',
        jsParams: 's',
        jsSolution: `function isValidParentheses(s) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,
        cppSolution: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') || (c == ']' && top != '[') || (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}

int main() {
    cout << (isValid("()[]{}") ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'LIFO stack order mirrors nested bracket scopes, validating balance in O(n) time.',
        dryRun: '"([)]": push (, push [, see ) -> top is [ != ( -> returns false.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'min-stack-operations',
        title: 'Min Stack (O(1) Minimum Query)',
        difficulty: 'Medium',
        tags: ['Stack', 'Design'],
        statement: 'Simulate a stack supporting push(x), pop(), top(), and getMin() in O(1) time. Given ops like [["push",-2],["push",0],["getMin"]], return an array of results from all "top" and "getMin" queries.',
        inputFormat: 'Array of operations ops.',
        outputFormat: 'Array of integer query answers.',
        constraints: ['1 <= ops.length <= 3 * 10^4'],
        samples: [
            { input: 'ops = [["push",-2],["push",0],["push",-3],["getMin"],["pop"],["top"],["getMin"]]', output: '[-3,0,-2]', explanation: 'Min is -3, then after pop top is 0 and min restores to -2.', jsArgs: [[['push', -2], ['push', 0], ['push', -3], ['getMin'], ['pop'], ['top'], ['getMin']]] },
            { input: 'ops = [["push",5],["push",3],["getMin"],["pop"],["getMin"]]', output: '[3,5]', explanation: 'Auxiliary min stack tracks running minimum.', jsArgs: [[['push', 5], ['push', 3], ['getMin'], ['pop'], ['getMin']]] },
        ],
        hints: [
            'Store a second stack (or pair [val, minSoFar]) alongside each pushed element.',
            'When pushing x, minSoFar = Math.min(x, currentMin).',
            'Both pop and getMin remain O(1).',
        ],
        fnName: 'runMinStack',
        jsParams: 'ops',
        jsSolution: `function runMinStack(ops) {
  const st = [];
  const out = [];
  for (const op of ops) {
    if (op[0] === 'push') {
      const v = op[1];
      const mn = st.length ? Math.min(v, st[st.length - 1][1]) : v;
      st.push([v, mn]);
    } else if (op[0] === 'pop') {
      st.pop();
    } else if (op[0] === 'top') {
      out.push(st[st.length - 1][0]);
    } else if (op[0] === 'getMin') {
      out.push(st[st.length - 1][1]);
    }
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <stack>
#include <algorithm>
using namespace std;

class MinStack {
    stack<pair<int,int>> st;
public:
    void push(int v) { st.push({v, st.empty() ? v : min(v, st.top().second)}); }
    void pop() { st.pop(); }
    int top() { return st.top().first; }
    int getMin() { return st.top().second; }
};

int main() {
    MinStack ms; ms.push(-2); ms.push(0); ms.push(-3);
    cout << ms.getMin() << "\\n";
    return 0;
}`,
        explanation: 'Caching the prefix minimum inside every stack frame guarantees O(1) getMin even after arbitrary pops.',
        dryRun: 'push -2:[-2,-2], push 0:[0,-2], push -3:[-3,-3] -> getMin=-3 -> pop -> top=0, getMin=-2.',
        timeComplexity: 'O(1) per op',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'next-greater-element',
        title: 'Next Greater Element (Monotonic Stack)',
        difficulty: 'Medium',
        tags: ['Stack', 'Monotonic Stack'],
        statement: 'Given an integer array nums, return an array ans where ans[i] is the first element strictly to the right of index i that is greater than nums[i], or -1 if none exists.',
        inputFormat: 'Integer array nums.',
        outputFormat: 'Integer array ans of next greater elements.',
        constraints: ['1 <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [4,5,2,10,8]', output: '[5,10,10,-1,-1]', explanation: 'Next greater to the right for each element.', jsArgs: [[4, 5, 2, 10, 8]] },
            { input: 'nums = [3,2,1]', output: '[-1,-1,-1]', explanation: 'Strictly decreasing array has no next greater elements.', jsArgs: [[3, 2, 1]] },
        ],
        hints: [
            'Maintain a decreasing monotonic stack of unresolved indices.',
            'When nums[i] > nums[stack.top()], pop that index and assign ans[idx] = nums[i].',
            'Push i onto the stack; every index is pushed and popped at most once -> O(n).',
        ],
        fnName: 'nextGreaterElements',
        jsParams: 'nums',
        jsSolution: `function nextGreaterElements(nums) {
  const ans = new Array(nums.length).fill(-1);
  const st = [];
  for (let i = 0; i < nums.length; i++) {
    while (st.length && nums[i] > nums[st[st.length - 1]]) {
      ans[st.pop()] = nums[i];
    }
    st.push(i);
  }
  return ans;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;

vector<int> nextGreater(const vector<int>& a) {
    vector<int> ans(a.size(), -1);
    stack<int> st;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!st.empty() && a[i] > a[st.top()]) { ans[st.top()] = a[i]; st.pop(); }
        st.push(i);
    }
    return ans;
}

int main() {
    auto r = nextGreater({4,5,2,10,8});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'A monotonic decreasing stack resolves every waiting element as soon as a taller value arrives, achieving O(n) amortized time.',
        dryRun: '[4,5,2,10,8]: 5 resolves 4; 10 resolves 2 & 5; 8 waits -> [5,10,10,-1,-1].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'daily-temperatures',
        title: 'Daily Temperatures',
        difficulty: 'Medium',
        tags: ['Stack', 'Monotonic Stack'],
        statement: 'Given an array temperatures of daily highs, return an array answer such that answer[i] is the number of days you must wait after day i for a warmer temperature (0 if no warmer day exists).',
        inputFormat: 'Integer array temperatures.',
        outputFormat: 'Integer array of wait days.',
        constraints: ['1 <= temperatures.length <= 10^5'],
        samples: [
            { input: 'temperatures = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]', explanation: 'Day 2 (75) waits 4 days for Day 6 (76).', jsArgs: [[73, 74, 75, 71, 69, 72, 76, 73]] },
            { input: 'temperatures = [30,40,50,60]', output: '[1,1,1,0]', explanation: 'Each day is warmer than the previous.', jsArgs: [[30, 40, 50, 60]] },
        ],
        hints: [
            'This is Next Greater Element storing index distance (i - prevIdx) instead of value.',
            'Push indices onto a decreasing-temperature stack.',
            'Pop while temperatures[i] > temperatures[top] and set ans[top] = i - top.',
        ],
        fnName: 'dailyTemperatures',
        jsParams: 'temperatures',
        jsSolution: `function dailyTemperatures(temperatures) {
  const ans = new Array(temperatures.length).fill(0);
  const st = [];
  for (let i = 0; i < temperatures.length; i++) {
    while (st.length && temperatures[i] > temperatures[st[st.length - 1]]) {
      const idx = st.pop();
      ans[idx] = i - idx;
    }
    st.push(i);
  }
  return ans;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;

vector<int> dailyTemperatures(const vector<int>& t) {
    vector<int> ans(t.size(), 0);
    stack<int> st;
    for (int i = 0; i < (int)t.size(); i++) {
        while (!st.empty() && t[i] > t[st.top()]) { ans[st.top()] = i - st.top(); st.pop(); }
        st.push(i);
    }
    return ans;
}

int main() {
    auto r = dailyTemperatures({73,74,75,71,69,72,76,73});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'Storing unresolved day indices on a monotonic stack resolves wait durations in linear O(n) time.',
        dryRun: '[73,74,75,71,69,72,76,73]: 76 pops 72(1), 71(3? no 72 popped 69 & 71 earlier), 75(4) -> [1,1,4,2,1,1,0,0].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'largest-rectangle-histogram',
        title: 'Largest Rectangle in Histogram',
        difficulty: 'Hard',
        tags: ['Stack', 'Monotonic Stack'],
        statement: 'Given an array of integers heights representing the histogram’s bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram.',
        inputFormat: 'Integer array heights.',
        outputFormat: 'Maximum rectangular area.',
        constraints: ['1 <= heights.length <= 10^5'],
        samples: [
            { input: 'heights = [2,1,5,6,2,3]', output: '10', explanation: 'Bars 5 and 6 form a 5 * 2 = 10 rectangle.', jsArgs: [[2, 1, 5, 6, 2, 3]] },
            { input: 'heights = [2,4]', output: '4', explanation: 'Height 4 width 1 or height 2 width 2 = 4.', jsArgs: [[2, 4]] },
        ],
        hints: [
            'A rectangle limited by bar h extends left to the previous shorter bar and right to the next shorter bar.',
            'Maintain an increasing stack of bar indices.',
            'Append a sentinel 0 height at the end to flush all remaining bars on the stack.',
        ],
        fnName: 'largestRectangleArea',
        jsParams: 'heights',
        jsSolution: `function largestRectangleArea(heights) {
  const st = [];
  let maxArea = 0;
  for (let i = 0; i <= heights.length; i++) {
    const curH = i === heights.length ? 0 : heights[i];
    while (st.length && curH < heights[st[st.length - 1]]) {
      const h = heights[st.pop()];
      const w = st.length ? i - st[st.length - 1] - 1 : i;
      maxArea = Math.max(maxArea, h * w);
    }
    st.push(i);
  }
  return maxArea;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <stack>
#include <algorithm>
using namespace std;

int largestRectangleArea(const vector<int>& h) {
    stack<int> st;
    int best = 0, n = h.size();
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];
        while (!st.empty() && cur < h[st.top()]) {
            int ht = h[st.top()]; st.pop();
            int w = st.empty() ? i : i - st.top() - 1;
            best = max(best, ht * w);
        }
        st.push(i);
    }
    return best;
}

int main() {
    cout << largestRectangleArea({2,1,5,6,2,3}) << "\\n";
    return 0;
}`,
        explanation: 'An increasing monotonic stack discovers both left and right smaller boundaries for every bar in O(n) total time.',
        dryRun: '[2,1,5,6,2,3]: when 2 arrives at idx 4, 6 pops (w=1->6), 5 pops (w=2->10) -> max=10.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'evaluate-rpn',
        title: 'Evaluate Reverse Polish Notation',
        difficulty: 'Medium',
        tags: ['Stack', 'Expression Parsing'],
        statement: 'Evaluate the value of an arithmetic expression in Reverse Polish Notation (postfix). Valid operators are +, -, *, /. Integer division truncates toward zero.',
        inputFormat: 'Array of string tokens.',
        outputFormat: 'Evaluated integer result.',
        constraints: ['1 <= tokens.length <= 10^4'],
        samples: [
            { input: 'tokens = ["2","1","+","3","*"]', output: '9', explanation: '((2 + 1) * 3) = 9.', jsArgs: [['2', '1', '+', '3', '*']] },
            { input: 'tokens = ["4","13","5","/","+"]', output: '6', explanation: '(4 + (13 / 5)) = 4 + 2 = 6.', jsArgs: [['4', '13', '5', '/', '+']] },
        ],
        hints: [
            'Push numeric operands onto a stack.',
            'When an operator arrives, pop b first then a (order matters for - and /!).',
            'Use Math.trunc(a / b) for truncation toward zero and push the result back.',
        ],
        fnName: 'evalRPN',
        jsParams: 'tokens',
        jsSolution: `function evalRPN(tokens) {
  const st = [];
  for (const tk of tokens) {
    if (tk === '+' || tk === '-' || tk === '*' || tk === '/') {
      const b = st.pop(), a = st.pop();
      if (tk === '+') st.push(a + b);
      else if (tk === '-') st.push(a - b);
      else if (tk === '*') st.push(a * b);
      else st.push(Math.trunc(a / b));
    } else {
      st.push(Number(tk));
    }
  }
  return st[0];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <stack>
using namespace std;

int evalRPN(const vector<string>& tokens) {
    stack<long long> st;
    for (const string& t : tokens) {
        if (t == "+" || t == "-" || t == "*" || t == "/") {
            long long b = st.top(); st.pop();
            long long a = st.top(); st.pop();
            if (t == "+") st.push(a + b);
            else if (t == "-") st.push(a - b);
            else if (t == "*") st.push(a * b);
            else st.push(a / b);
        } else st.push(stoll(t));
    }
    return (int)st.top();
}

int main() {
    cout << evalRPN({"2","1","+","3","*"}) << "\\n";
    return 0;
}`,
        explanation: 'Postfix notation eliminates parentheses because each operator consumes the top two operands on the evaluation stack immediately.',
        dryRun: '["4","13","5","/","+"]: stack [4,13,5] -> "/" gives [4,2] -> "+" gives [6].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'sliding-window-maximum',
        title: 'Sliding Window Maximum (Monotonic Deque)',
        difficulty: 'Hard',
        tags: ['Deque', 'Sliding Window', 'Queue'],
        statement: 'Given an integer array nums and a sliding window size k, return an array of the maximum element inside every contiguous window of size k.',
        inputFormat: 'Integer array nums and integer k.',
        outputFormat: 'Array of window maxima.',
        constraints: ['1 <= k <= nums.length <= 10^5'],
        samples: [
            { input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', output: '[3,3,5,5,6,7]', explanation: 'Max of each 3-element window.', jsArgs: [[1, 3, -1, -3, 5, 3, 6, 7], 3] },
            { input: 'nums = [9,11], k = 2', output: '[11]', explanation: 'Single window [9,11] has max 11.', jsArgs: [[9, 11], 2] },
        ],
        hints: [
            'Store indices in a deque whose values are strictly decreasing from front to back.',
            'Evict the front index if it falls outside [i - k + 1, i].',
            'Evict back indices whose values are <= nums[i], push i, and record nums[deque[0]] once i >= k - 1.',
        ],
        fnName: 'maxSlidingWindow',
        jsParams: 'nums, k',
        jsSolution: `function maxSlidingWindow(nums, k) {
  const dq = [];
  let head = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    while (head < dq.length && dq[head] <= i - k) head++;
    while (head < dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <deque>
using namespace std;

vector<int> maxSlidingWindow(const vector<int>& a, int k) {
    deque<int> dq;
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    return out;
}

int main() {
    auto r = maxSlidingWindow({1,3,-1,-3,5,3,6,7}, 3);
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'A monotonic decreasing deque keeps the window maximum at the front in O(1) amortized time per slide.',
        dryRun: '[1,3,-1,-3,5], k=3: dq values -> [3,-1] (3), [3,-1,-3] (3), [5] (5).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(k)',
    },
    {
        id: 'queue-using-two-stacks',
        title: 'Implement Queue Using Two Stacks',
        difficulty: 'Easy',
        tags: ['Stack', 'Queue', 'Amortized O(1)'],
        statement: 'Simulate a FIFO queue using only stack push/pop operations. Process ops ("push", "pop", "peek", "empty") and return the outputs of all "pop", "peek", and "empty" calls.',
        inputFormat: 'Array of operations ops.',
        outputFormat: 'Array of results.',
        constraints: ['1 <= ops.length <= 10^4'],
        samples: [
            { input: 'ops = [["push",1],["push",2],["peek"],["pop"],["empty"]]', output: '[1,1,false]', explanation: 'FIFO order pops 1 first; 2 remains so empty is false.', jsArgs: [[['push', 1], ['push', 2], ['peek'], ['pop'], ['empty']]] },
            { input: 'ops = [["push",7],["pop"],["empty"]]', output: '[7,true]', explanation: 'Queue is empty after popping 7.', jsArgs: [[['push', 7], ['pop'], ['empty']]] },
        ],
        hints: [
            'Push new elements onto an input stack.',
            'When popping or peeking, if output stack is empty, pour all items from input stack into output stack (reversing LIFO into FIFO).',
            'Every element is moved between stacks at most once -> amortized O(1).',
        ],
        fnName: 'runStackQueue',
        jsParams: 'ops',
        jsSolution: `function runStackQueue(ops) {
  const inSt = [], outSt = [], res = [];
  const shift = () => {
    if (!outSt.length) while (inSt.length) outSt.push(inSt.pop());
  };
  for (const op of ops) {
    if (op[0] === 'push') inSt.push(op[1]);
    else if (op[0] === 'pop') { shift(); res.push(outSt.pop()); }
    else if (op[0] === 'peek') { shift(); res.push(outSt[outSt.length - 1]); }
    else if (op[0] === 'empty') res.push(inSt.length === 0 && outSt.length === 0);
  }
  return res;
}`,
        cppSolution: `#include <iostream>
#include <stack>
using namespace std;

class MyQueue {
    stack<int> inSt, outSt;
    void shift() { if (outSt.empty()) while (!inSt.empty()) { outSt.push(inSt.top()); inSt.pop(); } }
public:
    void push(int x) { inSt.push(x); }
    int pop() { shift(); int v = outSt.top(); outSt.pop(); return v; }
    int peek() { shift(); return outSt.top(); }
    bool empty() { return inSt.empty() && outSt.empty(); }
};

int main() {
    MyQueue q; q.push(1); q.push(2); cout << q.peek() << " " << q.pop() << "\\n";
    return 0;
}`,
        explanation: 'Lazy transfer from the input stack to the output stack reverses order only when needed, yielding O(1) amortized operations.',
        dryRun: 'push 1,2 -> in=[1,2]; peek -> shift out=[2,1], top=1; pop -> 1; empty -> false.',
        timeComplexity: 'O(1) amortized',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'asteroid-collision',
        title: 'Asteroid Collision Simulation',
        difficulty: 'Medium',
        tags: ['Stack', 'Simulation'],
        statement: 'Given an array asteroids where positive values move right and negative values move left at equal speed, smaller asteroids explode on head-on collision (equal sizes both explode). Return the surviving asteroids.',
        inputFormat: 'Non-zero integer array asteroids.',
        outputFormat: 'Array of surviving asteroids.',
        constraints: ['2 <= asteroids.length <= 10^4'],
        samples: [
            { input: 'asteroids = [5,10,-5]', output: '[5,10]', explanation: '10 destroys -5.', jsArgs: [[5, 10, -5]] },
            { input: 'asteroids = [10,2,-5]', output: '[10]', explanation: '-5 destroys 2, then 10 destroys -5.', jsArgs: [[10, 2, -5]] },
        ],
        hints: [
            'Collisions only occur when stack top > 0 (moving right) and incoming asteroid < 0 (moving left).',
            'Compare |incoming| with stack top in a while loop.',
            'Track an alive flag for the incoming asteroid; push it only if it survives.',
        ],
        fnName: 'asteroidCollision',
        jsParams: 'asteroids',
        jsSolution: `function asteroidCollision(asteroids) {
  const st = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && st.length && st[st.length - 1] > 0) {
      const top = st[st.length - 1];
      if (top < -a) st.pop();
      else if (top === -a) { st.pop(); alive = false; }
      else alive = false;
    }
    if (alive) st.push(a);
  }
  return st;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> asteroidCollision(const vector<int>& ast) {
    vector<int> st;
    for (int a : ast) {
        bool alive = true;
        while (alive && a < 0 && !st.empty() && st.back() > 0) {
            if (st.back() < -a) st.pop_back();
            else if (st.back() == -a) { st.pop_back(); alive = false; }
            else alive = false;
        }
        if (alive) st.push_back(a);
    }
    return st;
}

int main() {
    auto r = asteroidCollision({10,2,-5});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'Only opposing right-then-left neighbors can collide; resolving them against the stack top takes O(n) total time.',
        dryRun: '[10,2,-5]: push 10, 2; -5 destroys 2, then 10 destroys -5 -> [10].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'decode-nested-string',
        title: 'Decode Encoded String (k[encoded])',
        difficulty: 'Medium',
        tags: ['Stack', 'Strings', 'Parsing'],
        statement: 'Given an encoded string like "3[a2[c]]" where k[str] repeats str k times, return the decoded string.',
        inputFormat: 'Valid encoded string s.',
        outputFormat: 'Decoded string.',
        constraints: ['1 <= s.length <= 100'],
        samples: [
            { input: 's = "3[a]2[bc]"', output: 'aaabcbc', explanation: '"aaa" + "bcbc".', jsArgs: ['3[a]2[bc]'] },
            { input: 's = "3[a2[c]]"', output: 'accaccacc', explanation: 'Inner 2[c]="cc", then 3["acc"]="accaccacc".', jsArgs: ['3[a2[c]]'] },
        ],
        hints: [
            'Maintain two stacks: one for repeat counts and one for outer string prefixes.',
            'On "[", push current count and current string, then reset both.',
            'On "]", pop count and prefix, setting cur = prefix + cur.repeat(count).',
        ],
        fnName: 'decodeString',
        jsParams: 's',
        jsSolution: `function decodeString(s) {
  const countSt = [], strSt = [];
  let cur = '', num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') num = num * 10 + (ch.charCodeAt(0) - 48);
    else if (ch === '[') {
      countSt.push(num); strSt.push(cur);
      num = 0; cur = '';
    } else if (ch === ']') {
      cur = strSt.pop() + cur.repeat(countSt.pop());
    } else {
      cur += ch;
    }
  }
  return cur;
}`,
        cppSolution: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

string decodeString(const string& s) {
    stack<int> cnt; stack<string> str;
    string cur; int num = 0;
    for (char c : s) {
        if (isdigit(c)) num = num * 10 + (c - '0');
        else if (c == '[') { cnt.push(num); str.push(cur); num = 0; cur.clear(); }
        else if (c == ']') {
            int k = cnt.top(); cnt.pop();
            string prev = str.top(); str.pop();
            while (k--) prev += cur;
            cur = prev;
        } else cur.push_back(c);
    }
    return cur;
}

int main() {
    cout << decodeString("3[a2[c]]") << "\\n";
    return 0;
}`,
        explanation: 'Explicit context stacks handle arbitrary bracket nesting cleanly without recursion limits.',
        dryRun: '"3[a2[c]]": push(3,""), push(2,"a"), see ] -> "a"+"cc"="acc", see ] -> ""+"acc"*3="accaccacc".',
        timeComplexity: 'O(output length)',
        spaceComplexity: 'O(output length)',
    },
    {
        id: 'simplify-unix-path',
        title: 'Simplify Canonical Unix Path',
        difficulty: 'Medium',
        tags: ['Stack', 'Strings', 'Paths'],
        statement: 'Given an absolute Unix file path, simplify it to its canonical form by resolving ".", "..", and redundant slashes "/".',
        inputFormat: 'Absolute path string starting with "/".',
        outputFormat: 'Canonical Unix path.',
        constraints: ['1 <= path.length <= 3000'],
        samples: [
            { input: 'path = "/home//foo/"', output: '/home/foo', explanation: 'Trailing and duplicate slashes removed.', jsArgs: ['/home//foo/'] },
            { input: 'path = "/a/./b/../../c/"', output: '/c', explanation: '".." pops "b" then "a".', jsArgs: ['/a/./b/../../c/'] },
        ],
        hints: [
            'Split the path on "/".',
            'Ignore empty tokens and "."; on ".." pop from the directory stack if non-empty.',
            'Push valid directory names and join with "/" prefixed by "/".',
        ],
        fnName: 'simplifyPath',
        jsParams: 'path',
        jsSolution: `function simplifyPath(path) {
  const st = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') st.pop();
    else st.push(part);
  }
  return '/' + st.join('/');
}`,
        cppSolution: `#include <iostream>
#include <sstream>
#include <vector>
#include <string>
using namespace std;

string simplifyPath(const string& path) {
    vector<string> st;
    stringstream ss(path);
    string part;
    while (getline(ss, part, '/')) {
        if (part.empty() || part == ".") continue;
        if (part == "..") { if (!st.empty()) st.pop_back(); }
        else st.push_back(part);
    }
    string res;
    for (const string& d : st) res += "/" + d;
    return res.empty() ? "/" : res;
}

int main() {
    cout << simplifyPath("/a/./b/../../c/") << "\\n";
    return 0;
}`,
        explanation: 'A directory stack mirrors filesystem traversal: descending pushes a segment and ".." ascends by popping.',
        dryRun: '"/a/./b/../../c/": push a -> skip . -> push b -> pop b -> pop a -> push c -> "/c".',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'stock-span-problem',
        title: 'Online Stock Span',
        difficulty: 'Medium',
        tags: ['Stack', 'Monotonic Stack'],
        statement: 'Given daily stock prices, return an array span where span[i] is the maximum number of consecutive days (up to and including day i) with price <= prices[i].',
        inputFormat: 'Integer array prices.',
        outputFormat: 'Integer array of spans.',
        constraints: ['1 <= prices.length <= 10^5'],
        samples: [
            { input: 'prices = [100,80,60,70,60,75,85]', output: '[1,1,1,2,1,4,6]', explanation: 'Day 6 (85) spans 85,75,60,70,60,80 -> 6 days.', jsArgs: [[100, 80, 60, 70, 60, 75, 85]] },
            { input: 'prices = [10,20,30]', output: '[1,2,3]', explanation: 'Rising prices span all previous days.', jsArgs: [[10, 20, 30]] },
        ],
        hints: [
            'Find the nearest strictly greater price to the left.',
            'Maintain a decreasing stack of [price, span] pairs.',
            'While top.price <= curPrice, absorb top.span into curSpan and pop.',
        ],
        fnName: 'calculateStockSpan',
        jsParams: 'prices',
        jsSolution: `function calculateStockSpan(prices) {
  const st = [];
  const out = [];
  for (const p of prices) {
    let span = 1;
    while (st.length && st[st.length - 1][0] <= p) {
      span += st.pop()[1];
    }
    st.push([p, span]);
    out.push(span);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;

vector<int> stockSpan(const vector<int>& prices) {
    stack<pair<int,int>> st;
    vector<int> out;
    for (int p : prices) {
        int span = 1;
        while (!st.empty() && st.top().first <= p) { span += st.top().second; st.pop(); }
        st.push({p, span});
        out.push_back(span);
    }
    return out;
}

int main() {
    auto r = stockSpan({100,80,60,70,60,75,85});
    for (int x : r) cout << x << " ";
    return 0;
}`,
        explanation: 'Compressing dominated days into [price, accumulatedSpan] pairs resolves every day’s span in amortized O(1).',
        dryRun: '[100,80,60,70,60,75,85]: 75 absorbs 60(1)+70(2) -> 4; 85 absorbs 75(4)+80(1) -> 6.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'remove-k-digits-smallest',
        title: 'Remove K Digits for Smallest Number',
        difficulty: 'Medium',
        tags: ['Stack', 'Greedy', 'Monotonic Stack'],
        statement: 'Given a non-negative integer string num and an integer k, remove k digits so that the resulting number is the smallest possible (without leading zeros; return "0" if empty).',
        inputFormat: 'Digit string num and integer k.',
        outputFormat: 'Smallest resulting integer string.',
        constraints: ['1 <= k <= num.length <= 10^5'],
        samples: [
            { input: 'num = "1432219", k = 3', output: '1219', explanation: 'Remove 4, 3, and 2 to obtain "1219".', jsArgs: ['1432219', 3] },
            { input: 'num = "10200", k = 1', output: '200', explanation: 'Remove leading 1 -> "0200" -> "200".', jsArgs: ['10200', 1] },
        ],
        hints: [
            'A larger digit to the left of a smaller digit makes the number strictly bigger.',
            'Use an increasing monotonic digit stack: pop while k > 0 and stack top > digit.',
            'If k > 0 after the pass, pop from the end, then strip leading zeros.',
        ],
        fnName: 'removeKdigits',
        jsParams: 'num, k',
        jsSolution: `function removeKdigits(num, k) {
  const st = [];
  for (const ch of num) {
    while (k > 0 && st.length && st[st.length - 1] > ch) {
      st.pop();
      k--;
    }
    st.push(ch);
  }
  while (k-- > 0) st.pop();
  const trimmed = st.join('').replace(/^0+/, '');
  return trimmed || '0';
}`,
        cppSolution: `#include <iostream>
#include <string>
using namespace std;

string removeKdigits(const string& num, int k) {
    string st;
    for (char c : num) {
        while (k > 0 && !st.empty() && st.back() > c) { st.pop_back(); k--; }
        st.push_back(c);
    }
    while (k-- > 0 && !st.empty()) st.pop_back();
    size_t pos = st.find_first_not_of('0');
    return pos == string::npos ? "0" : st.substr(pos);
}

int main() {
    cout << removeKdigits("1432219", 3) << "\\n";
    return 0;
}`,
        explanation: 'Greedily eliminating earlier peaks via an increasing stack minimizes the most-significant digits first.',
        dryRun: '"1432219", k=3: pop 4(k=2), pop 3(k=1), pop 2(k=0) -> stack "1219".',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'circular-tour-gas-station',
        title: 'Circular Gas Station Tour',
        difficulty: 'Medium',
        tags: ['Queue', 'Greedy', 'Arrays'],
        statement: 'There are n gas stations along a circular route with gas[i] fuel and cost[i] fuel needed to reach station i+1. Return the unique starting station index to complete the full circle, or -1 if impossible.',
        inputFormat: 'Two integer arrays gas and cost.',
        outputFormat: 'Starting index or -1.',
        constraints: ['1 <= gas.length == cost.length <= 10^5'],
        samples: [
            { input: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]', output: '3', explanation: 'Starting at station 3 completes the loop.', jsArgs: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]] },
            { input: 'gas = [2,3,4], cost = [3,4,3]', output: '-1', explanation: 'Total gas (9) < total cost (10).', jsArgs: [[2, 3, 4], [3, 4, 3]] },
        ],
        hints: [
            'If sum(gas) < sum(cost), no starting station can possibly succeed.',
            'If starting at s fails at station i (tank < 0), then no station in [s..i] can succeed either.',
            'Reset tank = 0 and advance start = i + 1 whenever tank drops below 0.',
        ],
        fnName: 'canCompleteCircuit',
        jsParams: 'gas, cost',
        jsSolution: `function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int d = gas[i] - cost[i];
        total += d; tank += d;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}

int main() {
    cout << canCompleteCircuit({1,2,3,4,5}, {3,4,5,1,2}) << "\\n";
    return 0;
}`,
        explanation: 'Whenever a prefix deficit occurs, skipping directly past the failing station locates the only viable start in O(n) time.',
        dryRun: 'diffs=[-2,-2,-2,+3,+3]: reset at 0,1,2 -> start=3, tank=+3+3=6, total=0>=0 -> returns 3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const STACKS_QUEUES_PROBLEMS = buildTopicProblems('stacks-queues', 'Stacks & Queues', 75, SEEDS);
