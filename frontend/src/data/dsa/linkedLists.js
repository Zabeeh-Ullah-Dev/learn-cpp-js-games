import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'reverse-linked-list',
        title: 'Reverse Singly Linked List',
        difficulty: 'Easy',
        tags: ['Linked List', 'Pointers'],
        statement: 'Given the node values of a singly linked list as an array head, build the linked list, reverse it in-place using pointer manipulation, and return the reversed values as an array.',
        inputFormat: 'Array head representing linked list nodes.',
        outputFormat: 'Reversed array of node values.',
        constraints: ['0 <= head.length <= 5000'],
        samples: [
            { input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]', explanation: 'All next pointers are reversed.', jsArgs: [[1, 2, 3, 4, 5]] },
            { input: 'head = [1,2]', output: '[2,1]', explanation: '2 now points to 1.', jsArgs: [[1, 2]] },
        ],
        hints: [
            'Maintain three pointers: prev = null, curr = head, and next.',
            'Save curr.next before rewiring curr.next = prev.',
            'Advance prev = curr and curr = next until curr is null.',
        ],
        fnName: 'reverseLinkedList',
        jsParams: 'values',
        jsSolution: `function reverseLinkedList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  let prev = null, cur = head;
  while (cur) {
    const nxt = cur.next;
    cur.next = prev;
    prev = cur;
    cur = nxt;
  }
  const out = [];
  for (let p = prev; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
}

int main() {
    ListNode a(1), b(2), c(3); a.next = &b; b.next = &c;
    ListNode* h = reverseList(&a);
    while (h) { cout << h->val << " "; h = h->next; }
    return 0;
}`,
        explanation: 'Iterative three-pointer reversal flips each node’s next link in O(n) time and O(1) auxiliary space.',
        dryRun: '1->2->3: prev=null, cur=1 -> 1->null; cur=2 -> 2->1; cur=3 -> 3->2->1.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'detect-linked-list-cycle',
        title: 'Detect Cycle in Linked List (Floyd’s Tortoise & Hare)',
        difficulty: 'Easy',
        tags: ['Linked List', 'Two Pointers', 'Cycle Detection'],
        statement: 'Given an array of node values and an integer pos indicating the 0-based index where the tail’s next pointer connects (or -1 if no cycle), return true if the linked list contains a cycle.',
        inputFormat: 'Array values and integer cycle position pos.',
        outputFormat: 'Boolean true if cycle exists, else false.',
        constraints: ['0 <= values.length <= 10^4', '-1 <= pos < values.length'],
        samples: [
            { input: 'values = [3,2,0,-4], pos = 1', output: 'true', explanation: 'Tail -4 links back to node 2 at index 1.', jsArgs: [[3, 2, 0, -4], 1] },
            { input: 'values = [1,2], pos = -1', output: 'false', explanation: 'Tail points to null.', jsArgs: [[1, 2], -1] },
        ],
        hints: [
            'Use two pointers: slow advances 1 step, fast advances 2 steps.',
            'If there is no cycle, fast reaches null.',
            'If there is a cycle, fast laps slow and slow === fast.',
        ],
        fnName: 'hasCycle',
        jsParams: 'values, pos',
        jsSolution: `function hasCycle(values, pos) {
  if (!values.length) return false;
  const nodes = values.map((v) => ({ val: v, next: null }));
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  if (pos >= 0 && pos < nodes.length) nodes[nodes.length - 1].next = nodes[pos];
  let slow = nodes[0], fast = nodes[0];
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

bool hasCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

int main() {
    ListNode a(3), b(2), c(0), d(-4);
    a.next = &b; b.next = &c; c.next = &d; d.next = &b;
    cout << (hasCycle(&a) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Inside a cycle of length C, the distance between fast and slow decreases by 1 per step, guaranteeing collision in O(n) time and O(1) space.',
        dryRun: '3->2->0->-4->2: step1 (2,0), step2 (0,2), step3 (-4,-4) -> meet -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'find-cycle-start-node',
        title: 'Find Start Index of Linked List Cycle',
        difficulty: 'Medium',
        tags: ['Linked List', 'Floyd Cycle'],
        statement: 'Given a linked list represented by values and tail cycle link pos (-1 if acyclic), return the 0-based index where the cycle begins, or -1 if there is no cycle.',
        inputFormat: 'Array values and integer pos.',
        outputFormat: 'Cycle start index or -1.',
        constraints: ['0 <= values.length <= 10^4'],
        samples: [
            { input: 'values = [3,2,0,-4], pos = 1', output: '1', explanation: 'Cycle starts at node index 1 (value 2).', jsArgs: [[3, 2, 0, -4], 1] },
            { input: 'values = [1,2,3], pos = -1', output: '-1', explanation: 'No cycle exists.', jsArgs: [[1, 2, 3], -1] },
        ],
        hints: [
            'Phase 1: detect meeting point with slow (+1) and fast (+2).',
            'Distance from head to cycle entry equals distance from meeting point to cycle entry (mod cycle length).',
            'Phase 2: reset slow to head, move both slow and fast by 1 until they meet at the cycle start.',
        ],
        fnName: 'detectCycleStart',
        jsParams: 'values, pos',
        jsSolution: `function detectCycleStart(values, pos) {
  if (!values.length) return -1;
  const nodes = values.map((v, idx) => ({ val: v, idx, next: null }));
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  if (pos >= 0 && pos < nodes.length) nodes[nodes.length - 1].next = nodes[pos];
  let slow = nodes[0], fast = nodes[0], met = false;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) { met = true; break; }
  }
  if (!met) return -1;
  slow = nodes[0];
  while (slow !== fast) {
    slow = slow.next;
    fast = fast.next;
  }
  return slow.idx;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) { slow = slow->next; fast = fast->next; }
            return slow;
        }
    }
    return nullptr;
}

