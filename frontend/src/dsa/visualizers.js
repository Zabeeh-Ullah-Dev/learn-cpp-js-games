export const SORTING_META = {
    bubble: {
        title: 'Bubble Sort',
        timeBest: 'O(n)',
        timeAvg: 'O(n²)',
        timeWorst: 'O(n²)',
        space: 'O(1)',
        summary: 'Repeatedly steps through adjacent elements and swaps out-of-order pairs so the largest unsorted value bubbles to the right edge on each pass.',
        relatedTopic: 'Arrays & Strings',
        cppLines: [
            'for (int i = 0; i < n - 1; i++) {',
            '  for (int j = 0; j < n - i - 1; j++) {',
            '    if (a[j] > a[j + 1]) {',
            '      std::swap(a[j], a[j + 1]);',
            '    }',
            '  }',
            '}',
        ],
        jsLines: [
            'for (let i = 0; i < n - 1; i++) {',
            '  for (let j = 0; j < n - i - 1; j++) {',
            '    if (a[j] > a[j + 1]) {',
            '      [a[j], a[j + 1]] = [a[j + 1], a[j]];',
            '    }',
            '  }',
            '}',
        ],
    },
    insertion: {
        title: 'Insertion Sort',
        timeBest: 'O(n)',
        timeAvg: 'O(n²)',
        timeWorst: 'O(n²)',
        space: 'O(1)',
        summary: 'Builds a sorted prefix one element at a time by shifting larger elements to the right and inserting the key into its exact slot.',
        relatedTopic: 'Arrays & Strings',
        cppLines: [
            'for (int i = 1; i < n; i++) {',
            '  int key = a[i], j = i - 1;',
            '  while (j >= 0 && a[j] > key) {',
            '    a[j + 1] = a[j]; j--;',
            '  }',
            '  a[j + 1] = key;',
            '}',
        ],
        jsLines: [
            'for (let i = 1; i < n; i++) {',
            '  let key = a[i], j = i - 1;',
            '  while (j >= 0 && a[j] > key) {',
            '    a[j + 1] = a[j]; j--;',
            '  }',
            '  a[j + 1] = key;',
            '}',
        ],
    },
    quick: {
        title: 'Quick Sort',
        timeBest: 'O(n log n)',
        timeAvg: 'O(n log n)',
        timeWorst: 'O(n²)',
        space: 'O(log n)',
        summary: 'Selects a pivot element, partitions smaller values to the left and larger values to the right, then recursively sorts both partitions in place.',
        relatedTopic: 'Two Pointers',
        cppLines: [
            'int partition(auto& a, int lo, int hi) {',
            '  int pivot = a[hi], i = lo;',
            '  for (int j = lo; j < hi; j++) {',
            '    if (a[j] <= pivot) swap(a[i++], a[j]);',
            '  }',
            '  swap(a[i], a[hi]);',
            '  return i;',
            '}',
        ],
        jsLines: [
            'function partition(a, lo, hi) {',
            '  const pivot = a[hi]; let i = lo;',
            '  for (let j = lo; j < hi; j++) {',
            '    if (a[j] <= pivot) [a[i], a[j]] = [a[j], a[i++]];',
            '  }',
            '  [a[i], a[hi]] = [a[hi], a[i]];',
            '  return i;',
            '}',
        ],
    },
    merge: {
        title: 'Merge Sort',
        timeBest: 'O(n log n)',
        timeAvg: 'O(n log n)',
        timeWorst: 'O(n log n)',
        space: 'O(n)',
        summary: 'Divides the array recursively into halves down to single elements, then merges adjacent sorted subarrays into a fully ordered sequence.',
        relatedTopic: 'Sorting & Intervals',
        cppLines: [
            'void mergeSort(vector<int>& a, int l, int r) {',
            '  if (l >= r) return;',
            '  int m = l + (r - l) / 2;',
            '  mergeSort(a, l, m); mergeSort(a, m + 1, r);',
            '  // Merge two sorted halves',
            '  while (i < left.size() && j < right.size())',
            '    a[k++] = (left[i] <= right[j]) ? left[i++] : right[j++];',
            '}',
        ],
        jsLines: [
            'function mergeSort(a, l, r) {',
            '  if (l >= r) return;',
            '  const m = Math.floor((l + r) / 2);',
            '  mergeSort(a, l, m); mergeSort(a, m + 1, r);',
            '  // Merge two sorted halves',
            '  while (i < left.length && j < right.length)',
            '    a[k++] = left[i] <= right[j] ? left[i++] : right[j++];',
            '}',
        ],
    },
};
export const BINARY_SEARCH_META = {
    title: 'Binary Search',
    timeBest: 'O(1)',
    timeAvg: 'O(log n)',
    timeWorst: 'O(log n)',
    space: 'O(1)',
    summary: 'Inspects the midpoint of a sorted search range and discards half of the remaining elements on every single comparison.',
    relatedTopic: 'Binary Search',
    cppLines: [
        'int lo = 0, hi = n - 1;',
        'while (lo <= hi) {',
        '  int mid = lo + (hi - lo) / 2;',
        '  if (a[mid] == target) return mid;',
        '  if (a[mid] < target) lo = mid + 1;',
        '  else hi = mid - 1;',
        '}',
        'return -1;',
    ],
    jsLines: [
        'let lo = 0, hi = a.length - 1;',
        'while (lo <= hi) {',
        '  const mid = Math.floor((lo + hi) / 2);',
        '  if (a[mid] === target) return mid;',
        '  if (a[mid] < target) lo = mid + 1;',
        '  else hi = mid - 1;',
        '}',
        'return -1;',
    ],
};
export const BST_META = {
    title: 'Binary Search Tree',
    timeBest: 'O(log n)',
    timeAvg: 'O(log n)',
    timeWorst: 'O(n)',
    space: 'O(h)',
    summary: 'Maintains the invariant left.val < node.val < right.val so searches branch cleanly down a single path and Inorder traversal yields sorted values.',
    relatedTopic: 'Trees & BST',
    cppLines: [
        'void traverse(TreeNode* node) {',
        '  if (!node) return;',
        '  // Preorder visits before children',
        '  traverse(node->left);',
        '  // Inorder visits in sorted order',
        '  traverse(node->right);',
        '  // Postorder visits after children',
        '}',
    ],
    jsLines: [
        'function traverse(node) {',
        '  if (!node) return;',
        '  // Preorder visits before children',
        '  traverse(node.left);',
        '  // Inorder visits in sorted order',
        '  traverse(node.right);',
        '  // Postorder visits after children',
        '}',
    ],
};
export const GRAPH_META = {
    bfs: {
        title: 'Breadth-First Search (BFS)',
        timeBest: 'O(V + E)',
        timeAvg: 'O(V + E)',
        timeWorst: 'O(V + E)',
        space: 'O(V)',
        summary: 'Explores neighbors layer by layer using a FIFO Queue, guaranteeing the shortest hop count in unweighted graphs.',
        relatedTopic: 'Graphs',
        cppLines: [
            'queue<string> q; q.push(start); visited.insert(start);',
            'while (!q.empty()) {',
            '  string u = q.front(); q.pop();',
            '  for (string v : adj[u]) {',
            '    if (!visited.count(v)) {',
            '      visited.insert(v); q.push(v);',
            '    }',
            '  }',
            '}',
        ],
        jsLines: [
            'const queue = [start]; visited.add(start);',
            'while (queue.length > 0) {',
            '  const u = queue.shift();',
            '  for (const v of adj[u]) {',
            '    if (!visited.has(v)) {',
            '      visited.add(v); queue.push(v);',
            '    }',
            '  }',
            '}',
        ],
    },
    dfs: {
        title: 'Depth-First Search (DFS)',
        timeBest: 'O(V + E)',
        timeAvg: 'O(V + E)',
        timeWorst: 'O(V + E)',
        space: 'O(V)',
        summary: 'Follows each branch as deep as possible using a LIFO Stack before backtracking to explore remaining neighbors.',
        relatedTopic: 'Graphs',
        cppLines: [
            'stack<string> st; st.push(start);',
            'while (!st.empty()) {',
            '  string u = st.top(); st.pop();',
            '  if (visited.count(u)) continue;',
            '  visited.insert(u);',
            '  for (string v : adj[u])',
            '    if (!visited.count(v)) st.push(v);',
            '}',
        ],
        jsLines: [
            'const stack = [start];',
            'while (stack.length > 0) {',
            '  const u = stack.pop();',
            '  if (visited.has(u)) continue;',
            '  visited.add(u);',
            '  for (const v of adj[u])',
            '    if (!visited.has(v)) stack.push(v);',
            '}',
        ],
    },
};
export const LINKED_LIST_META = {
    title: 'Reverse Singly Linked List',
    timeBest: 'O(n)',
    timeAvg: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    summary: 'Uses three sliding pointers (prev, curr, next) to flip each node pointer in place without allocating extra memory.',
    relatedTopic: 'Linked Lists',
    cppLines: [
        'ListNode* prev = nullptr, *curr = head;',
        'while (curr != nullptr) {',
        '  ListNode* next = curr->next;',
        '  curr->next = prev;',
        '  prev = curr;',
        '  curr = next;',
        '}',
        'return prev;',
    ],
    jsLines: [
        'let prev = null, curr = head;',
        'while (curr !== null) {',
        '  const next = curr.next;',
        '  curr.next = prev;',
        '  prev = curr;',
        '  curr = next;',
        '}',
        'return prev;',
    ],
};
export function generateBubbleSortSteps(input) {
    const arr = [...input];
    const n = arr.length;
    const steps = [];
    const sorted = [];
    let comparisons = 0;
    let swaps = 0;
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [],
        pivot: null,
        activeLine: 0,
        comparisons: 0,
        swaps: 0,
        stateLabel: 'Ready',
        note: `Starting Bubble Sort on ${n} elements.`,
    });
    for (let i = 0; i < n - 1; i++) {
        let swappedInPass = false;
        for (let j = 0; j < n - i - 1; j++) {
            comparisons++;
            steps.push({
                array: [...arr],
                comparing: [j, j + 1],
                swapping: [],
                sorted: [...sorted],
                pivot: null,
                activeLine: 2,
                comparisons,
                swaps,
                stateLabel: 'Comparing',
                note: `Compare index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`,
            });
            if (arr[j] > arr[j + 1]) {
                const tmp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = tmp;
                swaps++;
                swappedInPass = true;
                steps.push({
                    array: [...arr],
                    comparing: [],
                    swapping: [j, j + 1],
                    sorted: [...sorted],
                    pivot: null,
                    activeLine: 3,
                    comparisons,
                    swaps,
                    stateLabel: 'Swapping',
                    note: `Swapped ${arr[j + 1]} and ${arr[j]} so larger value moves right.`,
                });
            }
        }
        sorted.push(n - 1 - i);
        if (!swappedInPass)
            break;
    }
    const allIndices = Array.from({ length: n }, (_, idx) => idx);
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: allIndices,
        pivot: null,
        activeLine: 6,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Array fully sorted in ${comparisons} comparisons and ${swaps} swaps.`,
    });
    return steps;
}
export function generateInsertionSortSteps(input) {
    const arr = [...input];
    const n = arr.length;
    const steps = [];
    let comparisons = 0;
    let swaps = 0;
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: n > 0 ? [0] : [],
        pivot: null,
        activeLine: 0,
        comparisons: 0,
        swaps: 0,
        stateLabel: 'Ready',
        note: 'Index 0 forms an initial sorted prefix of length 1.',
    });
    for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        const prefixSorted = Array.from({ length: i }, (_, idx) => idx);
        steps.push({
            array: [...arr],
            comparing: [i],
            swapping: [],
            sorted: prefixSorted,
            pivot: i,
            activeLine: 1,
            comparisons,
            swaps,
            stateLabel: 'Select Key',
            note: `Picked key = ${key} at index ${i} to insert into sorted prefix.`,
        });
        while (j >= 0 && arr[j] > key) {
            comparisons++;
            arr[j + 1] = arr[j];
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [j],
                swapping: [j, j + 1],
                sorted: prefixSorted,
                pivot: j,
                activeLine: 3,
                comparisons,
                swaps,
                stateLabel: 'Shifting',
                note: `${arr[j]} > ${key}, shifting ${arr[j]} right to index ${j + 1}.`,
            });
            j--;
        }
        if (j >= 0) {
            comparisons++;
        }
        arr[j + 1] = key;
        steps.push({
            array: [...arr],
            comparing: [],
            swapping: [j + 1],
            sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
            pivot: null,
            activeLine: 5,
            comparisons,
            swaps,
            stateLabel: 'Inserted',
            note: `Placed key ${key} at index ${j + 1}. Prefix [0..${i}] is sorted.`,
        });
    }
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from({ length: n }, (_, idx) => idx),
        pivot: null,
        activeLine: 6,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Insertion Sort complete (${comparisons} comparisons, ${swaps} shifts).`,
    });
    return steps;
}
export function generateQuickSortSteps(input) {
    const arr = [...input];
    const n = arr.length;
    const steps = [];
    const fixedSorted = new Set();
    let comparisons = 0;
    let swaps = 0;
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [],
        pivot: null,
        activeLine: 0,
        comparisons: 0,
        swaps: 0,
        stateLabel: 'Ready',
        note: `Starting Quick Sort (Lomuto partition) on ${n} elements.`,
    });
    function sort(lo, hi) {
        if (lo > hi)
            return;
        if (lo === hi) {
            fixedSorted.add(lo);
            return;
        }
        const pivotVal = arr[hi];
        let i = lo;
        steps.push({
            array: [...arr],
            comparing: [],
            swapping: [],
            sorted: Array.from(fixedSorted),
            pivot: hi,
            activeLine: 1,
            comparisons,
            swaps,
            stateLabel: 'Pivot',
            note: `Partitioning [${lo}..${hi}] with pivot = ${pivotVal} at index ${hi}.`,
        });
        for (let j = lo; j < hi; j++) {
            comparisons++;
            steps.push({
                array: [...arr],
                comparing: [j, hi],
                swapping: [],
                sorted: Array.from(fixedSorted),
                pivot: hi,
                activeLine: 3,
                comparisons,
                swaps,
                stateLabel: 'Comparing',
                note: `Compare ${arr[j]} <= pivot (${pivotVal}).`,
            });
            if (arr[j] <= pivotVal) {
                if (i !== j) {
                    const tmp = arr[i];
                    arr[i] = arr[j];
                    arr[j] = tmp;
                    swaps++;
                    steps.push({
                        array: [...arr],
                        comparing: [],
                        swapping: [i, j],
                        sorted: Array.from(fixedSorted),
                        pivot: hi,
                        activeLine: 3,
                        comparisons,
                        swaps,
                        stateLabel: 'Swapping',
                        note: `Moved ${arr[i]} into left partition at index ${i}.`,
                    });
                }
                i++;
            }
        }
        if (i !== hi) {
            const tmp = arr[i];
            arr[i] = arr[hi];
            arr[hi] = tmp;
            swaps++;
        }
        fixedSorted.add(i);
        steps.push({
            array: [...arr],
            comparing: [],
            swapping: [i, hi],
            sorted: Array.from(fixedSorted),
            pivot: i,
            activeLine: 5,
            comparisons,
            swaps,
            stateLabel: 'Pivot Locked',
            note: `Pivot ${pivotVal} locked into its final sorted index ${i}.`,
        });
        sort(lo, i - 1);
        sort(i + 1, hi);
    }
    sort(0, n - 1);
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from({ length: n }, (_, idx) => idx),
        pivot: null,
        activeLine: 6,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Quick Sort finished in ${comparisons} comparisons and ${swaps} swaps.`,
    });
    return steps;
}
export function generateMergeSortSteps(input) {
    const arr = [...input];
    const n = arr.length;
    const steps = [];
    let comparisons = 0;
    let swaps = 0;
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [],
        pivot: null,
        activeLine: 0,
        comparisons: 0,
        swaps: 0,
        stateLabel: 'Ready',
        note: `Starting Merge Sort divide-and-conquer on ${n} elements.`,
    });
    function mergeSort(l, r) {
        if (l >= r)
            return;
        const m = Math.floor((l + r) / 2);
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const left = arr.slice(l, m + 1);
        const right = arr.slice(m + 1, r + 1);
        let i = 0;
        let j = 0;
        let k = l;
        while (i < left.length && j < right.length) {
            comparisons++;
            steps.push({
                array: [...arr],
                comparing: [l + i, m + 1 + j],
                swapping: [],
                sorted: [],
                pivot: m,
                activeLine: 5,
                comparisons,
                swaps,
                stateLabel: 'Comparing',
                note: `Merging [${l}..${m}] & [${m + 1}..${r}]: compare ${left[i]} vs ${right[j]}.`,
            });
            if (left[i] <= right[j]) {
                arr[k] = left[i++];
            }
            else {
                arr[k] = right[j++];
            }
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [],
                swapping: [k],
                sorted: [],
                pivot: m,
                activeLine: 6,
                comparisons,
                swaps,
                stateLabel: 'Merging',
                note: `Wrote ${arr[k]} into merged slot index ${k}.`,
            });
            k++;
        }
        while (i < left.length) {
            arr[k] = left[i++];
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [],
                swapping: [k],
                sorted: [],
                pivot: m,
                activeLine: 6,
                comparisons,
                swaps,
                stateLabel: 'Merging',
                note: `Flushed remaining left value ${arr[k]} into index ${k}.`,
            });
            k++;
        }
        while (j < right.length) {
            arr[k] = right[j++];
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [],
                swapping: [k],
                sorted: [],
                pivot: m,
                activeLine: 6,
                comparisons,
                swaps,
                stateLabel: 'Merging',
                note: `Flushed remaining right value ${arr[k]} into index ${k}.`,
            });
            k++;
        }
    }
    mergeSort(0, n - 1);
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from({ length: n }, (_, idx) => idx),
        pivot: null,
        activeLine: 7,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Merge Sort complete in ${comparisons} comparisons and ${swaps} writes.`,
    });
    return steps;
}
export function generateSortingSteps(algo, input) {
    switch (algo) {
        case 'bubble':
            return generateBubbleSortSteps(input);
        case 'insertion':
            return generateInsertionSortSteps(input);
        case 'quick':
            return generateQuickSortSteps(input);
        case 'merge':
            return generateMergeSortSteps(input);
    }
}
export function generateBinarySearchSteps(sortedInput, target) {
    const arr = [...sortedInput].sort((a, b) => a - b);
    const steps = [];
    let lo = 0;
    let hi = arr.length - 1;
    let comparisons = 0;
    steps.push({
        array: arr,
        low: lo,
        mid: null,
        high: hi,
        foundIndex: null,
        done: false,
        comparisons: 0,
        activeLine: 0,
        stateLabel: 'Initialized',
        note: `Searching for target ${target} across indices [0..${hi}].`,
    });
    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        comparisons++;
        steps.push({
            array: arr,
            low: lo,
            mid,
            high: hi,
            foundIndex: null,
            done: false,
            comparisons,
            activeLine: 2,
            stateLabel: 'Inspect Mid',
            note: `Midpoint index ${mid} holds value ${arr[mid]} (comparing against ${target}).`,
        });
        if (arr[mid] === target) {
            steps.push({
                array: arr,
                low: lo,
                mid,
                high: hi,
                foundIndex: mid,
                done: true,
                comparisons,
                activeLine: 3,
                stateLabel: 'Found',
                note: `Match found! Target ${target} is at index ${mid} after ${comparisons} checks.`,
            });
            return steps;
        }
        if (arr[mid] < target) {
            lo = mid + 1;
            steps.push({
                array: arr,
                low: lo,
                mid,
                high: hi,
                foundIndex: null,
                done: false,
                comparisons,
                activeLine: 4,
                stateLabel: 'Shift Right',
                note: `${arr[mid]} < ${target}, discard left half and move low to ${lo}.`,
            });
        }
        else {
            hi = mid - 1;
            steps.push({
                array: arr,
                low: lo,
                mid,
                high: hi,
                foundIndex: null,
                done: false,
                comparisons,
                activeLine: 5,
                stateLabel: 'Shift Left',
                note: `${arr[mid]} > ${target}, discard right half and move high to ${hi}.`,
            });
        }
    }
    steps.push({
        array: arr,
        low: lo,
        mid: null,
        high: hi,
        foundIndex: null,
        done: true,
        comparisons,
        activeLine: 7,
        stateLabel: 'Not Found',
        note: `Search window exhausted (low > high). Target ${target} is not in the array.`,
    });
    return steps;
}
export function buildBst(values) {
    let root = null;
    let nextId = 1;
    function insert(node, value) {
        if (!node) {
            return { id: nextId++, value, left: null, right: null };
        }
        if (value < node.value) {
            return { ...node, left: insert(node.left, value) };
        }
        if (value > node.value) {
            return { ...node, right: insert(node.right, value) };
        }
        return node; // ignore duplicate
    }
    for (const val of values) {
        root = insert(root, val);
    }
    return root;
}
export function layoutBstNodes(root) {
    const result = [];
    if (!root)
        return result;
    function place(node, depth, minX, maxX, parentId) {
        if (!node)
            return;
        const x = (minX + maxX) / 2;
        const y = 46 + depth * 74;
        result.push({ id: node.id, value: node.value, x, y, parentId });
        place(node.left, depth + 1, minX, x, node.id);
        place(node.right, depth + 1, x, maxX, node.id);
    }
    place(root, 0, 28, 572, null);
    return result;
}
export function generateBstTraversalSteps(root, order) {
    const steps = [];
    const visitedIds = [];
    const outputValues = [];
    steps.push({
        activeNodeId: null,
        visitedIds: [],
        pathIds: [],
        foundId: null,
        outputValues: [],
        activeLine: 0,
        stateLabel: 'Ready',
        note: `Starting ${order.toUpperCase()} traversal from root.`,
    });
    function visit(node) {
        if (!node)
            return;
        if (order === 'preorder') {
            visitedIds.push(node.id);
            outputValues.push(node.value);
            steps.push({
                activeNodeId: node.id,
                visitedIds: [...visitedIds],
                pathIds: [node.id],
                foundId: null,
                outputValues: [...outputValues],
                activeLine: 2,
                stateLabel: 'Visit Node',
                note: `Preorder visit: record ${node.value}, then explore left & right.`,
            });
        }
        visit(node.left);
        if (order === 'inorder') {
            visitedIds.push(node.id);
            outputValues.push(node.value);
            steps.push({
                activeNodeId: node.id,
                visitedIds: [...visitedIds],
                pathIds: [node.id],
                foundId: null,
                outputValues: [...outputValues],
                activeLine: 4,
                stateLabel: 'Visit Node',
                note: `Inorder visit: record ${node.value} (sorted sequence: [${outputValues.join(', ')}]).`,
            });
        }
        visit(node.right);
        if (order === 'postorder') {
            visitedIds.push(node.id);
            outputValues.push(node.value);
            steps.push({
                activeNodeId: node.id,
                visitedIds: [...visitedIds],
                pathIds: [node.id],
                foundId: null,
                outputValues: [...outputValues],
                activeLine: 6,
                stateLabel: 'Visit Node',
                note: `Postorder visit: both subtrees done, record ${node.value}.`,
            });
        }
    }
    visit(root);
    steps.push({
        activeNodeId: null,
        visitedIds: [...visitedIds],
        pathIds: [],
        foundId: null,
        outputValues: [...outputValues],
        activeLine: 7,
        stateLabel: 'Complete',
        note: `${order[0].toUpperCase() + order.slice(1)} complete: [${outputValues.join(' → ')}].`,
    });
    return steps;
}
export function generateBstSearchSteps(root, target) {
    const steps = [];
    const pathIds = [];
    let curr = root;
    steps.push({
        activeNodeId: null,
        visitedIds: [],
        pathIds: [],
        foundId: null,
        outputValues: [],
        activeLine: 0,
        stateLabel: 'Search Start',
        note: `Searching BST for target value ${target}.`,
    });
    while (curr) {
        pathIds.push(curr.id);
        if (curr.value === target) {
            steps.push({
                activeNodeId: curr.id,
                visitedIds: [...pathIds],
                pathIds: [...pathIds],
                foundId: curr.id,
                outputValues: [curr.value],
                activeLine: 4,
                stateLabel: 'Found',
                note: `Target ${target} found in ${pathIds.length} step${pathIds.length === 1 ? '' : 's'}!`,
            });
            return steps;
        }
        if (target < curr.value) {
            steps.push({
                activeNodeId: curr.id,
                visitedIds: [...pathIds],
                pathIds: [...pathIds],
                foundId: null,
                outputValues: [],
                activeLine: 3,
                stateLabel: 'Branch Left',
                note: `${target} < ${curr.value}, descend into left subtree.`,
            });
            curr = curr.left;
        }
        else {
            steps.push({
                activeNodeId: curr.id,
                visitedIds: [...pathIds],
                pathIds: [...pathIds],
                foundId: null,
                outputValues: [],
                activeLine: 5,
                stateLabel: 'Branch Right',
                note: `${target} > ${curr.value}, descend into right subtree.`,
            });
            curr = curr.right;
        }
    }
    steps.push({
        activeNodeId: null,
        visitedIds: [...pathIds],
        pathIds: [...pathIds],
        foundId: null,
        outputValues: [],
        activeLine: 1,
        stateLabel: 'Not Found',
        note: `Reached null pointer — value ${target} does not exist in this BST.`,
    });
    return steps;
}
export const SAMPLE_GRAPH_NODES = [
    { id: 'A', x: 96, y: 155 },
    { id: 'B', x: 215, y: 65 },
    { id: 'C', x: 215, y: 245 },
    { id: 'D', x: 345, y: 55 },
    { id: 'E', x: 345, y: 155 },
    { id: 'F', x: 345, y: 255 },
    { id: 'G', x: 485, y: 95 },
    { id: 'H', x: 485, y: 215 },
];
export const SAMPLE_GRAPH_EDGES = [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'B', to: 'E' },
    { from: 'C', to: 'E' },
    { from: 'C', to: 'F' },
    { from: 'D', to: 'G' },
    { from: 'E', to: 'G' },
    { from: 'E', to: 'H' },
    { from: 'F', to: 'H' },
];
export function buildGraphAdjacency(nodes = SAMPLE_GRAPH_NODES, edges = SAMPLE_GRAPH_EDGES) {
    const adj = {};
    for (const node of nodes)
        adj[node.id] = [];
    for (const edge of edges) {
        if (!adj[edge.from] || !adj[edge.to])
            continue;
        adj[edge.from].push(edge.to);
        adj[edge.to].push(edge.from);
    }
    for (const key of Object.keys(adj)) {
        adj[key].sort();
    }
    return adj;
}
export function generateGraphTraversalSteps(mode, startNodeId = 'A', customGraph) {
    const nodes = customGraph?.nodes ?? SAMPLE_GRAPH_NODES;
    const edges = customGraph?.edges ?? SAMPLE_GRAPH_EDGES;
    const adj = buildGraphAdjacency(nodes, edges);
    const fallbackStart = nodes[0]?.id ?? 'A';
    const start = adj[startNodeId] ? startNodeId : fallbackStart;
    const steps = [];
    if (mode === 'bfs') {
        const visited = new Set([start]);
        const queue = [start];
        const order = [];
        const parentMap = { [start]: null };
        const depthMap = { [start]: 0 };
        const traversedEdges = [];
        steps.push({
            current: null,
            visited: Array.from(visited),
            frontier: [...queue],
            activeEdge: null,
            order: [],
            parentMap: { ...parentMap },
            depthMap: { ...depthMap },
            traversedEdges: [...traversedEdges],
            activeLine: 0,
            stateLabel: 'Enqueued',
            note: `Enqueue start node ${start} into FIFO queue and mark visited.`,
        });
        while (queue.length > 0) {
            const u = queue.shift();
            order.push(u);
            steps.push({
                current: u,
                visited: Array.from(visited),
                frontier: [...queue],
                activeEdge: null,
                order: [...order],
                parentMap: { ...parentMap },
                depthMap: { ...depthMap },
                traversedEdges: [...traversedEdges],
                activeLine: 2,
                stateLabel: 'Dequeue',
                note: `Dequeued ${u}. Exploring unvisited neighbors [${adj[u].join(', ')}].`,
            });
            for (const v of adj[u]) {
                if (!visited.has(v)) {
                    visited.add(v);
                    queue.push(v);
                    parentMap[v] = u;
                    depthMap[v] = (depthMap[u] ?? 0) + 1;
                    traversedEdges.push([u, v]);
                    steps.push({
                        current: u,
                        visited: Array.from(visited),
                        frontier: [...queue],
                        activeEdge: [u, v],
                        order: [...order],
                        parentMap: { ...parentMap },
                        depthMap: { ...depthMap },
                        traversedEdges: [...traversedEdges],
                        activeLine: 5,
                        stateLabel: 'Discover',
                        note: `Discovered ${v} via edge ${u}–${v}; appended ${v} to queue.`,
                    });
                }
            }
        }
        steps.push({
            current: null,
            visited: Array.from(visited),
            frontier: [],
            activeEdge: null,
            order: [...order],
            parentMap: { ...parentMap },
            depthMap: { ...depthMap },
            traversedEdges: [...traversedEdges],
            activeLine: 8,
            stateLabel: 'Complete',
            note: `BFS complete! Layer-by-layer order: ${order.join(' → ')}.`,
        });
        return steps;
    }
    // DFS (iterative stack with discovery parent tracking)
    const visited = new Set();
    const stack = [start];
    const pendingParent = { [start]: null };
    const parentMap = { [start]: null };
    const depthMap = { [start]: 0 };
    const traversedEdges = [];
    const order = [];
    steps.push({
        current: null,
        visited: [],
        frontier: [...stack],
        activeEdge: null,
        order: [],
        parentMap: { ...parentMap },
        depthMap: { ...depthMap },
        traversedEdges: [...traversedEdges],
        activeLine: 0,
        stateLabel: 'Pushed',
        note: `Push start node ${start} onto LIFO stack.`,
    });
    while (stack.length > 0) {
        const u = stack.pop();
        if (visited.has(u))
            continue;
        visited.add(u);
        order.push(u);
        const discoveredFrom = pendingParent[u] ?? null;
        parentMap[u] = discoveredFrom;
        depthMap[u] = discoveredFrom === null ? 0 : (depthMap[discoveredFrom] ?? 0) + 1;
        if (discoveredFrom !== null) {
            traversedEdges.push([discoveredFrom, u]);
        }
        steps.push({
            current: u,
            visited: Array.from(visited),
            frontier: [...stack],
            activeEdge: discoveredFrom ? [discoveredFrom, u] : null,
            order: [...order],
            parentMap: { ...parentMap },
            depthMap: { ...depthMap },
            traversedEdges: [...traversedEdges],
            activeLine: 4,
            stateLabel: 'Pop & Visit',
            note: discoveredFrom !== null
                ? `Popped ${u} (from ${discoveredFrom}) and marked visited.`
                : `Popped start node ${u} from stack and marked visited.`,
        });
        const neighbors = [...adj[u]].reverse();
        for (const v of neighbors) {
            if (!visited.has(v)) {
                stack.push(v);
                pendingParent[v] = u;
                steps.push({
                    current: u,
                    visited: Array.from(visited),
                    frontier: [...stack],
                    activeEdge: [u, v],
                    order: [...order],
                    parentMap: { ...parentMap },
                    depthMap: { ...depthMap },
                    traversedEdges: [...traversedEdges],
                    activeLine: 6,
                    stateLabel: 'Push Neighbor',
                    note: `Pushed unvisited neighbor ${v} via edge ${u}–${v} onto stack.`,
                });
            }
        }
    }
    steps.push({
        current: null,
        visited: Array.from(visited),
        frontier: [],
        activeEdge: null,
        order: [...order],
        parentMap: { ...parentMap },
        depthMap: { ...depthMap },
        traversedEdges: [...traversedEdges],
        activeLine: 7,
        stateLabel: 'Complete',
        note: `DFS complete! Depth-first order: ${order.join(' → ')}.`,
    });
    return steps;
}
export function generateLinkedListReverseSteps(values) {
    const list = [...values];
    const steps = [];
    const reversedEdges = [];
    steps.push({
        values: list,
        prevIdx: null,
        currIdx: list.length > 0 ? 0 : null,
        nextIdx: null,
        reversedEdges: [],
        activeLine: 0,
        stateLabel: 'Init Pointers',
        note: 'Initialize prev = null and curr = head (index 0).',
    });
    let prev = null;
    let curr = list.length > 0 ? 0 : null;
    while (curr !== null && curr < list.length) {
        const next = curr + 1 < list.length ? curr + 1 : null;
        steps.push({
            values: list,
            prevIdx: prev,
            currIdx: curr,
            nextIdx: next,
            reversedEdges: [...reversedEdges],
            activeLine: 2,
            stateLabel: 'Save Next',
            note: `Saved next = ${next !== null ? `node(${list[next]})` : 'null'} before rewiring.`,
        });
        reversedEdges.push(curr);
        steps.push({
            values: list,
            prevIdx: prev,
            currIdx: curr,
            nextIdx: next,
            reversedEdges: [...reversedEdges],
            activeLine: 3,
            stateLabel: 'Flip Pointer',
            note: `Reversed node(${list[curr]}).next → ${prev !== null ? `node(${list[prev]})` : 'null'}.`,
        });
        prev = curr;
        curr = next;
        steps.push({
            values: list,
            prevIdx: prev,
            currIdx: curr,
            nextIdx: null,
            reversedEdges: [...reversedEdges],
            activeLine: 5,
            stateLabel: 'Advance',
            note: `Moved prev → node(${list[prev]}), curr → ${curr !== null ? `node(${list[curr]})` : 'null'}.`,
        });
    }
    steps.push({
        values: list,
        prevIdx: prev,
        currIdx: null,
        nextIdx: null,
        reversedEdges: [...reversedEdges],
        activeLine: 7,
        stateLabel: 'Reversed',
        note: `Reversal complete! New head is ${prev !== null ? `node(${list[prev]})` : 'null'}.`,
    });
    return steps;
}
