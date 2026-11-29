import { buildTopicProblems } from './builder';
const SEEDS = [
    {
        id: 'graph-bfs-traversal',
        title: 'Breadth-First Search (BFS) Traversal',
        difficulty: 'Easy',
        tags: ['Graphs', 'BFS', 'Queue'],
        statement: 'Given n vertices (0..n-1), undirected edge list edges, and a start vertex, return the BFS visitation order (visit neighbors in ascending vertex order).',
        inputFormat: 'Integer n, array of [u, v] edges, integer start.',
        outputFormat: 'Array of visited vertices in BFS order.',
        constraints: ['1 <= n <= 10^4'],
        samples: [
            { input: 'n = 5, edges = [[0,1],[0,2],[1,3],[2,4]], start = 0', output: '[0,1,2,3,4]', explanation: 'Visits level 0 (0), level 1 (1,2), level 2 (3,4).', jsArgs: [5, [[0, 1], [0, 2], [1, 3], [2, 4]], 0] },
            { input: 'n = 4, edges = [[0,2],[0,1],[1,3]], start = 0', output: '[0,1,2,3]', explanation: 'Sorted adjacency visits 1 before 2.', jsArgs: [4, [[0, 2], [0, 1], [1, 3]], 0] },
        ],
        hints: [
            'Build an adjacency list and sort each vertex’s neighbors ascending.',
            'Mark start visited when enqueuing (NOT when dequeuing) to prevent duplicate enqueues.',
            'Process FIFO queue until empty.',
        ],
        fnName: 'bfsTraversal',
        jsParams: 'n, edges, start',
        jsSolution: `function bfsTraversal(n, edges, start) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  adj.forEach((a) => a.sort((x, y) => x - y));
  const vis = new Uint8Array(n);
  const q = [start], order = [];
  vis[start] = 1;
  for (let head = 0; head < q.length; head++) {
    const u = q[head];
    order.push(u);
    for (const v of adj[u]) {
      if (!vis[v]) { vis[v] = 1; q.push(v); }
    }
  }
  return order;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>
using namespace std;

vector<int> bfs(int n, const vector<pair<int,int>>& edges, int start) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) { adj[u].push_back(v); adj[v].push_back(u); }
    for (auto& l : adj) sort(l.begin(), l.end());
    vector<bool> vis(n, false); queue<int> q; vector<int> out;
    vis[start] = true; q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop(); out.push_back(u);
        for (int v : adj[u]) if (!vis[v]) { vis[v] = true; q.push(v); }
    }
    return out;
}

int main() {
    for (int x : bfs(5, {{0,1},{0,2},{1,3},{2,4}}, 0)) cout << x << " ";
    return 0;
}`,
        explanation: 'Marking nodes visited upon enqueue guarantees every vertex and edge is explored at most once in O(V + E).',
        dryRun: 'Start 0 -> enqueue 1,2 -> pop 1 enqueue 3 -> pop 2 enqueue 4 -> [0,1,2,3,4].',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'graph-dfs-traversal',
        title: 'Depth-First Search (DFS) Traversal',
        difficulty: 'Easy',
        tags: ['Graphs', 'DFS', 'Recursion'],
        statement: 'Given n vertices, undirected edges, and a start vertex, return the recursive DFS visitation order (visiting neighbors in ascending order).',
        inputFormat: 'Integer n, array of [u, v] edges, integer start.',
        outputFormat: 'Array of visited vertices in DFS preorder.',
        constraints: ['1 <= n <= 10^4'],
        samples: [
            { input: 'n = 5, edges = [[0,1],[0,2],[1,3],[2,4]], start = 0', output: '[0,1,3,2,4]', explanation: 'Explores 0->1->3 deeply before backtracking to 2->4.', jsArgs: [5, [[0, 1], [0, 2], [1, 3], [2, 4]], 0] },
            { input: 'n = 3, edges = [[0,1],[1,2]], start = 0', output: '[0,1,2]', explanation: 'Linear chain.', jsArgs: [3, [[0, 1], [1, 2]], 0] },
        ],
        hints: [
            'Build sorted adjacency lists.',
            'Mark visited immediately on entering dfs(u) and push u.',
            'Recurse into every unvisited neighbor v.',
        ],
        fnName: 'dfsTraversal',
        jsParams: 'n, edges, start',
        jsSolution: `function dfsTraversal(n, edges, start) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }
  adj.forEach((a) => a.sort((x, y) => x - y));
  const vis = new Uint8Array(n), order = [];
  const dfs = (u) => {
    vis[u] = 1;
    order.push(u);
    for (const v of adj[u]) if (!vis[v]) dfs(v);
  };
  dfs(start);
  return order;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis, vector<int>& out) {
    vis[u] = true; out.push_back(u);
    for (int v : adj[u]) if (!vis[v]) dfs(v, adj, vis, out);
}

int main() {
    vector<vector<int>> adj = {{1,2},{0,3},{0,4},{1},{2}};
    vector<bool> vis(5, false); vector<int> out;
    dfs(0, adj, vis, out);
    for (int x : out) cout << x << " ";
    return 0;
}`,
        explanation: 'DFS explores full branch depth before backtracking, visiting every reachable vertex and edge once.',
        dryRun: '0 -> 1 -> 3 (dead end) -> backtrack to 0 -> 2 -> 4 -> [0,1,3,2,4].',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'number-of-islands',
        title: 'Number of Islands',
        difficulty: 'Medium',
        tags: ['Graphs', 'Grid DFS', 'Connected Components'],
        statement: 'Given an m x n binary grid of "1" (land) and "0" (water), return the number of disconnected islands (horizontally or vertically connected land cells).',
        inputFormat: '2D array grid of "1" and "0" strings.',
        outputFormat: 'Integer island count.',
        constraints: ['1 <= m, n <= 300'],
        samples: [
            { input: 'grid = [["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]]', output: '3', explanation: '3 separate land clusters.', jsArgs: [[['1', '1', '0', '0'], ['1', '1', '0', '0'], ['0', '0', '1', '0'], ['0', '0', '0', '1']]] },
            { input: 'grid = [["1","1","1"],["0","1","0"],["1","1","1"]]', output: '1', explanation: 'All land forms one connected island.', jsArgs: [[['1', '1', '1'], ['0', '1', '0'], ['1', '1', '1']]] },
        ],
        hints: [
            'Iterate over every cell (r, c).',
            'Whenever you find "1", increment count and flood-fill its entire connected island to "0".',
            'Use iterative BFS/DFS so large grids never overflow the call stack.',
        ],
        fnName: 'numIslands',
        jsParams: 'grid',
        jsSolution: `function numIslands(grid) {
  const g = grid.map((row) => [...row]);
  const R = g.length, C = g[0].length;
  let islands = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (g[r][c] === '1') {
        islands++;
        const st = [[r, c]];
        g[r][c] = '0';
        while (st.length) {
          const [cr, cc] = st.pop();
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] === '1') {
              g[nr][nc] = '0';
              st.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return islands;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

void sink(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r+1, c); sink(g, r-1, c); sink(g, r, c+1); sink(g, r, c-1);
}

int numIslands(vector<vector<char>> g) {
    int ans = 0;
    for (int r = 0; r < (int)g.size(); r++)
        for (int c = 0; c < (int)g[0].size(); c++)
            if (g[r][c] == '1') { ans++; sink(g, r, c); }
    return ans;
}

int main() {
    cout << numIslands({{'1','1','0'},{'0','1','0'},{'0','0','1'}}) << "\\n";
    return 0;
}`,
        explanation: 'Flood-filling each discovered land component marks every cell at most once in O(m * n) total time.',
        dryRun: 'Finds component at (0,0) -> sinks 4 cells; finds (2,2) -> sinks 1; finds (3,3) -> sinks 1 -> 3.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(m * n)',
    },
    {
        id: 'course-schedule-cycle',
        title: 'Course Schedule (Can Finish All Courses)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Topological Sort', 'Kahn BFS'],
        statement: 'Given numCourses (0..n-1) and prerequisites [a, b] meaning course b must be taken before course a, return true if you can finish all courses (i.e., prerequisite graph is a DAG).',
        inputFormat: 'Integer numCourses and array of [course, prereq] pairs.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= numCourses <= 10^4'],
        samples: [
            { input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true', explanation: 'Take 0 then 1.', jsArgs: [2, [[1, 0]]] },
            { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: 'false', explanation: 'Circular dependency 0 <-> 1.', jsArgs: [2, [[1, 0], [0, 1]]] },
        ],
        hints: [
            'Model prerequisites as directed edges b -> a and track indegree[a].',
            'Enqueue all courses with indegree 0 (Kahn’s algorithm).',
            'Pop each course, decrement its neighbors’ indegrees, and check if total popped === numCourses.',
        ],
        fnName: 'canFinishCourses',
        jsParams: 'numCourses, prerequisites',
        jsSolution: `function canFinishCourses(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = new Int32Array(numCourses);
  for (const [a, b] of prerequisites) { adj[b].push(a); indeg[a]++; }
  const q = [];
  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);
  let taken = 0;
  for (let h = 0; h < q.length; h++) {
    const u = q[h];
    taken++;
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return taken === numCourses;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

bool canFinish(int n, const vector<pair<int,int>>& pre) {
    vector<vector<int>> adj(n); vector<int> indeg(n, 0);
    for (auto [a, b] : pre) { adj[b].push_back(a); indeg[a]++; }
    queue<int> q;
    for (int i = 0; i < n; i++) if (!indeg[i]) q.push(i);
    int done = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop(); done++;
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    return done == n;
}

int main() {
    cout << (canFinish(2, {{1,0}}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Kahn’s BFS topological peeling succeeds on all vertices if and only if no directed cycle exists.',
        dryRun: '[[1,0],[0,1]]: indeg=[1,1], queue empty -> taken=0 != 2 -> false.',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
    },
    {
        id: 'topological-sort-kahn',
        title: 'Topological Sort (Lexicographically Smallest)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Topological Sort', 'DAG'],
        statement: 'Given n vertices (0..n-1) and directed edges [u, v] (u before v), return the lexicographically smallest topological ordering, or [] if a cycle exists.',
        inputFormat: 'Integer n and directed edge list edges.',
        outputFormat: 'Topological order array or [].',
        constraints: ['1 <= n <= 10^4'],
        samples: [
            { input: 'n = 4, edges = [[0,1],[0,2],[1,3],[2,3]]', output: '[0,1,2,3]', explanation: '0 unlocks 1 and 2; 1 < 2 so 1 comes first, then 2, then 3.', jsArgs: [4, [[0, 1], [0, 2], [1, 3], [2, 3]]] },
            { input: 'n = 3, edges = [[0,1],[1,2],[2,0]]', output: '[]', explanation: 'Cycle prevents valid topological order.', jsArgs: [3, [[0, 1], [1, 2], [2, 0]]] },
        ],
        hints: [
            'Use Kahn’s algorithm with a min-priority queue (or sorted ready list) for zero-indegree nodes.',
            'Always pick the smallest available zero-indegree vertex next.',
            'Return [] if order.length < n.',
        ],
        fnName: 'topoSortSmallest',
        jsParams: 'n, edges',
        jsSolution: `function topoSortSmallest(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Int32Array(n);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const ready = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) ready.push(i);
  const out = [];
  while (ready.length) {
    ready.sort((a, b) => a - b);
    const u = ready.shift();
    out.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) ready.push(v);
  }
  return out.length === n ? out : [];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