int main() {
    ListNode a(3), b(2), c(0), d(-4);
    a.next = &b; b.next = &c; c.next = &d; d.next = &b;
    cout << detectCycle(&a)->val << "\\n";
    return 0;
}`,
        explanation: 'If head-to-entry is L and entry-to-meeting is k, fast traveled 2(L+k) = L+k+nC => L = nC - k, so stepping both pointers by 1 meets cleanly at entry.',
        dryRun: 'Meet at index 3 (-4). Reset slow=0 (3). Step 1: slow=1, fast=1 -> returns 1.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'merge-two-sorted-lists',
        title: 'Merge Two Sorted Linked Lists',
        difficulty: 'Easy',
        tags: ['Linked List', 'Two Pointers'],
        statement: 'Given two sorted linked lists list1 and list2, splice them into a single ascending sorted linked list and return its values.',
        inputFormat: 'Two sorted arrays list1 and list2.',
        outputFormat: 'Merged sorted array.',
        constraints: ['0 <= list1.length, list2.length <= 5000'],
        samples: [
            { input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]', explanation: 'Merged in non-decreasing order.', jsArgs: [[1, 2, 4], [1, 3, 4]] },
            { input: 'list1 = [], list2 = [0]', output: '[0]', explanation: 'Empty list merged with [0].', jsArgs: [[], [0]] },
        ],
        hints: [
            'Create a dummy sentinel head node to avoid special-casing the first node.',
            'Compare l1.val and l2.val and attach the smaller node to tail.next.',
            'Attach whichever list remains non-null at the end.',
        ],
        fnName: 'mergeTwoLists',
        jsParams: 'list1, list2',
        jsSolution: `function mergeTwoLists(list1, list2) {
  const build = (arr) => {
    let h = null;
    for (let i = arr.length - 1; i >= 0; i--) h = { val: arr[i], next: h };
    return h;
  };
  let a = build(list1), b = build(list2);
  const dummy = { val: 0, next: null };
  let tail = dummy;
  while (a && b) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = a || b;
  const out = [];
  for (let p = dummy.next; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    ListNode dummy(0), *tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}

int main() {
    ListNode a(1), b(2); a.next = &b;
    ListNode c(1), d(3); c.next = &d;
    ListNode* m = mergeTwoLists(&a, &c);
    while (m) { cout << m->val << " "; m = m->next; }
    return 0;
}`,
        explanation: 'A dummy head simplifies pointer stitching so every node is visited once in O(m + n) time and O(1) extra space.',
        dryRun: '[1,2,4] & [1,3,4]: pick 1, 1, 2, 3, 4, attach 4 -> [1,1,2,3,4,4].',
        timeComplexity: 'O(m + n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'remove-nth-node-from-end',
        title: 'Remove Nth Node From End of List',
        difficulty: 'Medium',
        tags: ['Linked List', 'Two Pointers'],
        statement: 'Given a linked list represented by values and an integer n, remove the nth node from the end of the list in one pass and return the remaining values.',
        inputFormat: 'Array values and 1-based integer n from end.',
        outputFormat: 'Modified array of node values.',
        constraints: ['1 <= n <= values.length <= 5000'],
        samples: [
            { input: 'values = [1,2,3,4,5], n = 2', output: '[1,2,3,5]', explanation: 'Removes 4 (2nd from end).', jsArgs: [[1, 2, 3, 4, 5], 2] },
            { input: 'values = [1], n = 1', output: '[]', explanation: 'Removing the only node yields empty list.', jsArgs: [[1], 1] },
        ],
        hints: [
            'Attach a dummy node before head so removing the original head is seamless.',
            'Advance fast pointer n steps ahead of slow.',
            'Move both until fast.next is null, then skip slow.next = slow.next.next.',
        ],
        fnName: 'removeNthFromEnd',
        jsParams: 'values, n',
        jsSolution: `function removeNthFromEnd(values, n) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  const dummy = { val: 0, next: head };
  let slow = dummy, fast = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next) { slow = slow.next; fast = fast.next; }
  slow.next = slow.next.next;
  const out = [];
  for (let p = dummy.next; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0); dummy.next = head;
    ListNode *slow = &dummy, *fast = &dummy;
    for (int i = 0; i < n; i++) fast = fast->next;
    while (fast->next) { slow = slow->next; fast = fast->next; }
    slow->next = slow->next->next;
    return dummy.next;
}

