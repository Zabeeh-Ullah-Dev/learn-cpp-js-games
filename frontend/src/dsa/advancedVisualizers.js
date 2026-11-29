export const EXTENDED_SORT_META = {
    selection: {
        title: 'Selection Sort',
        timeBest: 'O(n²)',
        timeAvg: 'O(n²)',
        timeWorst: 'O(n²)',
        space: 'O(1)',
        summary: 'Repeatedly scans the unsorted suffix to find the minimum element and swaps it directly into the next sorted slot.',
        relatedTopic: 'Searching & Sorting',
        cppLines: [
            'for (int i = 0; i < n - 1; i++) {',
            '  int minIdx = i;',
            '  for (int j = i + 1; j < n; j++) {',
            '    if (a[j] < a[minIdx]) minIdx = j;',
            '  }',
            '  if (minIdx != i) std::swap(a[i], a[minIdx]);',
            '}',
        ],
        jsLines: [
            'for (let i = 0; i < n - 1; i++) {',
            '  let minIdx = i;',
            '  for (let j = i + 1; j < n; j++) {',
            '    if (a[j] < a[minIdx]) minIdx = j;',
            '  }',
            '  if (minIdx !== i) [a[i], a[minIdx]] = [a[minIdx], a[i]];',
            '}',
        ],
    },
    heap: {
        title: 'Heap Sort',
        timeBest: 'O(n log n)',
        timeAvg: 'O(n log n)',
        timeWorst: 'O(n log n)',
        space: 'O(1)',
        summary: 'Builds an in-place Max-Heap so the largest value sits at index 0, swaps it to the end, and sifts down the reduced heap.',
        relatedTopic: 'Heaps & Priority Queues',
        cppLines: [
            'for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);',
            'for (int end = n - 1; end > 0; end--) {',
            '  std::swap(a[0], a[end]);',
            '  heapify(a, end, 0);',
            '}',
            '// Sift-down restores max-heap invariant',
            '// Largest value locked at a[end]',
        ],
        jsLines: [
            'for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(a, n, i);',
            'for (let end = n - 1; end > 0; end--) {',
            '  [a[0], a[end]] = [a[end], a[0]];',
            '  heapify(a, end, 0);',
            '}',
            '// Sift-down restores max-heap invariant',
            '// Largest value locked at a[end]',
        ],
    },
};
export function generateSelectionSortSteps(input) {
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
        note: `Starting Selection Sort on ${n} elements.`,
    });
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        steps.push({
            array: [...arr],
            comparing: [i],
            swapping: [],
            sorted: [...sorted],
            pivot: minIdx,
            activeLine: 1,
            comparisons,
            swaps,
            stateLabel: 'Init Min',
            note: `Assume minimum in suffix [${i}..${n - 1}] is index ${i} (${arr[i]}).`,
        });
        for (let j = i + 1; j < n; j++) {
            comparisons++;
            const foundSmaller = arr[j] < arr[minIdx];
            if (foundSmaller)
                minIdx = j;
            steps.push({
                array: [...arr],
                comparing: [j, minIdx],
                swapping: [],
                sorted: [...sorted],
                pivot: minIdx,
                activeLine: 3,
                comparisons,
                swaps,
                stateLabel: foundSmaller ? 'New Min' : 'Scanning',
                note: foundSmaller
                    ? `Found smaller value ${arr[j]} at index ${j}; minIdx updated to ${j}.`
                    : `Checked index ${j} (${arr[j]}) against current min ${arr[minIdx]}.`,
            });
        }
        if (minIdx !== i) {
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [],
                swapping: [i, minIdx],
                sorted: [...sorted, i],
                pivot: null,
                activeLine: 5,
                comparisons,
                swaps,
                stateLabel: 'Swapping',
                note: `Swapped minimum ${arr[i]} into sorted slot ${i}.`,
            });
        }
        sorted.push(i);
    }
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from({ length: n }, (_, k) => k),
        pivot: null,
        activeLine: 6,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Selection Sort finished in ${comparisons} comparisons and ${swaps} swaps.`,
    });
    return steps;
}
export function generateHeapSortSteps(input) {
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
        stateLabel: 'Build Heap',
        note: `Building in-place Max-Heap over ${n} elements.`,
    });
    function heapify(size, root) {
        let largest = root;
        const left = 2 * root + 1;
        const right = 2 * root + 2;
        if (left < size) {
            comparisons++;
            if (arr[left] > arr[largest])
                largest = left;
        }
        if (right < size) {
            comparisons++;
            if (arr[right] > arr[largest])
                largest = right;
        }
        if (largest !== root) {
            steps.push({
                array: [...arr],
                comparing: [root, largest],
                swapping: [],
                sorted: [...sorted],
                pivot: root,
                activeLine: 5,
                comparisons,
                swaps,
                stateLabel: 'Sift Compare',
                note: `Child index ${largest} (${arr[largest]}) > parent index ${root} (${arr[root]}).`,
            });
            [arr[root], arr[largest]] = [arr[largest], arr[root]];
            swaps++;
            steps.push({
                array: [...arr],
                comparing: [],
                swapping: [root, largest],
                sorted: [...sorted],
                pivot: largest,
                activeLine: 3,
                comparisons,
                swaps,
                stateLabel: 'Heapify Swap',
                note: `Promoted ${arr[root]} to index ${root} and sifting down index ${largest}.`,
            });
            heapify(size, largest);
        }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        heapify(n, i);
    }
    for (let end = n - 1; end > 0; end--) {
        [arr[0], arr[end]] = [arr[end], arr[0]];
        swaps++;
        sorted.push(end);
        steps.push({
            array: [...arr],
            comparing: [],
            swapping: [0, end],
            sorted: [...sorted],
            pivot: 0,
            activeLine: 2,
            comparisons,
            swaps,
            stateLabel: 'Extract Max',
            note: `Extracted max value ${arr[end]} to final sorted index ${end}.`,
        });
        heapify(end, 0);
    }
    steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from({ length: n }, (_, k) => k),
        pivot: null,
        activeLine: 6,
        comparisons,
        swaps,
        stateLabel: 'Sorted',
        note: `Heap Sort complete in ${comparisons} comparisons and ${swaps} swaps.`,
    });
    return steps;
}
export const WEIGHTED_GRAPH_NODES = [
    { id: 'A', x: 86, y: 150 },
    { id: 'B', x: 215, y: 65 },
    { id: 'C', x: 215, y: 235 },
    { id: 'D', x: 355, y: 65 },
    { id: 'E', x: 355, y: 235 },
    { id: 'F', x: 495, y: 150 },
];
export const WEIGHTED_GRAPH_EDGES = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'D', weight: 8 },
    { from: 'C', to: 'E', weight: 10 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'F', weight: 3 },
];
export const DIJKSTRA_META = {
    title: "Dijkstra's Shortest Path",
    timeBest: 'O((V+E) log V)',
    timeAvg: 'O((V+E) log V)',
    timeWorst: 'O((V+E) log V)',
    space: 'O(V)',
    summary: 'Greedily settles the closest unvisited vertex via a min-priority queue and relaxes outgoing weighted edges to guarantee optimal shortest paths.',
    relatedTopic: 'Graphs',
    cppLines: [
        'dist[src] = 0; pq.push({0, src});',
        'while (!pq.empty()) {',
        '  auto [d, u] = pq.top(); pq.pop();',
        '  if (d > dist[u]) continue;',
        '  for (auto [v, w] : adj[u]) {',
        '    if (dist[u] + w < dist[v]) {',
        '      dist[v] = dist[u] + w; pq.push({dist[v], v});',
        '    }',
        '  }',
        '}',
    ],
    jsLines: [
        'dist[src] = 0; pq.push([0, src]);',
        'while (pq.length > 0) {',
        '  const [d, u] = popMin(pq);',
        '  if (d > dist[u]) continue;',
        '  for (const [v, w] of adj[u]) {',
        '    if (dist[u] + w < dist[v]) {',
        '      dist[v] = dist[u] + w; pq.push([dist[v], v]);',
        '    }',
        '  }',
        '}',
    ],
};
export function generateDijkstraSteps(startId = 'A') {
    const adj = {};
    const distances = {};
    const previous = {};
    for (const n of WEIGHTED_GRAPH_NODES) {
        adj[n.id] = [];
        distances[n.id] = Infinity;
        previous[n.id] = null;
    }
    for (const e of WEIGHTED_GRAPH_EDGES) {
        adj[e.from].push({ to: e.to, weight: e.weight });
        adj[e.to].push({ to: e.from, weight: e.weight });
    }
    for (const id of Object.keys(adj)) {
        adj[id].sort((a, b) => a.to.localeCompare(b.to));
    }
    const src = adj[startId] ? startId : 'A';
    distances[src] = 0;
    const settled = new Set();
    const steps = [];
    steps.push({
        current: null,
        settled: [],
        distances: { ...distances },
        previous: { ...previous },
        activeEdge: null,
        relaxedNode: null,
        activeLine: 0,
        stateLabel: 'Initialize',
        note: `Set dist[${src}] = 0 and all other vertices to ∞.`,
    });
    while (settled.size < WEIGHTED_GRAPH_NODES.length) {
        let bestNode = null;
        let bestDist = Infinity;
        for (const n of WEIGHTED_GRAPH_NODES) {
            if (!settled.has(n.id) && distances[n.id] < bestDist) {
                bestDist = distances[n.id];
                bestNode = n.id;
            }
        }
        if (!bestNode)
            break;
        settled.add(bestNode);
        steps.push({
            current: bestNode,
            settled: Array.from(settled),
            distances: { ...distances },
            previous: { ...previous },
            activeEdge: null,
            relaxedNode: null,
            activeLine: 2,
            stateLabel: 'Settle Min',
            note: `Popped closest unsettled vertex ${bestNode} with locked shortest distance ${bestDist}.`,
        });
        for (const edge of adj[bestNode]) {
            if (settled.has(edge.to))
                continue;
            const cand = distances[bestNode] + edge.weight;
            if (cand < distances[edge.to]) {
                const oldVal = distances[edge.to];
                distances[edge.to] = cand;
                previous[edge.to] = bestNode;
                steps.push({
                    current: bestNode,
                    settled: Array.from(settled),
                    distances: { ...distances },
                    previous: { ...previous },
                    activeEdge: [bestNode, edge.to],
                    relaxedNode: edge.to,
                    activeLine: 6,
                    stateLabel: 'Relax Edge',
                    note: `Relaxed ${bestNode}→${edge.to} (w=${edge.weight}): dist[${edge.to}] improved from ${oldVal === Infinity ? '∞' : oldVal} to ${cand}.`,
                });
            }
            else {
                steps.push({
                    current: bestNode,
                    settled: Array.from(settled),
                    distances: { ...distances },
                    previous: { ...previous },
                    activeEdge: [bestNode, edge.to],
                    relaxedNode: null,
                    activeLine: 5,
                    stateLabel: 'No Improve',
                    note: `Checked ${bestNode}→${edge.to}: ${cand} >= current dist[${edge.to}] (${distances[edge.to]}).`,
                });
            }
        }
    }
    steps.push({
        current: null,
        settled: Array.from(settled),
        distances: { ...distances },
        previous: { ...previous },
        activeEdge: null,
        relaxedNode: null,
        activeLine: 9,
        stateLabel: 'Optimal Paths',
        note: `All shortest distances from ${src} finalized: ${Object.entries(distances)
            .map(([k, v]) => `${k}:${v}`)
            .join(', ')}.`,
    });
    return steps;
}
export const STACK_PARENS_META = {
    title: 'Stack — Balanced Parentheses',
    timeBest: 'O(n)',
    timeAvg: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n)',
    summary: 'Pushes opening brackets onto a LIFO stack and verifies each closing bracket matches the most recently opened symbol.',
    relatedTopic: 'Stacks & Queues',
    cppLines: [
        'stack<char> st;',
        'for (char c : s) {',
        '  if (c == \'(\' || c == \'[\' || c == \'{\') st.push(c);',
        '  else {',
        '    if (st.empty() || !matches(st.top(), c)) return false;',
        '    st.pop();',
        '  }',
        '}',
        'return st.empty();',
    ],
    jsLines: [
        'const stack = [];',
        'for (const c of s) {',
        '  if (c === "(" || c === "[" || c === "{") stack.push(c);',
        '  else {',
        '    if (!stack.length || !matches(stack.at(-1), c)) return false;',
        '    stack.pop();',
        '  }',
        '}',
        'return stack.length === 0;',
    ],
};
export function generateBalancedParensSteps(rawExpr) {
    const expr = rawExpr.replace(/[^()[\]{}]/g, '') || '({[]})';
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    const steps = [];
    steps.push({
        expression: expr,
        index: -1,
        stack: [],
        valid: null,
        activeLine: 0,
        stateLabel: 'Ready',
        note: `Validating bracket sequence "${expr}" using a LIFO stack.`,
    });
    for (let i = 0; i < expr.length; i++) {
        const ch = expr[i];
        if (ch === '(' || ch === '[' || ch === '{') {
            stack.push(ch);
            steps.push({
                expression: expr,
                index: i,
                stack: [...stack],
                valid: null,
                activeLine: 2,
                stateLabel: 'Push',
                note: `Index ${i}: saw opening '${ch}', pushed onto stack (size ${stack.length}).`,
            });
        }
        else {
            const top = stack[stack.length - 1];
            if (!top || top !== pairs[ch]) {
                steps.push({
                    expression: expr,
                    index: i,
                    stack: [...stack],
                    valid: false,
                    activeLine: 4,
                    stateLabel: 'Mismatch',
                    note: `Index ${i}: '${ch}' does not match stack top '${top ?? 'empty'}'. Expression is INVALID.`,
                });
                return steps;
            }
            stack.pop();
            steps.push({
                expression: expr,
                index: i,
                stack: [...stack],
                valid: null,
                activeLine: 5,
                stateLabel: 'Match & Pop',
                note: `Index ${i}: closing '${ch}' matched '${top}' — popped top of stack.`,
            });
        }
    }
    const isBalanced = stack.length === 0;
    steps.push({
        expression: expr,
        index: expr.length,
        stack: [...stack],
        valid: isBalanced,
        activeLine: 8,
        stateLabel: isBalanced ? 'Balanced' : 'Unclosed',
        note: isBalanced
            ? 'Stack is empty at end of input — expression is VALID & balanced!'
            : `Input ended with unclosed brackets [${stack.join(', ')}] — INVALID.`,
    });
    return steps;
}
export const QUEUE_META = {
    title: 'Queue — FIFO Operations',
    timeBest: 'O(1)',
    timeAvg: 'O(1)',
    timeWorst: 'O(1)',
    space: 'O(n)',
    summary: 'Enqueues incoming elements at the Rear and dequeues oldest elements from the Front in strict First-In, First-Out order.',
    relatedTopic: 'Stacks & Queues',
    cppLines: [
        'queue<int> q;',
        'for (int x : incoming) {',
        '  q.push(x); // enqueue at rear',
        '}',
        'while (!q.empty()) {',
        '  int front = q.front(); // inspect front',
        '  q.pop(); // dequeue from front',
        '}',
    ],
    jsLines: [
        'const queue = [];',
        'for (const x of incoming) {',
        '  queue.push(x); // enqueue at rear',
        '}',
        'while (queue.length > 0) {',
        '  const front = queue[0]; // inspect front',
        '  queue.shift(); // dequeue from front',
        '}',
    ],
};
export function generateQueueSteps(inputValues) {
    const incoming = (inputValues.length >= 2 ? inputValues : [14, 27, 42, 58, 73]).slice(0, 7);
    const queue = [];
    const dequeued = [];
    const steps = [];
    steps.push({
        queue: [],
        dequeued: [],
        operation: 'init',
        activeValue: null,
        activeLine: 0,
        stateLabel: 'Initialize',
        note: `Created empty FIFO queue ready to process [${incoming.join(', ')}].`,
    });
    // Enqueue first 3 elements, then interleave dequeue & enqueue so users see live FIFO flow
    const initialBatch = Math.min(3, incoming.length);
    for (let i = 0; i < initialBatch; i++) {
        const val = incoming[i];
        queue.push(val);
        steps.push({
            queue: [...queue],
            dequeued: [...dequeued],
            operation: 'enqueue',
            activeValue: val,
            activeLine: 2,
            stateLabel: `Enqueue ${val}`,
            note: `Enqueued ${val} at REAR (size = ${queue.length}, FRONT = ${queue[0]}).`,
        });
    }
    for (let i = initialBatch; i < incoming.length; i++) {
        if (queue.length > 0) {
            const front = queue[0];
            steps.push({
                queue: [...queue],
                dequeued: [...dequeued],
                operation: 'peek',
                activeValue: front,
                activeLine: 5,
                stateLabel: `Peek Front (${front})`,
                note: `FRONT pointer inspects oldest item ${front} before removing it.`,
            });
            queue.shift();
            dequeued.push(front);
            steps.push({
                queue: [...queue],
                dequeued: [...dequeued],
                operation: 'dequeue',
                activeValue: front,
                activeLine: 6,
                stateLabel: `Dequeue ${front}`,
                note: `Dequeued ${front} from FRONT. Processed output: [${dequeued.join(', ')}].`,
            });
        }
        const val = incoming[i];
        queue.push(val);
        steps.push({
            queue: [...queue],
            dequeued: [...dequeued],
            operation: 'enqueue',
            activeValue: val,
            activeLine: 2,
            stateLabel: `Enqueue ${val}`,
            note: `Enqueued ${val} at REAR while keeping earlier elements at the front.`,
        });
    }
    while (queue.length > 0) {
        const front = queue.shift();
        dequeued.push(front);
        steps.push({
            queue: [...queue],
            dequeued: [...dequeued],
            operation: 'dequeue',
            activeValue: front,
            activeLine: 6,
            stateLabel: `Dequeue ${front}`,
            note: `Dequeued ${front} from FRONT in exact arrival order.`,
        });
    }
    steps.push({
        queue: [],
        dequeued: [...dequeued],
        operation: 'done',
        activeValue: null,
        activeLine: 7,
        stateLabel: 'FIFO Complete',
        note: `All items drained in strict FIFO order: [${dequeued.join(' → ')}].`,
    });
    return steps;
}
export const KNAPSACK_META = {
    title: '0/1 Knapsack (Tabulation DP)',
    timeBest: 'O(n · W)',
    timeAvg: 'O(n · W)',
    timeWorst: 'O(n · W)',
    space: 'O(n · W)',
    summary: 'Fills a 2D DP table where dp[i][w] stores the maximum value achievable using the first i items with capacity w.',
    relatedTopic: 'Dynamic Programming',
    cppLines: [
        'vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));',
        'for (int i = 1; i <= n; i++) {',
        '  for (int w = 1; w <= W; w++) {',
        '    dp[i][w] = dp[i - 1][w]; // skip item i',
        '    if (wt[i - 1] <= w) {',
        '      dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);',
        '    }',
        '  }',
        '}',
    ],
    jsLines: [
        'const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));',
        'for (let i = 1; i <= n; i++) {',
        '  for (let w = 1; w <= W; w++) {',
        '    dp[i][w] = dp[i - 1][w]; // skip item i',
        '    if (wt[i - 1] <= w) {',
        '      dp[i][w] = Math.max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);',
        '    }',
        '  }',
        '}',
    ],
};
export const DEFAULT_KNAPSACK_ITEMS = [
    { name: 'Item 1', weight: 2, value: 3 },
    { name: 'Item 2', weight: 3, value: 4 },
    { name: 'Item 3', weight: 4, value: 5 },
    { name: 'Item 4', weight: 5, value: 8 },
];
export function generateKnapsackSteps(items = DEFAULT_KNAPSACK_ITEMS, capacity = 7) {
    const n = items.length;
    const W = Math.max(1, Math.min(10, Math.floor(capacity)));
    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
    const cloneDp = () => dp.map((row) => [...row]);
    const steps = [];
    steps.push({
        items,
        capacity: W,
        dp: cloneDp(),
        activeCell: null,
        sourceCells: [],
        decision: 'Base cases initialized to 0',
        activeLine: 0,
        stateLabel: 'Initialize',
        note: `Created (${n + 1} × ${W + 1}) DP table with 0 base row and 0 base column.`,
    });
    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];
        for (let w = 1; w <= W; w++) {
            const skip = dp[i - 1][w];
            const sources = [[i - 1, w]];
            let best = skip;
            let decision = `Skip ${item.name} (wt ${item.weight} > cap ${w})`;
            let line = 3;
            if (item.weight <= w) {
                const take = item.value + dp[i - 1][w - item.weight];
                sources.push([i - 1, w - item.weight]);
                if (take > skip) {
                    best = take;
                    decision = `Take ${item.name}: ${item.value} + dp[${i - 1}][${w - item.weight}] = ${take} > skip (${skip})`;
                }
                else {
                    decision = `Skip ${item.name}: skip (${skip}) >= take (${take})`;
                }
                line = 5;
            }
            dp[i][w] = best;
            steps.push({
                items,
                capacity: W,
                dp: cloneDp(),
                activeCell: [i, w],
                sourceCells: sources,
                decision,
                activeLine: line,
                stateLabel: `dp[${i}][${w}] = ${best}`,
                note: `Cell (${i}, ${w}): ${decision}.`,
            });
        }
    }
    steps.push({
        items,
        capacity: W,
        dp: cloneDp(),
        activeCell: [n, W],
        sourceCells: [],
        decision: `Optimal value = ${dp[n][W]}`,
        activeLine: 8,
        stateLabel: 'Complete',
        note: `0/1 Knapsack finished! Maximum achievable value for capacity ${W} is ${dp[n][W]}.`,
    });
    return steps;
}
export const NQUEENS_META = {
    title: 'N-Queens Backtracking',
    timeBest: 'O(N!)',
    timeAvg: 'O(N!)',
    timeWorst: 'O(N!)',
    space: 'O(N)',
    summary: 'Places one queen per row, pruning invalid column and diagonal attacks immediately and backtracking when a dead end is reached.',
    relatedTopic: 'Recursion & Backtracking',
    cppLines: [
        'bool solve(int row, vector<int>& cols) {',
        '  if (row == N) return true;',
        '  for (int c = 0; c < N; c++) {',
        '    if (isSafe(row, c, cols)) {',
        '      cols[row] = c;',
        '      if (solve(row + 1, cols)) return true;',
        '      cols[row] = -1; // backtrack',
        '    }',
        '  }',
        '  return false;',
        '}',
    ],
    jsLines: [
        'function solve(row, cols) {',
        '  if (row === N) return true;',
        '  for (let c = 0; c < N; c++) {',
        '    if (isSafe(row, c, cols)) {',
        '      cols[row] = c;',
        '      if (solve(row + 1, cols)) return true;',
        '      cols[row] = null; // backtrack',
        '    }',
        '  }',
        '  return false;',
        '}',
    ],
};
export function generateNQueensSteps(boardSize = 4) {
    const n = Math.max(4, Math.min(6, Math.floor(boardSize)));
    const queens = Array(n).fill(null);
    const steps = [];
    let backtracks = 0;
    steps.push({
        n,
        queens: [...queens],
        testingCell: null,
        conflict: false,
        backtracks: 0,
        solved: false,
        activeLine: 0,
        stateLabel: 'Start',
        note: `Solving ${n}-Queens: place ${n} queens with no shared row, column, or diagonal.`,
    });
    function isSafe(row, col) {
        for (let r = 0; r < row; r++) {
            const c = queens[r];
            if (c === null)
                continue;
            if (c === col || Math.abs(c - col) === Math.abs(r - row))
                return false;
        }
        return true;
    }
    function solve(row) {
        if (row === n) {
            steps.push({
                n,
                queens: [...queens],
                testingCell: null,
                conflict: false,
                backtracks,
                solved: true,
                activeLine: 1,
                stateLabel: 'Solved',
                note: `Valid ${n}-Queens arrangement found after ${backtracks} backtracks!`,
            });
            return true;
        }
        for (let col = 0; col < n; col++) {
            const safe = isSafe(row, col);
            steps.push({
                n,
                queens: [...queens],
                testingCell: [row, col],
                conflict: !safe,
                backtracks,
                solved: false,
                activeLine: 3,
                stateLabel: safe ? 'Safe Cell' : 'Conflict',
                note: safe
                    ? `Row ${row}, Col ${col} has no attack conflicts — safe to place queen.`
                    : `Row ${row}, Col ${col} is under attack — pruning branch.`,
            });
            if (safe) {
                queens[row] = col;
                steps.push({
                    n,
                    queens: [...queens],
                    testingCell: [row, col],
                    conflict: false,
                    backtracks,
                    solved: false,
                    activeLine: 4,
                    stateLabel: 'Place Queen',
                    note: `Placed Queen at (${row}, ${col}). Recursing to row ${row + 1}.`,
                });
                if (solve(row + 1))
                    return true;
                queens[row] = null;
                backtracks++;
                steps.push({
                    n,
                    queens: [...queens],
                    testingCell: [row, col],
                    conflict: true,
                    backtracks,
                    solved: false,
                    activeLine: 6,
                    stateLabel: 'Backtrack',
                    note: `Dead end below (${row}, ${col}) — removed queen and backtracked (#${backtracks}).`,
                });
            }
        }
        return false;
    }
    solve(0);
    return steps;
}