vector<int> topoSort(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n); vector<int> indeg(n, 0);
    for (auto [u, v] : edges) { adj[u].push_back(v); indeg[v]++; }
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int i = 0; i < n; i++) if (!indeg[i]) pq.push(i);
    vector<int> out;
    while (!pq.empty()) {
        int u = pq.top(); pq.pop(); out.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) pq.push(v);
    }
    return (int)out.size() == n ? out : vector<int>{};
}

int main() {
    for (int x : topoSort(4, {{0,1},{0,2},{1,3},{2,3}})) cout << x << " ";
    return 0;
}`,
        explanation: 'Replacing Kahn’s FIFO queue with a min-heap produces the unique lexicographically smallest valid topological sequence.',
        dryRun: 'ready=[0] -> pop 0 -> ready=[1,2] -> pop 1 -> pop 2 -> ready=[3] -> [0,1,2,3].',
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
    },
    {
        id: 'dijkstra-shortest-paths',
        title: 'Dijkstra’s Shortest Path Algorithm',
        difficulty: 'Medium',
        tags: ['Graphs', 'Shortest Path', 'Dijkstra'],
        statement: 'Given a weighted directed graph with n nodes (0..n-1), edges [u, v, w] (w >= 0), and source node src, return an array of shortest distances from src to every node (-1 if unreachable).',
        inputFormat: 'Integer n, weighted edge list edges, integer src.',
        outputFormat: 'Array of shortest distances (-1 if unreachable).',
        constraints: ['1 <= n <= 10^4', 'w >= 0'],
        samples: [
            { input: 'n = 4, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]], src = 0', output: '[0,3,1,4]', explanation: '0->2(1)->1(3)->3(4).', jsArgs: [4, [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]], 0] },
            { input: 'n = 3, edges = [[0,1,5]], src = 0', output: '[0,5,-1]', explanation: 'Node 2 is unreachable.', jsArgs: [3, [[0, 1, 5]], 0] },
        ],
        hints: [
            'Initialize dist[src] = 0 and all others to Infinity.',
            'Repeatedly extract the unfinalized node u with minimum dist[u].',
            'Relax every outgoing edge (u, v, w): if dist[u] + w < dist[v], update dist[v].',
        ],
        fnName: 'dijkstra',
        jsParams: 'n, edges, src',
        jsSolution: `function dijkstra(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  const vis = new Uint8Array(n);
  dist[src] = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
    }
    if (u === -1 || dist[u] === Infinity) break;
    vis[u] = 1;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist.map((d) => (d === Infinity ? -1 : d));
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