int main() {
    ListNode a(1), b(2), c(3); a.next = &b; b.next = &c;
    ListNode* r = removeNthFromEnd(&a, 2);
    while (r) { cout << r->val << " "; r = r->next; }
    return 0;
}`,
        explanation: 'Keeping a fixed gap of n nodes between fast and slow positions slow directly at the predecessor of the target node in one pass.',
        dryRun: '[1,2,3,4,5], n=2: fast moves to 2; advance together until fast=5, slow=3 -> unlink 4 -> [1,2,3,5].',
        timeComplexity: 'O(L)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'middle-of-linked-list',
        title: 'Middle of the Linked List',
        difficulty: 'Easy',
        tags: ['Linked List', 'Slow & Fast Pointers'],
        statement: 'Given a non-empty linked list values, return the value of the middle node. If there are two middle nodes (even length), return the second middle node’s value.',
        inputFormat: 'Non-empty array values.',
        outputFormat: 'Value of the middle node.',
        constraints: ['1 <= values.length <= 10^4'],
        samples: [
            { input: 'values = [1,2,3,4,5]', output: '3', explanation: 'Middle node is 3.', jsArgs: [[1, 2, 3, 4, 5]] },
            { input: 'values = [1,2,3,4,5,6]', output: '4', explanation: 'Second middle node is 4.', jsArgs: [[1, 2, 3, 4, 5, 6]] },
        ],
        hints: [
            'Start both slow and fast at head.',
            'Advance slow by 1 and fast by 2 while fast && fast.next.',
            'When fast reaches the end, slow sits at the exact middle.',
        ],
        fnName: 'middleNodeValue',
        jsParams: 'values',
        jsSolution: `function middleNodeValue(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  let slow = head, fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow.val;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* middleNode(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    return slow;
}

int main() {
    ListNode a(1), b(2), c(3), d(4); a.next = &b; b.next = &c; c.next = &d;
    cout << middleNode(&a)->val << "\\n";
    return 0;
}`,
        explanation: 'Fast moves twice as fast as slow, so slow reaches floor(n / 2) in a single pass.',
        dryRun: '[1,2,3,4,5,6]: (1,1)->(2,3)->(3,5)->(4,null) -> returns 4.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'palindrome-linked-list',
        title: 'Palindrome Linked List',
        difficulty: 'Easy',
        tags: ['Linked List', 'Two Pointers', 'Reversal'],
        statement: 'Given a singly linked list values, return true if it is a palindrome using O(n) time and O(1) extra space.',
        inputFormat: 'Array values.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= values.length <= 10^5'],
        samples: [
            { input: 'values = [1,2,2,1]', output: 'true', explanation: 'Reads 1,2,2,1 in both directions.', jsArgs: [[1, 2, 2, 1]] },
            { input: 'values = [1,2]', output: 'false', explanation: 'Not symmetric.', jsArgs: [[1, 2]] },
        ],
        hints: [
            'Find the midpoint with slow/fast pointers.',
            'Reverse the second half of the linked list in-place.',
            'Compare the first half and reversed second half node by node.',
        ],
        fnName: 'isPalindromeList',
        jsParams: 'values',
        jsSolution: `function isPalindromeList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow.next; fast = fast.next.next; }
  let prev = null, cur = slow;
  while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }
  let p1 = head, p2 = prev;
  while (p2) {
    if (p1.val !== p2.val) return false;
    p1 = p1.next; p2 = p2.next;
  }
  return true;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