vector<int> dijkstra(int n, const vector<vector<int>>& edges, int src) {
    vector<vector<pair<int,int>>> adj(n);
    for (auto& e : edges) adj[e[0]].push_back({e[1], e[2]});
    vector<int> dist(n, INT_MAX); dist[src] = 0;
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    for (int& d : dist) if (d == INT_MAX) d = -1;
    return dist;
}

int main() {
    for (int d : dijkstra(4, {{0,1,4},{0,2,1},{2,1,2},{1,3,1},{2,3,5}}, 0)) cout << d << " ";
    return 0;
}`,
        explanation: 'Non-negative weights guarantee that once the closest frontier node is settled, no future path can shorten its distance.',
        dryRun: 'src=0: settle 0(0) -> relax 1(4),2(1) -> settle 2(1) -> relax 1(3),3(6) -> settle 1(3) -> relax 3(4) -> [0,3,1,4].',
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
    },
    {
        id: 'bellman-ford-shortest-path',
        title: 'Bellman–Ford Shortest Paths (Negative Weights)',
        difficulty: 'Hard',
        tags: ['Graphs', 'Shortest Path', 'Dynamic Programming'],
        statement: 'Given n vertices, directed weighted edges [u, v, w] (w may be negative, no negative cycles reachable), and source src, return shortest distances from src (-1 if unreachable).',
        inputFormat: 'Integer n, weighted edges, integer src.',
        outputFormat: 'Array of shortest distances.',
        constraints: ['1 <= n <= 500'],
        samples: [
            { input: 'n = 4, edges = [[0,1,4],[0,2,5],[1,2,-3],[2,3,2]], src = 0', output: '[0,4,1,3]', explanation: '0->1(4)->2(1)->3(3) beats direct 0->2(5).', jsArgs: [4, [[0, 1, 4], [0, 2, 5], [1, 2, -3], [2, 3, 2]], 0] },
            { input: 'n = 3, edges = [[0,1,-2],[1,2,-1]], src = 0', output: '[0,-2,-3]', explanation: 'Negative edges relaxed cleanly.', jsArgs: [3, [[0, 1, -2], [1, 2, -1]], 0] },
        ],
        hints: [
            'Any shortest simple path uses at most V - 1 edges.',
            'Relax every edge (u, v, w) in full passes, repeating V - 1 times.',
            'Stop early if an entire pass makes zero updates.',
        ],
        fnName: 'bellmanFord',
        jsParams: 'n, edges, src',
        jsSolution: `function bellmanFord(n, edges, src) {
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let i = 0; i < n - 1; i++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return dist.map((d) => (d === Infinity ? -1 : d));
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

vector<int> bellmanFord(int n, const vector<vector<int>>& edges, int src) {
    const int INF = 1e9;
    vector<int> d(n, INF); d[src] = 0;
    for (int i = 0; i < n - 1; i++) {
        for (auto& e : edges)
            if (d[e[0]] < INF && d[e[0]] + e[2] < d[e[1]]) d[e[1]] = d[e[0]] + e[2];
    }
    for (int& x : d) if (x == INF) x = -1;
    return d;
}

int main() {
    for (int x : bellmanFord(4, {{0,1,4},{0,2,5},{1,2,-3},{2,3,2}}, 0)) cout << x << " ";
    return 0;
}`,
        explanation: 'Pass k computes shortest paths using at most k edges, handling negative edge weights where Dijkstra fails.',
        dryRun: 'Pass 1: [0,4,5,inf]->[0,4,1,3]. Pass 2: no changes -> stop -> [0,4,1,3].',
        timeComplexity: 'O(V * E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'kruskal-minimum-spanning-tree',
        title: 'Minimum Spanning Tree Weight (Kruskal + DSU)',
        difficulty: 'Medium',
        tags: ['Graphs', 'MST', 'Union-Find', 'Greedy'],
        statement: 'Given a connected undirected weighted graph with n nodes (0..n-1) and edges [u, v, w], return the total weight of its Minimum Spanning Tree.',
        inputFormat: 'Integer n and weighted undirected edges [u, v, w].',
        outputFormat: 'Total MST weight integer.',
        constraints: ['1 <= n <= 10^4'],
        samples: [
            { input: 'n = 4, edges = [[0,1,10],[0,2,6],[0,3,5],[1,3,15],[2,3,4]]', output: '19', explanation: 'Pick edges weight 4 (2-3), 5 (0-3), 10 (0-1) -> 19.', jsArgs: [4, [[0, 1, 10], [0, 2, 6], [0, 3, 5], [1, 3, 15], [2, 3, 4]]] },
            { input: 'n = 3, edges = [[0,1,1],[1,2,2],[0,2,3]]', output: '3', explanation: 'Pick weights 1 and 2 -> 3.', jsArgs: [3, [[0, 1, 1], [1, 2, 2], [0, 2, 3]]] },
        ],
        hints: [
            'Sort all edges by weight ascending.',
            'Use Disjoint Set Union (Union-Find with path compression) to check if u and v are already connected.',
            'Accept edge if union(u, v) succeeds; stop once n - 1 edges are selected.',
        ],
        fnName: 'mstKruskal',
        jsParams: 'n, edges',
        jsSolution: `function mstKruskal(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  let total = 0, used = 0;
  for (const [u, v, w] of sorted) {
    const pu = find(u), pv = find(v);
    if (pu !== pv) {
      parent[pu] = pv;
      total += w;
      if (++used === n - 1) break;
    }
  }
  return total;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findP(vector<int>& p, int x) { return p[x] == x ? x : p[x] = findP(p, p[x]); }

int kruskal(int n, vector<vector<int>> edges) {
    sort(edges.begin(), edges.end(), [](auto& a, auto& b){ return a[2] < b[2]; });
    vector<int> p(n); for (int i = 0; i < n; i++) p[i] = i;
    int total = 0;
    for (auto& e : edges) {
        int pu = findP(p, e[0]), pv = findP(p, e[1]);
        if (pu != pv) { p[pu] = pv; total += e[2]; }
    }
    return total;
}

int main() {
    cout << kruskal(4, {{0,1,10},{0,2,6},{0,3,5},{1,3,15},{2,3,4}}) << "\\n";
    return 0;
}`,
        explanation: 'Kruskal’s greedy cycle-avoiding edge selection guaranteed by the cut property produces the minimum weight spanning tree in O(E log E).',
        dryRun: 'Sorted weights: 4(2-3 add), 5(0-3 add), 6(0-2 cycle skip), 10(0-1 add) -> 19.',
        timeComplexity: 'O(E log E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'rotting-oranges-bfs',
        title: 'Rotting Oranges (Multi-Source BFS)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Multi-Source BFS', 'Matrix'],
        statement: 'In a grid, 0 = empty, 1 = fresh orange, 2 = rotten orange. Every minute, any fresh orange adjacent (4-way) to a rotten orange becomes rotten. Return minimum minutes until none are fresh, or -1 if impossible.',
        inputFormat: '2D integer grid.',
        outputFormat: 'Minimum minutes or -1.',
        constraints: ['1 <= m, n <= 100'],
        samples: [
            { input: 'grid = [[2,1,1],[1,1,0],[0,1,1]]', output: '4', explanation: 'Rot spreads wave by wave in 4 minutes.', jsArgs: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]] },
            { input: 'grid = [[2,1,1],[0,1,1],[1,0,1]]', output: '-1', explanation: 'Bottom-left orange is unreachable.', jsArgs: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]] },
        ],
        hints: [
            'Enqueue ALL initially rotten oranges (value 2) simultaneously at time 0 and count fresh oranges.',
            'Run level-by-level BFS; each wave increments minutes by 1.',
            'Return minutes if fresh === 0, else -1.',
        ],
        fnName: 'orangesRotting',
        jsParams: 'grid',
        jsSolution: `function orangesRotting(grid) {
  const g = grid.map((r) => [...r]);
  const R = g.length, C = g[0].length;
  const q = [];
  let fresh = 0;
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (g[r][c] === 2) q.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  }
  let mins = 0, head = 0;
  while (head < q.length && fresh > 0) {
    const end = q.length;
    mins++;
    while (head < end) {
      const [r, c] = q[head++];
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          q.push([nr, nc]);
        }
      }
    }
  }
  return fresh === 0 ? mins : -1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int orangesRotting(vector<vector<int>> g) {
    int R = g.size(), C = g[0].size(), fresh = 0, mins = 0;
    queue<pair<int,int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (g[r][c] == 2) q.push({r, c});
        else if (g[r][c] == 1) fresh++;
    }
    int dr[4] = {1,-1,0,0}, dc[4] = {0,0,1,-1};
    while (!q.empty() && fresh > 0) {
        int sz = q.size(); mins++;
        while (sz--) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] == 1) { g[nr][nc] = 2; fresh--; q.push({nr, nc}); }
            }
        }
    }
    return fresh == 0 ? mins : -1;
}

int main() {
    cout << orangesRotting({{2,1,1},{1,1,0},{0,1,1}}) << "\\n";
    return 0;
}`,
        explanation: 'Multi-source BFS propagates rot concurrently from all initial sources in exact minute-by-minute rings.',
        dryRun: 'Wave 1 rots (0,1),(1,0); Wave 2 rots (0,2),(1,1); Wave 3 rots (2,1); Wave 4 rots (2,2) -> 4.',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(m * n)',
    },
    {
        id: 'word-ladder-shortest',
        title: 'Word Ladder Shortest Transformation',
        difficulty: 'Hard',
        tags: ['Graphs', 'BFS', 'Strings'],
        statement: 'Given beginWord, endWord, and wordList, return the length (in words) of the shortest transformation sequence changing one letter at a time using words in wordList, or 0 if impossible.',
        inputFormat: 'Strings beginWord, endWord and array wordList.',
        outputFormat: 'Shortest sequence length or 0.',
        constraints: ['1 <= beginWord.length <= 10', '1 <= wordList.length <= 5000'],
        samples: [
            { input: 'begin = "hit", end = "cog", list = ["hot","dot","dog","lot","log","cog"]', output: '5', explanation: 'hit -> hot -> dot -> dog -> cog (5 words).', jsArgs: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']] },
            { input: 'begin = "hit", end = "cog", list = ["hot","dot","dog","lot","log"]', output: '0', explanation: '"cog" is not in dictionary.', jsArgs: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']] },
        ],
        hints: [
            'Put wordList into a Set for O(1) lookup and deletion.',
            'Run BFS from beginWord; for each character position try all 26 letters a–z.',
            'Delete visited words from the Set immediately when enqueuing.',
        ],
        fnName: 'ladderLength',
        jsParams: 'beginWord, endWord, wordList',
        jsSolution: `function ladderLength(beginWord, endWord, wordList) {
  const dict = new Set(wordList);
  if (!dict.has(endWord)) return 0;
  const q = [[beginWord, 1]];
  dict.delete(beginWord);
  for (let h = 0; h < q.length; h++) {
    const [word, steps] = q[h];
    if (word === endWord) return steps;
    for (let i = 0; i < word.length; i++) {
      for (let c = 97; c <= 122; c++) {
        const ch = String.fromCharCode(c);
        if (ch === word[i]) continue;
        const next = word.slice(0, i) + ch + word.slice(i + 1);
        if (dict.has(next)) {
          dict.delete(next);
          q.push([next, steps + 1]);
        }
      }
    }
  }
  return 0;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <string>
#include <unordered_set>
#include <queue>
using namespace std;

int ladderLength(string beginW, string endW, const vector<string>& list) {
    unordered_set<string> dict(list.begin(), list.end());
    if (!dict.count(endW)) return 0;
    queue<pair<string,int>> q; q.push({beginW, 1});
    while (!q.empty()) {
        auto [w, d] = q.front(); q.pop();
        if (w == endW) return d;
        for (size_t i = 0; i < w.size(); i++) {
            char orig = w[i];
            for (char c = 'a'; c <= 'z'; c++) {
                w[i] = c;
                if (dict.count(w)) { dict.erase(w); q.push({w, d + 1}); }
            }
            w[i] = orig;
        }
    }
    return 0;
}

int main() {
    cout << ladderLength("hit", "cog", {"hot","dot","dog","lot","log","cog"}) << "\\n";
    return 0;
}`,
        explanation: 'Unweighted shortest path BFS over single-letter edits finds the minimum transformation chain cleanly.',
        dryRun: 'hit(1) -> hot(2) -> dot,lot(3) -> dog,log(4) -> cog(5).',
        timeComplexity: 'O(N * L * 26)',
        spaceComplexity: 'O(N * L)',
    },
    {
        id: 'check-bipartite-graph',
        title: 'Is Graph Bipartite? (2-Coloring BFS)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Bipartite', 'BFS'],
        statement: 'Given an undirected graph as an adjacency list graph (where graph[u] lists neighbors of u), return true if the graph can be 2-colored with no adjacent nodes sharing the same color.',
        inputFormat: 'Adjacency list array graph.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= graph.length <= 500'],
        samples: [
            { input: 'graph = [[1,3],[0,2],[1,3],[0,2]]', output: 'true', explanation: 'Even 4-cycle partitions into {0,2} and {1,3}.', jsArgs: [[[1, 3], [0, 2], [1, 3], [0, 2]]] },
            { input: 'graph = [[1,2,3],[0,2],[0,1,3],[0,2]]', output: 'false', explanation: 'Contains odd triangle 0-1-2.', jsArgs: [[[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]] },
        ],
        hints: [
            'A graph is bipartite iff it contains no odd-length cycle.',
            'Color unvisited components with +1 and alternate neighbor colors to -color[u].',
            'If any neighbor already has the same color as u, return false.',
        ],
        fnName: 'isBipartite',
        jsParams: 'graph',
        jsSolution: `function isBipartite(graph) {
  const n = graph.length;
  const color = new Int8Array(n);
  for (let i = 0; i < n; i++) {
    if (color[i] !== 0) continue;
    color[i] = 1;
    const q = [i];
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      for (const v of graph[u]) {
        if (color[v] === 0) { color[v] = -color[u]; q.push(v); }
        else if (color[v] === color[u]) return false;
      }
    }
  }
  return true;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

bool isBipartite(const vector<vector<int>>& g) {
    int n = g.size(); vector<int> col(n, 0);
    for (int i = 0; i < n; i++) if (!col[i]) {
        col[i] = 1; queue<int> q; q.push(i);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : g[u]) {
                if (!col[v]) { col[v] = -col[u]; q.push(v); }
                else if (col[v] == col[u]) return false;
            }
        }
    }
    return true;
}