bool isPalindrome(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    ListNode *prev = nullptr, *cur = slow;
    while (cur) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
    for (ListNode *a = head, *b = prev; b; a = a->next, b = b->next)
        if (a->val != b->val) return false;
    return true;
}

int main() {
    ListNode a(1), b(2), c(2), d(1); a.next = &b; b.next = &c; c.next = &d;
    cout << (isPalindrome(&a) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Reversing the second half in-place enables symmetric head-to-tail comparison without allocating an auxiliary array.',
        dryRun: '[1,2,2,1]: mid=2, reverse second half -> 1->2, compare 1==1, 2==2 -> true.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'add-two-numbers-linked-list',
        title: 'Add Two Numbers Represented as Linked Lists',
        difficulty: 'Medium',
        tags: ['Linked List', 'Math', 'Carry'],
        statement: 'Two non-negative integers are stored in reverse digit order in linked lists l1 and l2. Add the two numbers and return the sum as a reverse-order digit array.',
        inputFormat: 'Two digit arrays l1 and l2 (least-significant digit first).',
        outputFormat: 'Sum digit array in reverse order.',
        constraints: ['1 <= l1.length, l2.length <= 100', '0 <= digit <= 9'],
        samples: [
            { input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]', explanation: '342 + 465 = 807 -> [7,0,8].', jsArgs: [[2, 4, 3], [5, 6, 4]] },
            { input: 'l1 = [9,9,9], l2 = [1]', output: '[0,0,0,1]', explanation: '999 + 1 = 1000 -> [0,0,0,1].', jsArgs: [[9, 9, 9], [1]] },
        ],
        hints: [
            'Walk both lists simultaneously while carrying over sum / 10.',
            'Treat an exhausted list as contributing digit 0.',
            'Continue looping while either list has nodes OR carry > 0.',
        ],
        fnName: 'addTwoNumbers',
        jsParams: 'l1, l2',
        jsSolution: `function addTwoNumbers(l1, l2) {
  const out = [];
  let i = 0, j = 0, carry = 0;
  while (i < l1.length || j < l2.length || carry > 0) {
    const sum = (i < l1.length ? l1[i++] : 0) + (j < l2.length ? l2[j++] : 0) + carry;
    out.push(sum % 10);
    carry = Math.floor(sum / 10);
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> addTwoNumbers(const vector<int>& a, const vector<int>& b) {
    vector<int> out;
    size_t i = 0, j = 0;
    int carry = 0;
    while (i < a.size() || j < b.size() || carry) {
        int sum = carry + (i < a.size() ? a[i++] : 0) + (j < b.size() ? b[j++] : 0);
        out.push_back(sum % 10);
        carry = sum / 10;
    }
    return out;
}

int main() {
    auto r = addTwoNumbers({2,4,3}, {5,6,4});
    for (int d : r) cout << d << " ";
    return 0;
}`,
        explanation: 'Elementary column addition processes least-significant digits first in one linear sweep.',
        dryRun: '[2,4,3]+[5,6,4]: 2+5=7(c0), 4+6=10->0(c1), 3+4+1=8 -> [7,0,8].',
        timeComplexity: 'O(max(m, n))',
        spaceComplexity: 'O(max(m, n))',
    },
    {
        id: 'intersection-two-linked-lists',
        title: 'Intersection Node of Two Linked Lists',
        difficulty: 'Easy',
        tags: ['Linked List', 'Two Pointers'],
        statement: 'Given two lists listA and listB that share a common tail starting at index skipA in listA and skipB in listB (or -1 if disjoint), return the value at the intersection node, or -1 if they do not intersect.',
        inputFormat: 'listA, listB, skipA, skipB.',
        outputFormat: 'Intersecting node value or -1.',
        constraints: ['1 <= listA.length, listB.length <= 10^4'],
        samples: [
            { input: 'listA = [4,1,8,4,5], listB = [5,6,1,8,4,5], skipA = 2, skipB = 3', output: '8', explanation: 'Shared tail begins at node 8.', jsArgs: [[4, 1, 8, 4, 5], [5, 6, 1, 8, 4, 5], 2, 3] },
            { input: 'listA = [2,6,4], listB = [1,5], skipA = -1, skipB = -1', output: '-1', explanation: 'Lists do not intersect.', jsArgs: [[2, 6, 4], [1, 5], -1, -1] },
        ],
        hints: [
            'Lists may have different prefix lengths before the intersection.',
            'Pointer pA traverses A then switches to headB; pB traverses B then switches to headA.',
            'Both traverse exact total length lenA + lenB, so they collide at the intersection node (or both hit null).',
        ],
        fnName: 'getIntersectionValue',
        jsParams: 'listA, listB, skipA, skipB',
        jsSolution: `function getIntersectionValue(listA, listB, skipA, skipB) {
  const nodesA = listA.map((v) => ({ val: v, next: null }));
  for (let i = 0; i < nodesA.length - 1; i++) nodesA[i].next = nodesA[i + 1];
  const nodesB = listB.slice(0, skipB >= 0 ? skipB : listB.length).map((v) => ({ val: v, next: null }));
  for (let i = 0; i < nodesB.length - 1; i++) nodesB[i].next = nodesB[i + 1];
  if (skipA >= 0 && skipB >= 0 && nodesA[skipA]) {
    if (nodesB.length) nodesB[nodesB.length - 1].next = nodesA[skipA];
    else nodesB.push(nodesA[skipA]);
  }
  let pA = nodesA[0] || null, pB = nodesB[0] || null;
  while (pA !== pB) {
    pA = pA ? pA.next : (nodesB[0] || null);
    pB = pB ? pB.next : (nodesA[0] || null);
  }
  return pA ? pA.val : -1;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
    ListNode *a = headA, *b = headB;
    while (a != b) {
        a = a ? a->next : headB;
        b = b ? b->next : headA;
    }
    return a;
}

int main() {
    ListNode c(8), d(4); c.next = &d;
    ListNode a(4), b(5); a.next = &c; b.next = &c;
    cout << getIntersectionNode(&a, &b)->val << "\\n";
    return 0;
}`,
        explanation: 'Switching heads equalizes path lengths (lenA + lenB) automatically without computing list lengths first.',
        dryRun: 'lenA=5, lenB=6: pA walks 5+3=8 steps to node 8; pB walks 6+2=8 steps to node 8 -> meet!',
        timeComplexity: 'O(m + n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'reverse-nodes-in-k-group',
        title: 'Reverse Nodes in k-Group',
        difficulty: 'Hard',
        tags: ['Linked List', 'Pointer Rewiring'],
        statement: 'Given a linked list values and positive integer k, reverse the nodes of the list k at a time and return the modified values. Leave any remaining nodes (< k) in their original order.',
        inputFormat: 'Array values and integer k.',
        outputFormat: 'Modified array after k-group reversals.',
        constraints: ['1 <= k <= values.length <= 5000'],
        samples: [
            { input: 'values = [1,2,3,4,5], k = 2', output: '[2,1,4,3,5]', explanation: '[1,2]->[2,1], [3,4]->[4,3], [5] unchanged.', jsArgs: [[1, 2, 3, 4, 5], 2] },
            { input: 'values = [1,2,3,4,5], k = 3', output: '[3,2,1,4,5]', explanation: '[1,2,3]->[3,2,1], [4,5] has < 3 nodes.', jsArgs: [[1, 2, 3, 4, 5], 3] },
        ],
        hints: [
            'Before reversing a block, advance a probe pointer k steps to confirm k nodes exist.',
            'Reverse those k nodes iteratively and reconnect previous group tail to the new block head.',
            'Advance groupPrev to the original first node of the block (which is now its tail).',
        ],
        fnName: 'reverseKGroup',
        jsParams: 'values, k',
        jsSolution: `function reverseKGroup(values, k) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  const dummy = { val: 0, next: head };
  let groupPrev = dummy;
  while (true) {
    let kth = groupPrev;
    for (let i = 0; i < k && kth; i++) kth = kth.next;
    if (!kth) break;
    const groupNext = kth.next;
    let prev = groupNext, cur = groupPrev.next;
    while (cur !== groupNext) {
      const nxt = cur.next;
      cur.next = prev;
      prev = cur;
      cur = nxt;
    }
    const oldHead = groupPrev.next;
    groupPrev.next = kth;
    groupPrev = oldHead;
  }
  const out = [];
  for (let p = dummy.next; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode dummy(0); dummy.next = head;
    ListNode* gPrev = &dummy;
    while (true) {
        ListNode* kth = gPrev;
        for (int i = 0; i < k && kth; i++) kth = kth->next;
        if (!kth) break;
        ListNode *gNext = kth->next, *prev = gNext, *cur = gPrev->next;
        while (cur != gNext) {
            ListNode* nxt = cur->next;
            cur->next = prev; prev = cur; cur = nxt;
        }
        ListNode* oldHead = gPrev->next;
        gPrev->next = kth;
        gPrev = oldHead;
    }
    return dummy.next;
}

int main() {
    ListNode a(1), b(2), c(3), d(4); a.next=&b; b.next=&c; c.next=&d;
    ListNode* r = reverseKGroup(&a, 2);
    while (r) { cout << r->val << " "; r = r->next; }
    return 0;
}`,
        explanation: 'Probing k nodes ahead guarantees incomplete trailing groups stay untouched while each full block reverses in O(k) time and O(1) space.',
        dryRun: '[1,2,3,4,5], k=3: block1 [1,2,3]->[3,2,1], next probe hits null before 3 nodes -> [3,2,1,4,5].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'lru-cache-operations',
        title: 'Design LRU Cache',
        difficulty: 'Hard',
        tags: ['Linked List', 'Hash Map', 'Design'],
        statement: 'Implement an LRU Cache with given capacity supporting operations ["put", key, value] and ["get", key] (returns -1 if absent). Return an array of all "get" operation results in order.',
        inputFormat: 'Integer capacity and array of ops (e.g., [["put",1,1],["get",1]]).',
        outputFormat: 'Array of integers returned by each "get" call.',
        constraints: ['1 <= capacity <= 3000', '1 <= ops.length <= 10^4'],
        samples: [
            { input: 'cap = 2, ops = [["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2],["put",4,4],["get",1],["get",3],["get",4]]', output: '[1,-1,-1,3,4]', explanation: 'Key 2 evicted on put(3,3); key 1 evicted on put(4,4).', jsArgs: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]] },
            { input: 'cap = 1, ops = [["put",2,1],["get",2],["put",3,2],["get",2],["get",3]]', output: '[1,-1,2]', explanation: 'Capacity 1 retains only most recent key.', jsArgs: [1, [['put', 2, 1], ['get', 2], ['put', 3, 2], ['get', 2], ['get', 3]]] },
        ],
        hints: [
            'Both get and put must run in O(1) average time.',
            'Combine a hash map (key -> node) with a doubly linked list ordered from least-recent to most-recent.',
            'JavaScript Map preserves insertion order, making delete + set an O(1) move-to-most-recent operation.',
        ],
        fnName: 'runLruCache',
        jsParams: 'capacity, ops',
        jsSolution: `function runLruCache(capacity, ops) {
  const cache = new Map();
  const out = [];
  for (const op of ops) {
    if (op[0] === 'get') {
      const k = op[1];
      if (!cache.has(k)) { out.push(-1); continue; }
      const v = cache.get(k);
      cache.delete(k);
      cache.set(k, v);
      out.push(v);
    } else {
      const k = op[1], v = op[2];
      if (cache.has(k)) cache.delete(k);
      cache.set(k, v);
      if (cache.size > capacity) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
    }
  }
  return out;
}`,
        cppSolution: `#include <iostream>
#include <list>
#include <unordered_map>
using namespace std;

class LRUCache {
    int cap;
    list<pair<int,int>> dll;
    unordered_map<int, list<pair<int,int>>::iterator> mp;
public:
    LRUCache(int c) : cap(c) {}
    int get(int k) {
        if (!mp.count(k)) return -1;
        dll.splice(dll.begin(), dll, mp[k]);
        return mp[k]->second;
    }
    void put(int k, int v) {
        if (mp.count(k)) { mp[k]->second = v; dll.splice(dll.begin(), dll, mp[k]); return; }
        if ((int)dll.size() == cap) { mp.erase(dll.back().first); dll.pop_back(); }
        dll.emplace_front(k, v);
        mp[k] = dll.begin();
    }
};

int main() {
    LRUCache c(2); c.put(1,1); c.put(2,2); cout << c.get(1) << "\\n";
    return 0;
}`,
        explanation: 'A hash map paired with a doubly linked list (std::list in C++ or ordered Map in JS) supports O(1) lookup, recency promotion, and LRU eviction.',
        dryRun: 'cap=2: put(1,1)->[1], put(2,2)->[1,2], get(1)->1 [2,1], put(3,3)->evict 2 [1,3], get(2)->-1.',
        timeComplexity: 'O(1) per op',
        spaceComplexity: 'O(capacity)',
    },
    {
        id: 'reorder-linked-list',
        title: 'Reorder Linked List (L0 → Ln → L1 → Ln-1)',
        difficulty: 'Medium',
        tags: ['Linked List', 'Two Pointers', 'Reversal'],
        statement: 'Given a singly linked list L0 → L1 → ... → Ln, reorder it in-place to L0 → Ln → L1 → Ln-1 → ... and return its values.',
        inputFormat: 'Array values.',
        outputFormat: 'Reordered array of node values.',
        constraints: ['1 <= values.length <= 5 * 10^4'],
        samples: [
            { input: 'values = [1,2,3,4]', output: '[1,4,2,3]', explanation: 'Alternates front and back nodes.', jsArgs: [[1, 2, 3, 4]] },
            { input: 'values = [1,2,3,4,5]', output: '[1,5,2,4,3]', explanation: 'Middle node 3 ends at tail.', jsArgs: [[1, 2, 3, 4, 5]] },
        ],
        hints: [
            'Step 1: find the middle node using slow/fast pointers and split the list in two.',
            'Step 2: reverse the second half in-place.',
            'Step 3: weave nodes alternately from the first half and reversed second half.',
        ],
        fnName: 'reorderList',
        jsParams: 'values',
        jsSolution: `function reorderList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  if (!head || !head.next) return values;
  let slow = head, fast = head;
  while (fast.next && fast.next.next) { slow = slow.next; fast = fast.next.next; }
  let prev = null, cur = slow.next;
  slow.next = null;
  while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }
  let a = head, b = prev;
  while (b) {
    const na = a.next, nb = b.next;
    a.next = b; b.next = na;
    a = na; b = nb;
  }
  const out = [];
  for (let p = head; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

void reorderList(ListNode* head) {
    if (!head || !head->next) return;
    ListNode *slow = head, *fast = head;
    while (fast->next && fast->next->next) { slow = slow->next; fast = fast->next->next; }
    ListNode *prev = nullptr, *cur = slow->next; slow->next = nullptr;
    while (cur) { ListNode* nxt = cur->next; cur->next = prev; prev = cur; cur = nxt; }
    ListNode *a = head, *b = prev;
    while (b) {
        ListNode *na = a->next, *nb = b->next;
        a->next = b; b->next = na; a = na; b = nb;
    }
}

int main() {
    ListNode a(1), b(2), c(3), d(4); a.next=&b; b.next=&c; c.next=&d;
    reorderList(&a);
    for (ListNode* p = &a; p; p = p->next) cout << p->val << " ";
    return 0;
}`,
        explanation: 'Combining middle-split, second-half reversal, and alternate merging reorders the entire list in O(n) time and O(1) space.',
        dryRun: '[1,2,3,4,5]: first=[1,2,3], reversed second=[5,4] -> weave -> [1,5,2,4,3].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'rotate-linked-list-right',
        title: 'Rotate Linked List Right by K',
        difficulty: 'Medium',
        tags: ['Linked List', 'Circular Ring'],
        statement: 'Given a linked list values and a non-negative integer k, rotate the list to the right by k places and return its values.',
        inputFormat: 'Array values and integer k.',
        outputFormat: 'Rotated array of node values.',
        constraints: ['0 <= values.length <= 5000', '0 <= k <= 10^9'],
        samples: [
            { input: 'values = [1,2,3,4,5], k = 2', output: '[4,5,1,2,3]', explanation: 'Last 2 nodes rotate to the front.', jsArgs: [[1, 2, 3, 4, 5], 2] },
            { input: 'values = [0,1,2], k = 4', output: '[2,0,1]', explanation: 'k % 3 = 1.', jsArgs: [[0, 1, 2], 4] },
        ],
        hints: [
            'Compute list length n and locate the current tail.',
            'Connect tail.next = head to temporarily make the list circular.',
            'Advance n - (k % n) steps to find the new tail, break its next link, and return the new head.',
        ],
        fnName: 'rotateRightList',
        jsParams: 'values, k',
        jsSolution: `function rotateRightList(values, k) {
  const n = values.length;
  if (n <= 1) return values;
  let head = null;
  for (let i = n - 1; i >= 0; i--) head = { val: values[i], next: head };
  let tail = head;
  while (tail.next) tail = tail.next;
  tail.next = head;
  let steps = n - (k % n);
  let newTail = tail;
  while (steps--) newTail = newTail.next;
  const newHead = newTail.next;
  newTail.next = null;
  const out = [];
  for (let p = newHead; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* rotateRight(ListNode* head, int k) {
    if (!head || !head->next) return head;
    int n = 1; ListNode* tail = head;
    while (tail->next) { tail = tail->next; n++; }
    tail->next = head;
    int steps = n - (k % n);
    while (steps--) tail = tail->next;
    ListNode* newHead = tail->next;
    tail->next = nullptr;
    return newHead;
}

int main() {
    ListNode a(1), b(2), c(3); a.next=&b; b.next=&c;
    ListNode* r = rotateRight(&a, 1);
    while (r) { cout << r->val << " "; r = r->next; }
    return 0;
}`,
        explanation: 'Forming a temporary ring lets us cut cleanly at offset n - (k % n) in O(n) time even when k is huge (10^9).',
        dryRun: '[1,2,3,4,5], k=2: ring length 5, steps=3 -> newTail=3, newHead=4 -> [4,5,1,2,3].',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
    {
        id: 'swap-nodes-in-pairs',
        title: 'Swap Linked List Nodes in Pairs',
        difficulty: 'Medium',
        tags: ['Linked List', 'Pointer Manipulation'],
        statement: 'Given a singly linked list values, swap every two adjacent nodes (by changing pointers, not values) and return the resulting values.',
        inputFormat: 'Array values.',
        outputFormat: 'Pair-swapped array.',
        constraints: ['0 <= values.length <= 5000'],
        samples: [
            { input: 'values = [1,2,3,4]', output: '[2,1,4,3]', explanation: '(1,2)->(2,1) and (3,4)->(4,3).', jsArgs: [[1, 2, 3, 4]] },
            { input: 'values = [1,2,3]', output: '[2,1,3]', explanation: 'Trailing single node 3 stays intact.', jsArgs: [[1, 2, 3]] },
        ],
        hints: [
            'Use a dummy head pointing to head and a prev cursor.',
            'While prev.next and prev.next.next exist, name them first and second.',
            'Rewire prev.next = second, first.next = second.next, second.next = first, then advance prev = first.',
        ],
        fnName: 'swapPairs',
        jsParams: 'values',
        jsSolution: `function swapPairs(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = { val: values[i], next: head };
  const dummy = { val: 0, next: head };
  let prev = dummy;
  while (prev.next && prev.next.next) {
    const a = prev.next, b = a.next;
    prev.next = b;
    a.next = b.next;
    b.next = a;
    prev = a;
  }
  const out = [];
  for (let p = dummy.next; p; p = p.next) out.push(p.val);
  return out;
}`,
        cppSolution: `#include <iostream>
using namespace std;

struct ListNode { int val; ListNode* next; ListNode(int v): val(v), next(nullptr) {} };

ListNode* swapPairs(ListNode* head) {
    ListNode dummy(0); dummy.next = head;
    ListNode* prev = &dummy;
    while (prev->next && prev->next->next) {
        ListNode *a = prev->next, *b = a->next;
        prev->next = b; a->next = b->next; b->next = a;
        prev = a;
    }
    return dummy.next;
}

int main() {
    ListNode a(1), b(2), c(3), d(4); a.next=&b; b.next=&c; c.next=&d;
    ListNode* r = swapPairs(&a);
    while (r) { cout << r->val << " "; r = r->next; }
    return 0;
}`,
        explanation: 'Three pointer assignments cleanly swap each pair in-place with O(1) extra memory.',
        dryRun: '[1,2,3,4]: swap(1,2)->2->1->3->4, prev=1; swap(3,4)->2->1->4->3.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
    },
];
export const LINKED_LISTS_PROBLEMS = buildTopicProblems('linked-lists', 'Linked Lists', 57, SEEDS);