int main() {
    cout << (isBipartite({{1,3},{0,2},{1,3},{0,2}}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'BFS 2-coloring checks every connected component for odd-cycle conflicts in O(V + E) time.',
        dryRun: '[[1,3],[0,2],[1,3],[0,2]]: col[0]=1 -> col[1]=-1, col[3]=-1 -> col[2]=1 -> no conflict -> true.',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'number-of-provinces',
        title: 'Number of Connected Components (Provinces)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Union-Find', 'DFS'],
        statement: 'Given an n x n symmetric adjacency matrix isConnected where isConnected[i][j] === 1 indicates a direct connection, return the total number of connected components (provinces).',
        inputFormat: 'n x n binary matrix isConnected.',
        outputFormat: 'Integer count of connected components.',
        constraints: ['1 <= n <= 200'],
        samples: [
            { input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]', output: '2', explanation: '{0,1} and {2} form 2 provinces.', jsArgs: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]] },
            { input: 'isConnected = [[1,0,0],[0,1,0],[0,0,1]]', output: '3', explanation: '3 isolated cities.', jsArgs: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]] },
        ],
        hints: [
            'Initialize n components in a Union-Find structure.',
            'For every pair (i, j) with isConnected[i][j] === 1, union them and decrement components if their roots differed.',
            'Return remaining components.',
        ],
        fnName: 'findCircleNum',
        jsParams: 'isConnected',
        jsSolution: `function findCircleNum(isConnected) {
  const n = isConnected.length;
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  let comps = n;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (isConnected[i][j] === 1) {
        const a = find(i), b = find(j);
        if (a !== b) { p[a] = b; comps--; }
      }
    }
  }
  return comps;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findP(vector<int>& p, int x) { return p[x] == x ? x : p[x] = findP(p, p[x]); }

int findCircleNum(const vector<vector<int>>& m) {
    int n = m.size(), comps = n;
    vector<int> p(n); for (int i = 0; i < n; i++) p[i] = i;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (m[i][j] && findP(p, i) != findP(p, j)) { p[findP(p, i)] = findP(p, j); comps--; }
    return comps;
}

int main() {
    cout << findCircleNum({{1,1,0},{1,1,0},{0,0,1}}) << "\\n";
    return 0;
}`,
        explanation: 'Scanning the upper triangle with Union-Find merges connected components in near-O(n^2) time.',
        dryRun: 'n=3: union(0,1) drops comps 3->2 -> returns 2.',
        timeComplexity: 'O(n^2 α(n))',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'redundant-connection-dsu',
        title: 'Redundant Connection (Cycle-Creating Edge)',
        difficulty: 'Medium',
        tags: ['Graphs', 'Union-Find'],
        statement: 'A tree with n nodes (1..n) had one extra undirected edge added. Return the edge [u, v] that creates a cycle (if multiple appear in the cycle, return the one occurring last in edges).',
        inputFormat: 'Array of 1-indexed undirected edges.',
        outputFormat: 'Redundant edge [u, v].',
        constraints: ['3 <= edges.length <= 1000'],
        samples: [
            { input: 'edges = [[1,2],[1,3],[2,3]]', output: '[2,3]', explanation: '2 and 3 are already connected via 1.', jsArgs: [[[1, 2], [1, 3], [2, 3]]] },
            { input: 'edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]', output: '[1,4]', explanation: 'Edge [1,4] closes cycle 1-2-3-4.', jsArgs: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]] },
        ],
        hints: [
            'Process edges in input order using Disjoint Set Union.',
            'The very first edge whose endpoints already share the same root closes the cycle.',
            'Return that edge immediately.',
        ],
        fnName: 'findRedundantConnection',
        jsParams: 'edges',
        jsSolution: `function findRedundantConnection(edges) {
  const n = edges.length;
  const p = Array.from({ length: n + 1 }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const [u, v] of edges) {
    const a = find(u), b = find(v);
    if (a === b) return [u, v];
    p[a] = b;
  }
  return [];
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findP(vector<int>& p, int x) { return p[x] == x ? x : p[x] = findP(p, p[x]); }

vector<int> findRedundant(const vector<vector<int>>& edges) {
    vector<int> p(edges.size() + 1); for (size_t i = 0; i < p.size(); i++) p[i] = i;
    for (auto& e : edges) {
        int a = findP(p, e[0]), b = findP(p, e[1]);
        if (a == b) return e;
        p[a] = b;
    }
    return {};
}

int main() {
    auto r = findRedundant({{1,2},{1,3},{2,3}});
    cout << "[" << r[0] << "," << r[1] << "]\\n";
    return 0;
}`,
        explanation: 'Because adding one edge to a tree creates a unique cycle, the last edge of that cycle is the first one whose endpoints already belong to the same set.',
        dryRun: '[1,2] union, [1,3] union, [2,3] same root -> return [2,3].',
        timeComplexity: 'O(n α(n))',
        spaceComplexity: 'O(n)',
    },
    {
        id: 'network-delay-time',
        title: 'Network Delay Time',
        difficulty: 'Medium',
        tags: ['Graphs', 'Dijkstra', 'Shortest Path'],
        statement: 'Given directed weighted network links times = [u, v, w] among n nodes (1..n) and signal origin k, return the minimum time for all n nodes to receive the signal, or -1 if impossible.',
        inputFormat: 'Array times, integers n and k.',
        outputFormat: 'Total delay time or -1.',
        constraints: ['1 <= k <= n <= 100'],
        samples: [
            { input: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2', output: '2', explanation: 'Node 4 receives signal at t=2 via 2->3->4.', jsArgs: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2] },
            { input: 'times = [[1,2,1]], n = 2, k = 2', output: '-1', explanation: 'Node 1 never receives the signal.', jsArgs: [[[1, 2, 1]], 2, 2] },
        ],
        hints: [
            'Run Dijkstra from node k across 1..n.',
            'The answer is the MAXIMUM shortest distance among all nodes 1..n.',
            'If any node stays at Infinity, return -1.',
        ],
        fnName: 'networkDelayTime',
        jsParams: 'times, n, k',
        jsSolution: `function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  const vis = new Uint8Array(n + 1);
  dist[k] = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 1; i <= n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    vis[u] = 1;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  let best = 0;
  for (let i = 1; i <= n; i++) {
    if (dist[i] === Infinity) return -1;
    best = Math.max(best, dist[i]);
  }
  return best;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <climits>
#include <algorithm>
using namespace std;

int networkDelayTime(const vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int,int>>> adj(n + 1);
    for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
    vector<int> dist(n + 1, INT_MAX); dist[k] = 0;
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    pq.push({0, k});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    int ans = 0;
    for (int i = 1; i <= n; i++) { if (dist[i] == INT_MAX) return -1; ans = max(ans, dist[i]); }
    return ans;
}

int main() {
    cout << networkDelayTime({{2,1,1},{2,3,1},{3,4,1}}, 4, 2) << "\\n";
    return 0;
}`,
        explanation: 'Broadcast completion time equals the bottleneck (maximum) shortest path from source k.',
        dryRun: 'dist[2]=0, dist[1]=1, dist[3]=1, dist[4]=2 -> max = 2.',
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
    },
    {
        id: 'shortest-path-binary-matrix',
        title: 'Shortest Clear Path in Binary Matrix',
        difficulty: 'Medium',
        tags: ['Graphs', 'BFS', '8-Directional'],
        statement: 'Given an n x n binary grid, return the length (in cells) of the shortest 8-directionally connected path of 0s from (0,0) to (n-1,n-1), or -1 if no clear path exists.',
        inputFormat: 'Square n x n binary matrix grid.',
        outputFormat: 'Shortest cell count or -1.',
        constraints: ['1 <= n <= 100'],
        samples: [
            { input: 'grid = [[0,1],[1,0]]', output: '2', explanation: 'Diagonal step (0,0) -> (1,1) has length 2.', jsArgs: [[[0, 1], [1, 0]]] },
            { input: 'grid = [[0,0,0],[1,1,0],[1,1,0]]', output: '4', explanation: '(0,0)->(0,1)->(1,2)->(2,2) has 4 cells.', jsArgs: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]] },
        ],
        hints: [
            'Check if start (0,0) or goal (n-1,n-1) is blocked (value 1) immediately.',
            'Run unweighted BFS moving in all 8 directions (dr, dc in {-1, 0, 1}).',
            'First time reaching (n-1, n-1) is guaranteed optimal.',
        ],
        fnName: 'shortestPathBinaryMatrix',
        jsParams: 'grid',
        jsSolution: `function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] !== 0 || grid[n - 1][n - 1] !== 0) return -1;
  const g = grid.map((r) => [...r]);
  const q = [[0, 0, 1]];
  g[0][0] = 1;
  for (let h = 0; h < q.length; h++) {
    const [r, c, d] = q[h];
    if (r === n - 1 && c === n - 1) return d;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < n && nc < n && g[nr][nc] === 0) {
          g[nr][nc] = 1;
          q.push([nr, nc, d + 1]);
        }
      }
    }
  }
  return -1;
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <queue>
#include <tuple>
using namespace std;

int shortestPath(vector<vector<int>> g) {
    int n = g.size(); if (g[0][0] || g[n-1][n-1]) return -1;
    queue<tuple<int,int,int>> q; q.push({0,0,1}); g[0][0] = 1;
    while (!q.empty()) {
        auto [r, c, d] = q.front(); q.pop();
        if (r == n - 1 && c == n - 1) return d;
        for (int dr = -1; dr <= 1; dr++) for (int dc = -1; dc <= 1; dc++) {
            int nr = r + dr, nc = c + dc;
            if (nr >= 0 && nc >= 0 && nr < n && nc < n && g[nr][nc] == 0) { g[nr][nc] = 1; q.push({nr, nc, d + 1}); }
        }
    }
    return -1;
}

int main() {
    cout << shortestPath({{0,0,0},{1,1,0},{1,1,0}}) << "\\n";
    return 0;
}`,
        explanation: '8-directional BFS explores equal-distance rings from (0,0), guaranteeing minimum step count on unweighted grids.',
        dryRun: '[[0,1],[1,0]]: (0,0,d=1) -> diag (1,1,d=2) -> returns 2.',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(n^2)',
    },
    {
        id: 'cheapest-flights-k-stops',
        title: 'Cheapest Flights Within K Stops',
        difficulty: 'Medium',
        tags: ['Graphs', 'Bellman-Ford', 'Shortest Path'],
        statement: 'Given n cities, directed flights [from, to, price], origin src, destination dst, and max stops k, return the cheapest price from src to dst with at most k intermediate stops, or -1 if no route exists.',
        inputFormat: 'n, flights, src, dst, k.',
        outputFormat: 'Minimum flight cost or -1.',
        constraints: ['1 <= n <= 100', '0 <= k < n'],
        samples: [
            { input: 'n=4, flights=[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src=0, dst=3, k=1', output: '700', explanation: 'At most 1 stop: 0->1->3 costs 700 (0->1->2->3 takes 2 stops).', jsArgs: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1] },
            { input: 'n=3, flights=[[0,1,100],[1,2,100],[0,2,500]], src=0, dst=2, k=1', output: '200', explanation: '0->1->2 costs 200 with 1 stop.', jsArgs: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1] },
        ],
        hints: [
            'At most k intermediate stops equals at most k + 1 flight edges.',
            'Run exactly k + 1 iterations of Bellman–Ford.',
            'Snapshot the previous dist[] array before each iteration so a single pass never chains multiple edges.',
        ],
        fnName: 'findCheapestPrice',
        jsParams: 'n, flights, src, dst, k',
        jsSolution: `function findCheapestPrice(n, flights, src, dst, k) {
  let dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  for (let step = 0; step <= k; step++) {
    const next = [...dist];
    for (const [u, v, w] of flights) {
      if (dist[u] !== Infinity && dist[u] + w < next[v]) next[v] = dist[u] + w;
    }
    dist = next;
  }
  return dist[dst] === Infinity ? -1 : dist[dst];
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int findCheapestPrice(int n, const vector<vector<int>>& flights, int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> d(n, INF); d[src] = 0;
    for (int i = 0; i <= k; i++) {
        auto nxt = d;
        for (auto& f : flights) if (d[f[0]] < INF) nxt[f[1]] = min(nxt[f[1]], d[f[0]] + f[2]);
        d.swap(nxt);
    }
    return d[dst] == INF ? -1 : d[dst];
}

int main() {
    cout << findCheapestPrice(3, {{0,1,100},{1,2,100},{0,2,500}}, 0, 2, 1) << "\\n";
    return 0;
}`,
        explanation: 'Double-buffering Bellman–Ford strictly bounds edge count to <= k + 1 hops in O(k * E) time.',
        dryRun: 'k=1 (2 hops): hop1 dist[1]=100, dist[2]=500; hop2 dist[2]=min(500,200)=200.',
        timeComplexity: 'O(k * E)',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'detect-cycle-undirected-graph',
        title: 'Detect Cycle in Undirected Graph',
        difficulty: 'Medium',
        tags: ['Graphs', 'Union-Find', 'Cycle Detection'],
        statement: 'Given n vertices (0..n-1) and undirected edges [u, v], return true if the graph contains at least one cycle, otherwise false.',
        inputFormat: 'Integer n and undirected edge array edges.',
        outputFormat: 'Boolean true or false.',
        constraints: ['1 <= n <= 10^4'],
        samples: [
            { input: 'n = 4, edges = [[0,1],[1,2],[2,3],[3,1]]', output: 'true', explanation: '1-2-3-1 forms a cycle.', jsArgs: [4, [[0, 1], [1, 2], [2, 3], [3, 1]]] },
            { input: 'n = 4, edges = [[0,1],[1,2],[2,3]]', output: 'false', explanation: 'A tree has no cycles.', jsArgs: [4, [[0, 1], [1, 2], [2, 3]]] },
        ],
        hints: [
            'Use Union-Find (Disjoint Set Union) on the undirected edges.',
            'If two endpoints u and v already share the same root before unioning, adding edge (u, v) forms a cycle.',
            'Return false if all edges union distinct components.',
        ],
        fnName: 'hasUndirectedCycle',
        jsParams: 'n, edges',
        jsSolution: `function hasUndirectedCycle(n, edges) {
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  for (const [u, v] of edges) {
    const a = find(u), b = find(v);
    if (a === b) return true;
    p[a] = b;
  }
  return false;
}`,
        cppSolution: `#include <iostream>
#include <vector>
using namespace std;

int findP(vector<int>& p, int x) { return p[x] == x ? x : p[x] = findP(p, p[x]); }

bool hasCycle(int n, const vector<pair<int,int>>& edges) {
    vector<int> p(n); for (int i = 0; i < n; i++) p[i] = i;
    for (auto [u, v] : edges) {
        int a = findP(p, u), b = findP(p, v);
        if (a == b) return true;
        p[a] = b;
    }
    return false;
}

int main() {
    cout << (hasCycle(4, {{0,1},{1,2},{2,3},{3,1}}) ? "true" : "false") << "\\n";
    return 0;
}`,
        explanation: 'Disjoint-set cycle detection checks each edge in nearly constant amortized O(α(V)) time.',
        dryRun: '(0,1),(1,2),(2,3) connect {0,1,2,3}; edge (3,1) finds same root -> true.',
        timeComplexity: 'O(E α(V))',
        spaceComplexity: 'O(V)',
    },
    {
        id: 'floyd-warshall-all-pairs',
        title: 'All-Pairs Shortest Path Matrix (Floyd–Warshall)',
        difficulty: 'Hard',
        tags: ['Graphs', 'Floyd-Warshall', 'Dynamic Programming'],
        statement: 'Given an n x n weighted directed adjacency matrix dist where -1 represents no direct edge (and dist[i][i] = 0), compute the shortest path distance between every pair (i, j) (-1 if unreachable).',
        inputFormat: 'n x n matrix dist (-1 means no edge).',
        outputFormat: 'n x n shortest-distance matrix.',
        constraints: ['1 <= n <= 100'],
        samples: [
            { input: 'dist = [[0,3,-1,7],[8,0,2,-1],[5,-1,0,1],[2,-1,-1,0]]', output: '[[0,3,5,6],[5,0,2,3],[3,6,0,1],[2,5,7,0]]', explanation: 'Intermediate pivots relax all pairs.', jsArgs: [[[0, 3, -1, 7], [8, 0, 2, -1], [5, -1, 0, 1], [2, -1, -1, 0]]] },
            { input: 'dist = [[0,1,-1],[-1,0,2],[-1,-1,0]]', output: '[[0,1,3],[-1,0,2],[-1,-1,0]]', explanation: '0->1->2 updates dist[0][2] to 3.', jsArgs: [[[0, 1, -1], [-1, 0, 2], [-1, -1, 0]]] },
        ],
        hints: [
            'Convert -1 entries to Infinity (keep diagonal 0).',
            'Loop intermediate pivot k = 0..n-1 on the OUTERMOST loop!',
            'Relax d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]).',
        ],
        fnName: 'floydWarshall',
        jsParams: 'matrix',
        jsSolution: `function floydWarshall(matrix) {
  const n = matrix.length;
  const d = matrix.map((row) => row.map((v) => (v === -1 ? Infinity : v)));
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (d[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (d[k][j] !== Infinity && d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j];
        }
      }
    }
  }
  return d.map((row) => row.map((v) => (v === Infinity ? -1 : v)));
}`,
        cppSolution: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void floydWarshall(vector<vector<int>>& d) {
    int n = d.size(), INF = 1e9;
    for (auto& r : d) for (int& x : r) if (x == -1) x = INF;
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
    for (auto& r : d) for (int& x : r) if (x == INF) x = -1;
}

int main() {
    vector<vector<int>> d = {{0,1,-1},{-1,0,2},{-1,-1,0}};
    floydWarshall(d); cout << d[0][2] << "\\n";
    return 0;
}`,
        explanation: 'Dynamic programming over allowed intermediate vertices {0..k} computes all-pairs shortest distances in O(V^3) time.',
        dryRun: 'k=1 relaxes (0,2) via 0->1->2 = 1 + 2 = 3.',
        timeComplexity: 'O(V^3)',
        spaceComplexity: 'O(V^2)',
    },
];
export const GRAPHS_PROBLEMS = buildTopicProblems('graphs', 'Graphs', 145, SEEDS);
