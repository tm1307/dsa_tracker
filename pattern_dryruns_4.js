// ═══════════════════════════════════════════════════════════════
// PATTERN DRY RUNS — PART 4 (Graphs, Dynamic Programming, Tries, Strings Hard)
// ═══════════════════════════════════════════════════════════════
window.PATTERN_DRYRUNS = window.PATTERN_DRYRUNS || {};

// Shared 5-node graph helper
function _g5(states = {}, badges = {}, activeEdge = null, directed = false) {
  const coords = {
    0: { x: 60, y: 85 },
    1: { x: 160, y: 35 }, 2: { x: 160, y: 135 },
    3: { x: 270, y: 35 }, 4: { x: 270, y: 135 }
  };
  const edgePairs = [[0, 1], [0, 2], [1, 3], [2, 4], [1, 2]];
  return {
    nodes: [0, 1, 2, 3, 4].map(id => ({
      id: String(id), label: String(id), x: coords[id].x, y: coords[id].y,
      state: states[id] || "unvisited", badge: badges[id] || ""
    })),
    edges: edgePairs.map(([u, v]) => ({
      u: String(u), v: String(v), directed,
      state: activeEdge && ((activeEdge[0] === u && activeEdge[1] === v) || (!directed && activeEdge[0] === v && activeEdge[1] === u)) ? "active" : "normal"
    }))
  };
}

// 63. Graphs::BFS: Breadth-First Search
window.PATTERN_DRYRUNS["Graphs::BFS: Breadth-First Search"] = function () {
  const cpp = `vector<int> bfs(int n, vector<vector<int>>& adj, int start) {
    vector<bool> vis(n, false);
    queue<int> q;
    q.push(start); vis[start] = true;
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = true;
                q.push(v);
            }
        }
    }
    return order;
}`;
  const adj = [[1, 2], [0, 2, 3], [0, 1, 4], [1], [2]];
  const vis = Array(5).fill(false), q = [0], order = [], steps = [];
  vis[0] = true;
  const snap = (curr, activeEdge) => {
    const st = {};
    for (let i = 0; i < 5; i++) st[i] = i === curr ? "visiting" : order.includes(i) ? "visited" : vis[i] ? "queued" : "unvisited";
    return {
      ..._g5(st, {}, activeEdge),
      aux: [{ type: "queue", title: "queue q", items: [...q] }, { type: "list", title: "BFS order", items: [...order] }]
    };
  };
  steps.push({ line: 4, vars: { start: 0, q: "[0]", vis: "[T,F,F,F,F]" }, desc: "Mark start node 0 visited on enqueue (prevents duplicate pushes).", state: snap(null, null) });
  while (q.length) {
    const u = q.shift();
    order.push(u);
    const newly = [];
    for (const v of adj[u]) {
      if (!vis[v]) { vis[v] = true; q.push(v); newly.push(v); }
    }
    steps.push({
      line: [7, 8, 11, 12], vars: { u, enqueued: `[${newly}]`, q: `[${q}]`, order: `[${order}]` },
      desc: `Pop u=${u} → append to order. Enqueue unvisited neighbors [${newly.join(',') || 'none'}].`,
      state: snap(u, newly.length ? [u, newly[0]] : null)
    });
  }
  steps.push({ line: 16, vars: { order: `[${order}]` }, ret: `return [${order.join(', ')}]`, desc: `Queue empty. BFS traversal order: [${order.join(', ')}].`, state: snap(null, null) });
  return {
    title: "BFS: Breadth-First Search", topic: "Graphs",
    complexity: { time: "O(V + E)", space: "O(V)" },
    inputLabel: "5 nodes, start = 0, edges: (0,1),(0,2),(1,2),(1,3),(2,4)",
    expectedOutput: "[0, 1, 2, 3, 4]",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — Level-Wise Graph BFS",
      subtitle: "Mark vis[v]=true BEFORE pushing to queue to avoid duplicates",
      nodes: [
        { id: "s", title: "Seed Start", subtitle: "q.push(0); vis[0]=true", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pop", title: "Pop Front u", subtitle: "order.push_back(u)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "nbr", title: "!vis[v] ?", subtitle: "For each neighbor v", kind: "decision", col: 2, row: 0, step: 1 },
        { id: "enq", title: "Mark & Enqueue", subtitle: "vis[v]=true; q.push(v)", kind: "true", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return order", subtitle: "[0, 1, 2, 3, 4]", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "s", to: "pop", label: "!q.empty()" },
        { from: "pop", to: "nbr", label: "" },
        { from: "nbr", to: "enq", label: "unvisited", kind: "true" },
        { from: "enq", to: "pop", label: "next in q", kind: "loop" },
        { from: "pop", to: "ret", label: "q empty", kind: "return" }
      ]
    }
  };
};

// 64. Graphs::DFS: Depth-First Search
window.PATTERN_DRYRUNS["Graphs::DFS: Depth-First Search"] = function () {
  const cpp = `void dfs(int u, vector<vector<int>>& adj, vector<bool>& vis, vector<int>& out) {
    vis[u] = true;
    out.push_back(u);
    for (int v : adj[u]) {
        if (!vis[v]) dfs(v, adj, vis, out);
    }
}`;
  const adj = [[1, 2], [0, 3], [0, 4], [1], [2]];
  const vis = Array(5).fill(false), out = [], stack = [], steps = [];
  const snap = (curr, activeEdge) => {
    const st = {};
    for (let i = 0; i < 5; i++) st[i] = i === curr ? "visiting" : vis[i] ? "visited" : "unvisited";
    return {
      ..._g5(st, {}, activeEdge),
      aux: [{ type: "callstack", title: "DFS Call Stack", frames: stack.map(f => ({ ...f })) }, { type: "list", title: "DFS order", items: [...out] }]
    };
  };
  function dfs(u, from) {
    vis[u] = true; out.push(u); stack.push({ fn: `dfs(${u})` });
    steps.push({ line: [2, 3], vars: { u, out: `[${out}]` }, desc: `Visit u=${u}, mark vis[${u}]=true, explore unvisited neighbors [${adj[u]}].`, state: snap(u, from !== null ? [from, u] : null) });
    for (const v of adj[u]) {
      if (!vis[v]) dfs(v, u);
    }
    stack[stack.length - 1].ret = "done";
    steps.push({ line: 6, vars: { u, backtrackFrom: u }, ret: `return from dfs(${u})`, desc: `All neighbors of ${u} visited. Backtrack from dfs(${u}).`, state: snap(u, null) });
    stack.pop();
  }
  dfs(0, null);
  return {
    title: "DFS: Depth-First Search", topic: "Graphs",
    complexity: { time: "O(V + E)", space: "O(V)" },
    inputLabel: "5 nodes, start = 0",
    expectedOutput: "[0, 1, 3, 2, 4]",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — Recursive Graph DFS",
      subtitle: "Plunge deep along first unvisited edge, backtrack on dead end",
      nodes: [
        { id: "d0", title: "dfs(0)", subtitle: "out=[0]", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "d1", title: "dfs(1)", subtitle: "out=[0,1]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "d3", title: "dfs(3)", subtitle: "dead end -> return", kind: "base", col: 2, row: 0, step: 2 },
        { id: "d2", title: "dfs(2)", subtitle: "out=[...,2]", kind: "state", col: 1, row: 1, step: 5 },
        { id: "d4", title: "dfs(4)", subtitle: "dead end -> return", kind: "return", col: 2, row: 1, step: 6 }
      ],
      edges: [
        { from: "d0", to: "d1", label: "edge 0-1" },
        { from: "d1", to: "d3", label: "edge 1-3" },
        { from: "d3", to: "d1", label: "ret", kind: "return" },
        { from: "d0", to: "d2", label: "edge 0-2" },
        { from: "d2", to: "d4", label: "edge 2-4", kind: "return" }
      ]
    }
  };
};

// 65. Graphs::Cycle Detection
window.PATTERN_DRYRUNS["Graphs::Cycle Detection"] = function () {
  // Directed 4-node graph: 0->1, 1->2, 2->0 (cycle!), 0->3
  const cpp = `bool hasCycle(int u, vector<vector<int>>& adj, vector<int>& color) {
    color[u] = 1; // GRAY: in current recursion stack
    for (int v : adj[u]) {
        if (color[v] == 1) return true; // back-edge = cycle!
        if (color[v] == 0 && hasCycle(v, adj, color)) return true;
    }
    color[u] = 2; // BLACK: completely explored
    return false;
}`;
  const coords = { 0: { x: 80, y: 80 }, 1: { x: 190, y: 36 }, 2: { x: 190, y: 128 }, 3: { x: 300, y: 80 } };
  const edges = [[0, 1], [1, 2], [2, 0], [1, 3]];
  const mk = (colors, actEdge = null) => ({
    nodes: [0, 1, 2, 3].map(id => ({
      id: String(id), label: String(id), x: coords[id].x, y: coords[id].y,
      state: colors[id] === 1 ? "queued" : colors[id] === 2 ? "visited" : colors[id] === 3 ? "cycle" : "unvisited",
      badge: colors[id] === 1 ? "GRAY(1)" : colors[id] === 2 ? "BLK(2)" : colors[id] === 3 ? "CYCLE!" : "WHT(0)"
    })),
    edges: edges.map(([u, v]) => ({
      u: String(u), v: String(v), directed: true,
      state: actEdge && actEdge[0] === u && actEdge[1] === v ? (colors[v] === 3 || colors[v] === 1 ? "cycle" : "active") : "normal"
    })),
    aux: [{ type: "list", title: "color[] (0=W, 1=G, 2=B)", items: [0, 1, 2, 3].map(i => `${i}:${colors[i] === 3 ? 1 : colors[i]}`) }]
  });
  const steps = [
    { line: 2, vars: { u: 0, "color[0]": 1 }, desc: "Start at 0: mark color[0] = 1 (GRAY, active on stack). Explore edge 0 → 1.", state: mk([1, 0, 0, 0], [0, 1]) },
    { line: 2, vars: { u: 1, "color[1]": 1 }, desc: "Enter 1: mark color[1] = 1 (GRAY). Explore edge 1 → 2.", state: mk([1, 1, 0, 0], [1, 2]) },
    { line: 2, vars: { u: 2, "color[2]": 1 }, desc: "Enter 2: mark color[2] = 1 (GRAY). Inspect neighbor 0 via edge 2 → 0.", state: mk([1, 1, 1, 0], [2, 0]) },
    { line: 4, vars: { u: 2, v: 0, "color[0]": 1 }, cond: { expr: "color[0] == 1 (GRAY)", result: true }, ret: "return true (CYCLE!)", desc: "Edge 2 → 0 hits a GRAY node (color[0]==1)! Back-edge detected → return true!", state: mk([3, 1, 3, 0], [2, 0]) }
  ];
  return {
    title: "Cycle Detection", topic: "Graphs",
    complexity: { time: "O(V + E)", space: "O(V)" },
    inputLabel: "Directed edges: 0->1, 1->2, 2->0, 1->3",
    expectedOutput: "true (cycle 0 -> 1 -> 2 -> 0)",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — 3-Color Directed Cycle Detection",
      subtitle: "White(0)=unvisited, Gray(1)=on recursion stack, Black(2)=finished",
      nodes: [
        { id: "g", title: "Mark GRAY (1)", subtitle: "color[u] = 1", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "chk", title: "Inspect Edge u->v", subtitle: "Check color[v]", kind: "decision", col: 1, row: 0.5, step: 2 },
        { id: "cyc", title: "Back-Edge (GRAY)", subtitle: "color[v]==1 -> ret true", kind: "return", col: 2, row: 0, step: 3 },
        { id: "rec", title: "Recurse WHITE (0)", subtitle: "hasCycle(v)", kind: "state", col: 2, row: 1, step: 1 },
        { id: "blk", title: "Mark BLACK (2)", subtitle: "color[u]=2; ret false", kind: "base", col: 3, row: 1, step: 3 }
      ],
      edges: [
        { from: "g", to: "chk", label: "for v in adj[u]" },
        { from: "chk", to: "cyc", label: "color[v]==1", kind: "true" },
        { from: "chk", to: "rec", label: "color[v]==0", kind: "normal" },
        { from: "rec", to: "blk", label: "no cycle", kind: "return" }
      ]
    }
  };
};

// 66. Graphs::Topological Sort
window.PATTERN_DRYRUNS["Graphs::Topological Sort"] = function () {
  // DAG: 0->2, 1->2, 2->3, 3->4
  const cpp = `vector<int> topoSort(int n, vector<vector<int>>& adj) {
    vector<int> indeg(n, 0), order;
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.push(i);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    return order;
}`;
  const coords = { 0: { x: 60, y: 40 }, 1: { x: 60, y: 130 }, 2: { x: 165, y: 85 }, 3: { x: 265, y: 85 }, 4: { x: 355, y: 85 } };
  const edges = [[0, 2], [1, 2], [2, 3], [3, 4]];
  const adj = [[2], [2], [3], [4], []];
  const indeg = [0, 0, 2, 1, 1], q = [0, 1], order = [], steps = [];
  const snap = (curr, actEdge) => ({
    nodes: [0, 1, 2, 3, 4].map(id => ({
      id: String(id), label: String(id), x: coords[id].x, y: coords[id].y,
      state: id === curr ? "visiting" : order.includes(id) ? "visited" : q.includes(id) ? "queued" : "unvisited",
      badge: `in=${indeg[id]}`
    })),
    edges: edges.map(([u, v]) => ({ u: String(u), v: String(v), directed: true, state: actEdge && actEdge[0] === u && actEdge[1] === v ? "active" : "normal" })),
    aux: [
      { type: "queue", title: "0-indegree queue", items: [...q] },
      { type: "list", title: "indeg[]", items: indeg.map((d, i) => `${i}:${d}`) },
      { type: "list", title: "topo order", items: [...order] }
    ]
  });
  steps.push({ line: [5, 6], vars: { indeg: `[${indeg}]`, q: "[0,1]" }, desc: "Compute indegrees [0,0,2,1,1]. Push all 0-indegree nodes [0, 1] into queue.", state: snap(null, null) });
  while (q.length) {
    const u = q.shift();
    order.push(u);
    let pushed = [];
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) { q.push(v); pushed.push(v); }
    }
    steps.push({
      line: [8, 9, 11], vars: { u, indeg: `[${indeg}]`, pushed: `[${pushed}]`, order: `[${order}]` },
      desc: `Pop u=${u} → order=[${order}]. Decrement neighbors' indegrees${pushed.length ? `; ${pushed} hit 0 → enqueue!` : '.'}`,
      state: snap(u, adj[u].length ? [u, adj[u][0]] : null)
    });
  }
  steps.push({ line: 13, vars: { order: `[${order}]` }, ret: `return [${order.join(', ')}]`, desc: `All 5 vertices ordered! Return [${order.join(', ')}].`, state: snap(null, null) });
  return {
    title: "Topological Sort", topic: "Graphs",
    complexity: { time: "O(V + E)", space: "O(V)" },
    inputLabel: "DAG edges: 0->2, 1->2, 2->3, 3->4",
    expectedOutput: "[0, 1, 2, 3, 4]",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — Kahn's Indegree BFS",
      subtitle: "If order.size() < V at the end, the graph had a cycle",
      nodes: [
        { id: "ind", title: "Count Indegrees", subtitle: "Push all indeg==0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pop", title: "Pop u & Emit", subtitle: "order.push_back(u)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "dec", title: "--indeg[v] == 0?", subtitle: "Peel outgoing edges", kind: "decision", col: 2, row: 0, step: 2 },
        { id: "psh", title: "Enqueue v", subtitle: "q.push(v)", kind: "true", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return order", subtitle: "[0, 1, 2, 3, 4]", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "ind", to: "pop", label: "!q.empty()" },
        { from: "pop", to: "dec", label: "" },
        { from: "dec", to: "psh", label: "zero", kind: "true" },
        { from: "psh", to: "pop", label: "loop", kind: "loop" },
        { from: "dec", to: "pop", label: ">0", kind: "loop" },
        { from: "pop", to: "ret", label: "q empty", kind: "return" }
      ]
    }
  };
};

// 67. Graphs::Dijkstra: Shortest Path
window.PATTERN_DRYRUNS["Graphs::Dijkstra: Shortest Path"] = function () {
  const cpp = `vector<int> dijkstra(int n, vector<vector<pair<int,int>>>& adj, int src) {
    vector<int> dist(n, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`;
  const coords = { 0: { x: 60, y: 85 }, 1: { x: 170, y: 35 }, 2: { x: 170, y: 135 }, 3: { x: 295, y: 85 } };
  const edges = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]];
  const adj = [[[1, 4], [2, 1]], [[3, 1]], [[1, 2], [3, 5]], []];
  const dist = [0, Infinity, Infinity, Infinity];
  const pq = [[0, 0]], finalized = new Set(), steps = [];
  const snap = (curr, relEdge) => ({
    nodes: [0, 1, 2, 3].map(id => ({
      id: String(id), label: String(id), x: coords[id].x, y: coords[id].y,
      state: id === curr ? "visiting" : finalized.has(id) ? "visited" : dist[id] < Infinity ? "queued" : "unvisited",
      badge: `d=${dist[id] === Infinity ? '∞' : dist[id]}`
    })),
    edges: edges.map(([u, v, w]) => ({
      u: String(u), v: String(v), w, directed: true,
      state: relEdge && relEdge[0] === u && relEdge[1] === v ? "relaxed" : "normal"
    })),
    aux: [
      { type: "list", title: "minHeap pq {d, u}", items: pq.map(p => `{${p[0]},${p[1]}}`), hiIdx: 0 },
      { type: "list", title: "dist[]", items: dist.map((d, i) => `${i}:${d === Infinity ? '∞' : d}`) }
    ]
  });
  steps.push({ line: 4, vars: { src: 0, "dist[]": "[0,∞,∞,∞]", pq: "{0,0}" }, desc: "Initialize dist[0]=0 and push {0, 0} into min-heap.", state: snap(null, null) });
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const [d, u] = pq.shift();
    if (d > dist[u]) {
      steps.push({ line: 7, vars: { d, u, "dist[u]": dist[u] }, desc: `Pop stale entry {${d}, ${u}} since ${d} > dist[${u}]=${dist[u]} → skip.`, state: snap(u, null) });
      continue;
    }
    finalized.add(u);
    let relaxed = [];
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
        relaxed.push([u, v, dist[v]]);
      }
    }
    pq.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    steps.push({
      line: relaxed.length ? [6, 9, 10, 11] : 6,
      vars: { d, u, relaxed: relaxed.map(r => `${r[1]}->${r[2]}`).join(',') || 'none', dist: `[${dist}]` },
      desc: `Finalize u=${u} (d=${d}). ${relaxed.length ? `Relaxed: ${relaxed.map(r => `node ${r[1]} to ${r[2]}`).join(', ')}.` : 'No shorter paths found.'}`,
      state: snap(u, relaxed[0] || null)
    });
  }
  steps.push({ line: 15, vars: { dist: `[${dist}]` }, ret: `return [${dist.join(', ')}]`, desc: `Shortest distances from 0: [0, 3, 1, 4] (path 0→2→1→3 = 1+2+1 = 4!).`, state: snap(null, null) });
  return {
    title: "Dijkstra: Shortest Path", topic: "Graphs",
    complexity: { time: "O((V+E) log V)", space: "O(V + E)" },
    inputLabel: "4 nodes, src=0, edges: 0-1(4), 0-2(1), 2-1(2), 1-3(1), 2-3(5)",
    expectedOutput: "dist = [0, 3, 1, 4]",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — Greedy Min-Heap Relaxation",
      subtitle: "Pop minimum dist node; skip stale heap entries where d > dist[u]",
      nodes: [
        { id: "init", title: "Init dist & PQ", subtitle: "dist[src]=0; pq.push({0,src})", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pop", title: "Pop Min {d, u}", subtitle: "d > dist[u] -> continue", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "rel", title: "Relax Edges u->v", subtitle: "if dist[u]+w < dist[v]: push", kind: "true", col: 2, row: 0, step: 1 },
        { id: "ret", title: "Return dist[]", subtitle: "[0, 3, 1, 4]", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "pop", label: "!pq.empty()" },
        { from: "pop", to: "rel", label: "d == dist[u]", kind: "true" },
        { from: "rel", to: "pop", label: "next in pq", kind: "loop" },
        { from: "pop", to: "ret", label: "pq empty", kind: "return" }
      ]
    }
  };
};

// 68. Graphs::Union-Find / DSU
window.PATTERN_DRYRUNS["Graphs::Union-Find / DSU"] = function () {
  const cpp = `int find(int x, vector<int>& par) {
    if (par[x] != x) par[x] = find(par[x], par); // path compression
    return par[x];
}
bool unite(int a, int b, vector<int>& par, vector<int>& rnk) {
    a = find(a, par); b = find(b, par);
    if (a == b) return false; // already connected (cycle!)
    if (rnk[a] < rnk[b]) swap(a, b);
    par[b] = a;
    if (rnk[a] == rnk[b]) rnk[a]++;
    return true;
}`;
  const coords = { 0: { x: 70, y: 45 }, 1: { x: 170, y: 45 }, 2: { x: 270, y: 45 }, 3: { x: 120, y: 125 }, 4: { x: 220, y: 125 } };
  const par = [0, 1, 2, 3, 4], rnk = [0, 0, 0, 0, 0], unionEdges = [], steps = [];
  const find = x => par[x] === x ? x : (par[x] = find(par[x]));
  const snap = (actPair, isCyc = false) => ({
    nodes: [0, 1, 2, 3, 4].map(i => ({
      id: String(i), label: String(i), x: coords[i].x, y: coords[i].y,
      state: isCyc && actPair?.includes(i) ? "cycle" : actPair?.includes(i) ? "visiting" : par[i] === i ? "visited" : "queued",
      badge: `p=${par[i]},r=${rnk[i]}`
    })),
    edges: unionEdges.map(([u, v, cyc]) => ({ u: String(u), v: String(v), directed: false, state: cyc ? "cycle" : "relaxed" })),
    aux: [{ type: "list", title: "par[]", items: par.map((p, i) => `${i}->${p}`) }, { type: "list", title: "rnk[]", items: rnk.map((r, i) => `${i}:${r}`) }]
  });
  steps.push({ line: 1, vars: { par: "[0,1,2,3,4]", rnk: "[0,0,0,0,0]" }, desc: "Initially 5 disjoint sets: every node is its own parent.", state: snap(null) });
  const ops = [[0, 1], [2, 3], [1, 2], [0, 3]];
  for (const [u, v] of ops) {
    const ru = find(u), rv = find(v);
    if (ru === rv) {
      unionEdges.push([u, v, true]);
      steps.push({
        line: 7, vars: { u, v, rootU: ru, rootV: rv }, cond: { expr: `find(${u}) == find(${v}) (${ru}==${rv})`, result: true },
        ret: `unite(${u},${v}) -> false`,
        desc: `unite(${u}, ${v}): same root ${ru}! Adding (${u},${v}) creates a cycle → return false.`,
        state: snap([u, v], true)
      });
    } else {
      let a = ru, b = rv;
      if (rnk[a] < rnk[b]) [a, b] = [b, a];
      par[b] = a;
      if (rnk[a] === rnk[b]) rnk[a]++;
      unionEdges.push([u, v, false]);
      steps.push({
        line: [8, 9, 10, 11], vars: { u, v, rootA: a, rootB: b, par: `[${par}]`, rnk: `[${rnk}]` },
        ret: `unite(${u},${v}) -> true`,
        desc: `unite(${u}, ${v}): roots ${ru} & ${rv} merged under ${a} (par[${b}]=${a}). Return true.`,
        state: snap([u, v], false)
      });
    }
  }
  return {
    title: "Union-Find / DSU", topic: "Graphs",
    complexity: { time: "O(alpha(n)) ~ O(1)", space: "O(n)" },
    inputLabel: "n = 5, ops: unite(0,1), unite(2,3), unite(1,2), unite(0,3)",
    expectedOutput: "true, true, true, false (cycle!)",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — Union by Rank + Path Compression",
      subtitle: "Near O(1) amortized connectivity & cycle check",
      nodes: [
        { id: "f", title: "find(a) & find(b)", subtitle: "Path-compress to root", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "eq", title: "rootA == rootB ?", subtitle: "Already same set?", kind: "decision", col: 1, row: 0.5, step: 4 },
        { id: "cyc", title: "Return false", subtitle: "Cycle detected!", kind: "warn", col: 2, row: 0, step: 4 },
        { id: "mrg", title: "Attach Smaller Rank", subtitle: "par[b]=a; update rnk[a]", kind: "true", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return true", subtitle: "Components merged", kind: "return", col: 3, row: 1, step: 3 }
      ],
      edges: [
        { from: "f", to: "eq", label: "" },
        { from: "eq", to: "cyc", label: "true", kind: "false" },
        { from: "eq", to: "mrg", label: "false", kind: "true" },
        { from: "mrg", to: "ret", label: "", kind: "return" }
      ]
    }
  };
};

// 69. Graphs::Grid BFS/DFS
window.PATTERN_DRYRUNS["Graphs::Grid BFS/DFS"] = function () {
  const cpp = `int numIslands(vector<vector<char>>& grid) {
    int m = grid.size(), n = grid[0].size(), islands = 0;
    int dr[] = {0, 0, 1, -1}, dc[] = {1, -1, 0, 0};
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == '1') {
                islands++;
                queue<pair<int,int>> q; q.push({r, c}); grid[r][c] = '0';
                while (!q.empty()) {
                    auto [cr, cc] = q.front(); q.pop();
                    for (int d = 0; d < 4; d++) {
                        int nr = cr + dr[d], nc = cc + dc[d];
                        if (nr>=0 && nr<m && nc>=0 && nc<n && grid[nr][nc]=='1') {
                            grid[nr][nc] = '0'; q.push({nr, nc});
                        }
                    }
                }
            }
        }
    }
    return islands;
}`;
  const grid = [['1', '1', '0'], ['1', '0', '0'], ['0', '0', '1']];
  const m = 3, n = 3, steps = [];
  const dr = [0, 0, 1, -1], dc = [1, -1, 0, 0];
  let islands = 0;
  const cellStates = {};
  const snap = (q) => ({ grid: grid.map(r => [...r]), cellStates: { ...cellStates }, aux: [{ type: "queue", title: "BFS queue", items: q.map(p => `(${p[0]},${p[1]})`) }] });
  steps.push({ line: 2, vars: { islands: 0 }, desc: "Scan 3x3 grid. When unvisited land '1' is hit, flood-fill entire island via BFS.", state: snap([]) });
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === '1') {
        islands++;
        const q = [[r, c]];
        grid[r][c] = '0';
        cellStates[`${r},${c}`] = "active";
        steps.push({ line: [6, 7, 8], vars: { r, c, islands, q: `(${r},${c})` }, desc: `Found new land at (${r},${c}) → islands=${islands}. Sink cell & start BFS.`, state: snap(q) });
        while (q.length) {
          const [cr, cc] = q.shift();
          cellStates[`${cr},${cc}`] = "visited";
          const added = [];
          for (let d = 0; d < 4; d++) {
            const nr = cr + dr[d], nc = cc + dc[d];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === '1') {
              grid[nr][nc] = '0'; q.push([nr, nc]); cellStates[`${nr},${nc}`] = "queued"; added.push(`(${nr},${nc})`);
            }
          }
          if (added.length) {
            steps.push({ line: [10, 14], vars: { curr: `(${cr},${cc})`, flooded: added.join(','), islands }, desc: `From (${cr},${cc}) flood neighbors ${added.join(', ')}.`, state: snap(q) });
          }
        }
      }
    }
  }
  steps.push({ line: 21, vars: { islands }, ret: `return ${islands}`, desc: `Grid scan complete. Total islands = ${islands}.`, state: snap([]) });
  return {
    title: "Grid BFS/DFS", topic: "Graphs",
    complexity: { time: "O(m * n)", space: "O(min(m,n))" },
    inputLabel: "3x3 grid [[1,1,0],[1,0,0],[0,0,1]]",
    expectedOutput: "2 islands",
    cpp, vizType: "graph", steps,
    diagram: {
      title: "States & Returns — 4-Directional Grid Flood Fill",
      subtitle: "Mark grid[nr][nc]='0' upon enqueueing to prevent revisiting",
      nodes: [
        { id: "sc", title: "Scan Grid (r,c)", subtitle: "grid[r][c] == '1' ?", kind: "start", col: 0, row: 0, step: 0 },
        { id: "cnt", title: "New Island", subtitle: "islands++; sink & enqueue", kind: "true", col: 1, row: 0, step: 1 },
        { id: "bfs", title: "4-Dir BFS", subtitle: "Flood connected '1's", kind: "state", col: 2, row: 0, step: 2 },
        { id: "ret", title: "Return islands", subtitle: "returns 2", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "sc", to: "cnt", label: "=='1'", kind: "true" },
        { from: "cnt", to: "bfs", label: "" },
        { from: "bfs", to: "sc", label: "q empty -> next cell", kind: "loop" },
        { from: "sc", to: "ret", label: "grid scanned", kind: "return" }
      ]
    }
  };
};

// 70. Dynamic Programming::1D DP: Linear
window.PATTERN_DRYRUNS["Dynamic Programming::1D DP: Linear"] = function () {
  const n = 5;
  const cpp = `int climbStairs(int n) {
    if (n <= 1) return 1;
    vector<int> dp(n + 1, 0);
    dp[0] = 1; dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}`;
  const dp = [1, 1, '?', '?', '?', '?'], steps = [];
  steps.push({ line: 4, vars: { n, "dp[0]": 1, "dp[1]": 1 }, desc: "Base cases: dp[0]=1 (0 steps), dp[1]=1 (1 step).", state: { tables: [{ name: "dp[0..5]", colHeaders: ["0", "1", "2", "3", "4", "5"], cells: [[...dp]], updated: [0, 1] }], formula: "dp[0]=1, dp[1]=1" } });
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    steps.push({
      line: 6, vars: { i, "dp[i-1]": dp[i - 1], "dp[i-2]": dp[i - 2], "dp[i]": dp[i] },
      desc: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`,
      state: { tables: [{ name: "dp[0..5]", colHeaders: ["0", "1", "2", "3", "4", "5"], cells: [[...dp]], deps: [[0, i - 1], [0, i - 2]], updated: [0, i] }], formula: `dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}` }
    });
  }
  steps.push({ line: 8, vars: { "dp[5]": dp[n] }, ret: `return ${dp[n]}`, desc: `Return dp[${n}] = ${dp[n]} distinct ways.`, state: { tables: [{ name: "dp[0..5]", colHeaders: ["0", "1", "2", "3", "4", "5"], cells: [[...dp]], updated: [0, n] }] } });
  return {
    title: "1D DP: Linear", topic: "Dynamic Programming",
    complexity: { time: "O(n)", space: "O(n) / O(1)" },
    inputLabel: "n = 5 (Climbing Stairs)",
    expectedOutput: "8 ways",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — 1D Recurrence DAG",
      subtitle: "Each state dp[i] depends strictly on dp[i-1] and dp[i-2]",
      nodes: [
        { id: "b0", title: "dp[0]=1, dp[1]=1", subtitle: "Base states", kind: "base", col: 0, row: 0, step: 0 },
        { id: "d2", title: "dp[2] = 2", subtitle: "dp[1]+dp[0]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "d3", title: "dp[3] = 3", subtitle: "dp[2]+dp[1]", kind: "state", col: 2, row: 0, step: 2 },
        { id: "d4", title: "dp[4] = 5", subtitle: "dp[3]+dp[2]", kind: "state", col: 3, row: 0, step: 3 },
        { id: "d5", title: "Return dp[5]=8", subtitle: "dp[4]+dp[3]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "b0", to: "d2", label: "+1,+2" },
        { from: "d2", to: "d3", label: "" },
        { from: "d3", to: "d4", label: "" },
        { from: "d4", to: "d5", label: "return 8", kind: "return" }
      ]
    }
  };
};

// 71. Dynamic Programming::Knapsack Variants
window.PATTERN_DRYRUNS["Dynamic Programming::Knapsack Variants"] = function () {
  const wt = [1, 3, 4], val = [15, 20, 30], W = 4;
  const cpp = `int knapsack01(int W, vector<int>& wt, vector<int>& val) {
    int n = wt.size();
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w]; // skip item i-1
            if (wt[i - 1] <= w)
                dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]]);
        }
    }
    return dp[n][W];
}`;
  const dp = Array.from({ length: 4 }, () => Array(W + 1).fill(0));
  const steps = [];
  const rowHdr = ["0 items", "it0(w1,v15)", "it1(w3,v20)", "it2(w4,v30)"];
  const colHdr = ["w=0", "w=1", "w=2", "w=3", "w=4"];
  steps.push({ line: 3, vars: { n: 3, W }, desc: "Initialize 4x5 DP table with 0s (0 items or 0 capacity = 0 value).", state: { tables: [{ name: "dp[i][w]", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]) }] } });
  for (let i = 1; i <= 3; i++) {
    for (let w = 1; w <= W; w++) {
      const skip = dp[i - 1][w];
      const canTake = wt[i - 1] <= w;
      const take = canTake ? val[i - 1] + dp[i - 1][w - wt[i - 1]] : -1;
      dp[i][w] = Math.max(skip, take);
      const deps = [[i - 1, w]];
      if (canTake) deps.push([i - 1, w - wt[i - 1]]);
      steps.push({
        line: canTake ? [6, 7, 8] : 6,
        vars: { i, w, wt: wt[i - 1], val: val[i - 1], skip, take: canTake ? take : "N/A", "dp[i][w]": dp[i][w] },
        desc: canTake
          ? `Item ${i - 1}(w=${wt[i - 1]},v=${val[i - 1]}) at cap ${w}: max(skip=${skip}, take=${val[i - 1]}+${dp[i - 1][w - wt[i - 1]]}=${take}) = ${dp[i][w]}.`
          : `Item ${i - 1}(w=${wt[i - 1]}) > cap ${w}: must skip → dp[${i}][${w}] = ${skip}.`,
        state: {
          tables: [{ name: "dp[i][w]", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]), deps, updated: [i, w] }],
          formula: canTake ? `max(${skip}, ${val[i - 1]} + dp[${i - 1}][${w - wt[i - 1]}]) = ${dp[i][w]}` : `skip -> ${skip}`
        }
      });
    }
  }
  steps.push({ line: 11, vars: { ans: dp[3][W] }, ret: `return ${dp[3][W]}`, desc: `Optimal 0/1 Knapsack value for W=${W}: dp[3][4] = ${dp[3][W]} (items 0+1: 15+20=35).`, state: { tables: [{ name: "dp[i][w]", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]), updated: [3, W] }] } });
  return {
    title: "Knapsack Variants", topic: "Dynamic Programming",
    complexity: { time: "O(n * W)", space: "O(n * W)" },
    inputLabel: "wt = [1, 3, 4], val = [15, 20, 30], W = 4",
    expectedOutput: "35",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — 0/1 Knapsack Transition",
      subtitle: "Each cell (i, w) chooses max of Skip vs Pick from row i-1",
      nodes: [
        { id: "b", title: "Base Row/Col = 0", subtitle: "dp[0][*] = 0", kind: "base", col: 0, row: 0.5, step: 0 },
        { id: "chk", title: "wt[i-1] <= w ?", subtitle: "Can item fit?", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "sk", title: "Skip Item", subtitle: "dp[i-1][w]", kind: "state", col: 2, row: 0, step: 5 },
        { id: "pk", title: "Max(Skip, Take)", subtitle: "val + dp[i-1][w-wt]", kind: "true", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return dp[n][W]", subtitle: "returns 35", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "b", to: "chk", label: "i=1..n, w=0..W" },
        { from: "chk", to: "sk", label: "false", kind: "false" },
        { from: "chk", to: "pk", label: "true", kind: "true" },
        { from: "sk", to: "ret", label: "i==n,w==W", kind: "return" },
        { from: "pk", to: "ret", label: "i==n,w==W", kind: "return" }
      ]
    }
  };
};

// 72. Dynamic Programming::Grid DP
window.PATTERN_DRYRUNS["Dynamic Programming::Grid DP"] = function () {
  const g = [[1, 3, 1], [1, 5, 1], [4, 2, 1]];
  const cpp = `int minPathSum(vector<vector<int>>& g) {
    int m = g.size(), n = g[0].size();
    vector<vector<int>> dp(m, vector<int>(n, 0));
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (i == 0 && j == 0) dp[0][0] = g[0][0];
            else {
                int top = i > 0 ? dp[i - 1][j] : INT_MAX;
                int left = j > 0 ? dp[i][j - 1] : INT_MAX;
                dp[i][j] = g[i][j] + min(top, left);
            }
        }
    }
    return dp[m - 1][n - 1];
}`;
  const dp = Array.from({ length: 3 }, () => Array(3).fill('?'));
  const steps = [];
  steps.push({ line: 3, vars: { m: 3, n: 3 }, desc: "Compute minimum path sum from (0,0) to (2,2) moving only Right or Down.", state: { tables: [{ name: "grid", cells: g.map(r => [...r]) }, { name: "dp", cells: dp.map(r => [...r]) }] } });
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i === 0 && j === 0) {
        dp[0][0] = g[0][0];
        steps.push({ line: 6, vars: { i, j, "dp[0][0]": dp[0][0] }, desc: "Start cell dp[0][0] = grid[0][0] = 1.", state: { tables: [{ name: "dp", cells: dp.map(r => [...r]), updated: [0, 0] }] } });
      } else {
        const top = i > 0 ? dp[i - 1][j] : Infinity;
        const left = j > 0 ? dp[i][j - 1] : Infinity;
        dp[i][j] = g[i][j] + Math.min(top, left);
        const deps = [];
        if (i > 0) deps.push([i - 1, j]);
        if (j > 0) deps.push([i, j - 1]);
        steps.push({
          line: [8, 9, 10], vars: { i, j, "g[i][j]": g[i][j], top: top === Infinity ? '∞' : top, left: left === Infinity ? '∞' : left, "dp[i][j]": dp[i][j] },
          desc: `dp[${i}][${j}] = ${g[i][j]} + min(${top === Infinity ? '∞' : top}, ${left === Infinity ? '∞' : left}) = ${dp[i][j]}.`,
          state: { tables: [{ name: "dp", cells: dp.map(r => [...r]), deps, updated: [i, j] }], formula: `dp[${i}][${j}] = ${g[i][j]} + ${Math.min(top, left)} = ${dp[i][j]}` }
        });
      }
    }
  }
  steps.push({ line: 14, vars: { ans: dp[2][2] }, ret: `return ${dp[2][2]}`, desc: `Minimum path sum dp[2][2] = ${dp[2][2]} (path 1→3→1→1→1).`, state: { tables: [{ name: "dp", cells: dp.map(r => [...r]), updated: [2, 2] }] } });
  return {
    title: "Grid DP", topic: "Dynamic Programming",
    complexity: { time: "O(m * n)", space: "O(m * n)" },
    inputLabel: "grid = [[1,3,1],[1,5,1],[4,2,1]]",
    expectedOutput: "7 (1 -> 3 -> 1 -> 1 -> 1)",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — Grid Path Min-Cost",
      subtitle: "Optimal substructure from top (i-1,j) and left (i,j-1)",
      nodes: [
        { id: "b", title: "dp[0][0] = g[0][0]", subtitle: "Entry cell = 1", kind: "base", col: 0, row: 0, step: 1 },
        { id: "tr", title: "Transition", subtitle: "g[i][j] + min(top, left)", kind: "state", col: 1, row: 0, step: 2 },
        { id: "ret", title: "Return dp[m-1][n-1]", subtitle: "returns 7", kind: "return", col: 2, row: 0, step: -1 }
      ],
      edges: [
        { from: "b", to: "tr", label: "row-by-row" },
        { from: "tr", to: "tr", label: "next cell", kind: "loop" },
        { from: "tr", to: "ret", label: "(m-1,n-1)", kind: "return" }
      ]
    }
  };
};

// 73. Dynamic Programming::String DP: LCS / Edit Dist
window.PATTERN_DRYRUNS["Dynamic Programming::String DP: LCS / Edit Dist"] = function () {
  const s = "abcde", t = "ace";
  const m = s.length, n = t.length;
  const cpp = `int lcs(string s, string t) {
    int m = s.size(), n = t.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s[i - 1] == t[j - 1])
                dp[i][j] = 1 + dp[i - 1][j - 1];
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}`;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const rowHdr = ["∅", ...s.split('')], colHdr = ["∅", ...t.split('')];
  const steps = [];
  steps.push({ line: 3, vars: { s, t }, desc: `Initialize (${m + 1}x${n + 1}) LCS table with 0s on row 0 and col 0.`, state: { tables: [{ name: "dp[i][j] (LCS)", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]) }] } });
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = s[i - 1] === t[j - 1];
      dp[i][j] = match ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
      steps.push({
        line: match ? [6, 7] : [8, 9],
        vars: { i, j, "s[i-1]": s[i - 1], "t[j-1]": t[j - 1], match, "dp[i][j]": dp[i][j] },
        cond: { expr: `'${s[i - 1]}' == '${t[j - 1]}'`, result: match },
        desc: match
          ? `Match '${s[i - 1]}' == '${t[j - 1]}': 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
          : `'${s[i - 1]}' != '${t[j - 1]}': max(top=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}.`,
        state: {
          tables: [{ name: "dp[i][j] (LCS)", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]), deps: match ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]], updated: [i, j] }],
          formula: match ? `1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}` : `max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}`
        }
      });
    }
  }
  steps.push({ line: 12, vars: { ans: dp[m][n] }, ret: `return ${dp[m][n]}`, desc: `LCS("${s}", "${t}") = ${dp[m][n]} ("ace").`, state: { tables: [{ name: "dp[i][j] (LCS)", rowHeaders: rowHdr, colHeaders: colHdr, cells: dp.map(r => [...r]), updated: [m, n] }] } });
  return {
    title: "String DP: LCS / Edit Dist", topic: "Dynamic Programming",
    complexity: { time: "O(m * n)", space: "O(m * n)" },
    inputLabel: 's = "abcde", t = "ace"',
    expectedOutput: '3 ("ace")',
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — 2-String Alignment DP",
      subtitle: "Diagonal +1 on char match; max(up, left) on mismatch",
      nodes: [
        { id: "b", title: "Empty Prefix = 0", subtitle: "dp[0][*]=dp[*][0]=0", kind: "base", col: 0, row: 0.5, step: 0 },
        { id: "cmp", title: "s[i-1] == t[j-1] ?", subtitle: "Compare chars", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "eq", title: "Diagonal + 1", subtitle: "1 + dp[i-1][j-1]", kind: "true", col: 2, row: 0, step: 1 },
        { id: "neq", title: "Max(Top, Left)", subtitle: "max(dp[i-1][j], dp[i][j-1])", kind: "state", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return dp[m][n]", subtitle: "returns 3", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "b", to: "cmp", label: "i=1..m, j=1..n" },
        { from: "cmp", to: "eq", label: "match", kind: "true" },
        { from: "cmp", to: "neq", label: "mismatch", kind: "false" },
        { from: "eq", to: "ret", label: "done", kind: "return" },
        { from: "neq", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 74. Dynamic Programming::Longest Increasing Subsequence
window.PATTERN_DRYRUNS["Dynamic Programming::Longest Increasing Subsequence"] = function () {
  const arr = [10, 9, 2, 5, 3, 7, 101, 18];
  const cpp = `int lengthOfLIS(vector<int>& arr) {
    vector<int> tails;
    for (int x : arr) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x; // smaller tail for same length!
    }
    return tails.size();
}`;
  const tails = [], steps = [];
  steps.push({ line: 2, vars: { tails: "[]" }, desc: "Patience sorting: tails[k] = smallest possible tail of an increasing subsequence of length k+1.", state: { arrays: [{ name: "arr", cells: [...arr] }, { name: "tails", cells: [] }] } });
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    let pos = tails.findIndex(v => v >= x);
    const append = pos === -1;
    if (append) { tails.push(x); pos = tails.length - 1; }
    else tails[pos] = x;
    steps.push({
      line: append ? [4, 5] : [4, 6],
      vars: { i, x, pos, action: append ? "append" : "replace", tails: `[${tails}]` },
      cond: { expr: `lower_bound(${x}) == end`, result: append },
      desc: append
        ? `x=${x} > all tails: extends LIS! Append ${x} → tails=[${tails}].`
        : `x=${x}: lower_bound at idx ${pos} → replace tails[${pos}]=${x} (better tail!).`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { i }, active: [i] }, { name: "tails (sorted)", cells: [...tails], [append ? 'matched' : 'swapped']: [pos] }] }
    });
  }
  steps.push({ line: 8, vars: { lisLength: tails.length }, ret: `return ${tails.length}`, desc: `Return tails.size() = ${tails.length} (e.g. [2, 3, 7, 18]).`, state: { arrays: [{ name: "arr", cells: [...arr] }, { name: "tails", cells: [...tails], matched: [0, 1, 2, 3] }] } });
  return {
    title: "Longest Increasing Subsequence", topic: "Dynamic Programming",
    complexity: { time: "O(n log n)", space: "O(n)" },
    inputLabel: "arr = [10, 9, 2, 5, 3, 7, 101, 18]",
    expectedOutput: "4",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Binary-Search Patience Tails",
      subtitle: "Replacing lower_bound preserves length while lowering future threshold",
      nodes: [
        { id: "init", title: "Empty tails[]", subtitle: "For x in arr", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "lb", title: "lower_bound(x)", subtitle: "First >= x in tails", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "app", title: "Extend LIS", subtitle: "tails.push_back(x)", kind: "true", col: 2, row: 0, step: 4 },
        { id: "rep", title: "Tighten Tail", subtitle: "*it = x", kind: "state", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return tails.size()", subtitle: "returns 4", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "init", to: "lb", label: "next x" },
        { from: "lb", to: "app", label: "== end", kind: "true" },
        { from: "lb", to: "rep", label: "found", kind: "normal" },
        { from: "app", to: "ret", label: "done", kind: "return" },
        { from: "rep", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 75. Dynamic Programming::Partition / Subset Sum
window.PATTERN_DRYRUNS["Dynamic Programming::Partition / Subset Sum"] = function () {
  const arr = [1, 5, 11, 5]; // sum=22, target=11
  const target = 11;
  const cpp = `bool canPartition(vector<int>& arr) {
    int sum = accumulate(arr.begin(), arr.end(), 0);
    if (sum % 2) return false;
    int target = sum / 2;
    vector<bool> dp(target + 1, false);
    dp[0] = true;
    for (int num : arr)
        for (int j = target; j >= num; j--)
            dp[j] = dp[j] || dp[j - num];
    return dp[target];
}`;
  const dp = Array(target + 1).fill(false); dp[0] = true;
  const steps = [];
  const colHdr = Array.from({ length: target + 1 }, (_, i) => String(i));
  const boolCells = () => [dp.map(b => b ? 'T' : 'F')];
  steps.push({ line: [4, 5, 6], vars: { sum: 22, target, "dp[0]": true }, desc: "Total sum=22 (even) → target=11. dp[0]=true, iterate j backwards so each num is used once.", state: { tables: [{ name: "dp[0..11]", colHeaders: colHdr, cells: boolCells(), updated: [0, 0] }] } });
  for (const num of arr) {
    const newTrue = [];
    for (let j = target; j >= num; j--) {
      if (!dp[j] && dp[j - num]) { dp[j] = true; newTrue.push(j); }
    }
    steps.push({
      line: [7, 8, 9], vars: { num, newlyReachable: `[${newTrue}]`, "dp[11]": dp[target] },
      desc: `Process num=${num} (j=${target}..${num}): newly reachable sums = [${newTrue.join(',') || 'none'}].`,
      state: { tables: [{ name: "dp[0..11]", colHeaders: colHdr, cells: boolCells(), updated: newTrue.length ? [0, newTrue[0]] : null, deps: newTrue.map(x => [0, x]) }] }
    });
  }
  steps.push({ line: 10, vars: { "dp[11]": dp[target] }, ret: `return ${dp[target]}`, desc: `dp[11] is true! Subset [1,5,5] sums to 11 = [11].`, state: { tables: [{ name: "dp[0..11]", colHeaders: colHdr, cells: boolCells(), updated: [0, target] }] } });
  return {
    title: "Partition / Subset Sum", topic: "Dynamic Programming",
    complexity: { time: "O(n * target)", space: "O(target)" },
    inputLabel: "arr = [1, 5, 11, 5] (target = 11)",
    expectedOutput: "true ({1,5,5} vs {11})",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — Backward 1D Subset-Sum DP",
      subtitle: "Reverse loop j = target..num prevents reusing the same element",
      nodes: [
        { id: "par", title: "Sum Parity", subtitle: "sum%2 ? false : target=sum/2", kind: "decision", col: 0, row: 0, step: 0 },
        { id: "init", title: "Seed dp[0]=true", subtitle: "1D bool table", kind: "start", col: 1, row: 0, step: 0 },
        { id: "rev", title: "j = target..num", subtitle: "dp[j] |= dp[j-num]", kind: "state", col: 2, row: 0, step: 1 },
        { id: "ret", title: "Return dp[target]", subtitle: "returns true", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "par", to: "init", label: "even", kind: "true" },
        { from: "init", to: "rev", label: "for num" },
        { from: "rev", to: "rev", label: "next num", kind: "loop" },
        { from: "rev", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 76. Dynamic Programming::MCM: Matrix Chain
window.PATTERN_DRYRUNS["Dynamic Programming::MCM: Matrix Chain"] = function () {
  // Matrices: A1(10x20), A2(20x30), A3(30x40) => dims = [10, 20, 30, 40], n=3
  const p = [10, 20, 30, 40], n = 3;
  const cpp = `int matrixChainOrder(vector<int>& p) {
    int n = p.size() - 1;
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            dp[i][j] = INT_MAX;
            for (int k = i; k < j; k++) {
                int cost = dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1];
                dp[i][j] = min(dp[i][j], cost);
            }
        }
    }
    return dp[0][n - 1];
}`;
  const dp = Array.from({ length: n }, () => Array(n).fill(0));
  const hdr = ["M0(10x20)", "M1(20x30)", "M2(30x40)"];
  const steps = [];
  steps.push({ line: 3, vars: { n, dims: "[10,20,30,40]" }, desc: "Diagonal dp[i][i] = 0 (cost of single matrix is 0). Fill by increasing chain length len=2..3.", state: { tables: [{ name: "dp[i][j]", rowHeaders: hdr, colHeaders: hdr, cells: dp.map(r => [...r]) }] } });
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const mult = p[i] * p[k + 1] * p[j + 1];
        const cost = dp[i][k] + dp[k + 1][j] + mult;
        dp[i][j] = Math.min(dp[i][j], cost);
        steps.push({
          line: [9, 10], vars: { len, i, j, k, split: `(${i}..${k})x(${k + 1}..${j})`, mult, cost, "dp[i][j]": dp[i][j] },
          desc: `Range [${i}..${j}] split at k=${k}: ${dp[i][k]} + ${dp[k + 1][j]} + ${p[i]}*${p[k + 1]}*${p[j + 1]}=${cost}. Best dp[${i}][${j}]=${dp[i][j]}.`,
          state: {
            tables: [{ name: "dp[i][j]", rowHeaders: hdr, colHeaders: hdr, cells: dp.map(r => r.map(v => v === Infinity ? '∞' : v)), deps: [[i, k], [k + 1, j]], updated: [i, j] }],
            formula: `dp[${i}][${k}] + dp[${k + 1}][${j}] + ${p[i]}*${p[k + 1]}*${p[j + 1]} = ${cost}`
          }
        });
      }
    }
  }
  steps.push({ line: 14, vars: { ans: dp[0][2] }, ret: `return ${dp[0][2]}`, desc: `Minimum scalar multiplications dp[0][2] = ${dp[0][2]} via ((M0*M1)*M2).`, state: { tables: [{ name: "dp[i][j]", rowHeaders: hdr, colHeaders: hdr, cells: dp.map(r => [...r]), updated: [0, 2] }] } });
  return {
    title: "MCM: Matrix Chain", topic: "Dynamic Programming",
    complexity: { time: "O(n^3)", space: "O(n^2)" },
    inputLabel: "dims = [10, 20, 30, 40] (3 matrices)",
    expectedOutput: "18000",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — Interval Partition DP",
      subtitle: "Solve shorter intervals len=2..n before longer ones",
      nodes: [
        { id: "b", title: "Base dp[i][i]=0", subtitle: "len = 1", kind: "base", col: 0, row: 0, step: 0 },
        { id: "rng", title: "Pick [i..j]", subtitle: "len = 2..n", kind: "start", col: 1, row: 0, step: 1 },
        { id: "spl", title: "Try Split k", subtitle: "dp[i][k]+dp[k+1][j]+cost", kind: "state", col: 2, row: 0, step: 3 },
        { id: "ret", title: "Return dp[0][n-1]", subtitle: "returns 18000", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "b", to: "rng", label: "" },
        { from: "rng", to: "spl", label: "k = i..j-1" },
        { from: "spl", to: "rng", label: "next [i..j]", kind: "loop" },
        { from: "rng", to: "ret", label: "len==n done", kind: "return" }
      ]
    }
  };
};

// 77. Dynamic Programming::DP on Stocks
window.PATTERN_DRYRUNS["Dynamic Programming::DP on Stocks"] = function () {
  const prices = [1, 2, 3, 0, 2]; // Buy/Sell with Cooldown -> 3
  const cpp = `int maxProfitCooldown(vector<int>& prices) {
    int hold = -prices[0], sold = 0, rest = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        int prevSold = sold;
        sold = hold + prices[i];
        hold = max(hold, rest - prices[i]);
        rest = max(rest, prevSold);
    }
    return max(sold, rest);
}`;
  let hold = -prices[0], sold = 0, rest = 0;
  const steps = [];
  steps.push({ line: 2, vars: { day: 0, price: prices[0], hold, sold, rest }, desc: `Day 0 (price=${prices[0]}): hold=${hold} (bought), sold=0, rest=0.`, state: { arrays: [{ name: "prices", cells: [...prices], pointers: { day: 0 }, active: [0] }], aux: [{ type: "map", title: "State Profits", entries: [["hold", hold], ["sold", sold], ["rest", rest]] }] } });
  for (let i = 1; i < prices.length; i++) {
    const prevSold = sold;
    sold = hold + prices[i];
    hold = Math.max(hold, rest - prices[i]);
    rest = Math.max(rest, prevSold);
    steps.push({
      line: [5, 6, 7], vars: { day: i, price: prices[i], hold, sold, rest },
      desc: `Day ${i} (price=${prices[i]}): sold=${sold}, hold=${hold}, rest=${rest}.`,
      state: { arrays: [{ name: "prices", cells: [...prices], pointers: { day: i }, active: [i] }], aux: [{ type: "map", title: "State Profits", entries: [["hold", hold, true], ["sold", sold, true], ["rest", rest]] }] }
    });
  }
  const ans = Math.max(sold, rest);
  steps.push({ line: 9, vars: { sold, rest, ans }, ret: `return ${ans}`, desc: `Return max(sold=${sold}, rest=${rest}) = ${ans}.`, state: { arrays: [{ name: "prices", cells: [...prices], matched: [0, 2, 3, 4] }] } });
  return {
    title: "DP on Stocks", topic: "Dynamic Programming",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "prices = [1, 2, 3, 0, 2] (with 1-day cooldown)",
    expectedOutput: "3 (buy@1, sell@3, cooldown, buy@0, sell@2)",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — 3-State Stock FSM",
      subtitle: "Must pass through 'rest' (cooldown) before buying after 'sold'",
      nodes: [
        { id: "r", title: "REST (Ready)", subtitle: "max(rest, prevSold)", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "h", title: "HOLD (Stock)", subtitle: "max(hold, rest-price)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "s", title: "SOLD (Cooldown)", subtitle: "hold + price", kind: "warn", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return max(sold,rest)", subtitle: "returns 3", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "r", to: "h", label: "-price (buy)", kind: "true" },
        { from: "h", to: "s", label: "+price (sell)", kind: "normal" },
        { from: "s", to: "r", label: "cooldown", kind: "loop" },
        { from: "s", to: "ret", label: "end", kind: "return" },
        { from: "r", to: "ret", label: "end", kind: "return" }
      ]
    }
  };
};

// 78. Tries::Trie Insert & Search
window.PATTERN_DRYRUNS["Tries::Trie Insert & Search"] = function () {
  const cpp = `struct TrieNode { TrieNode* ch[26] = {}; bool isEnd = false; };
void insert(TrieNode* root, string& word) {
    TrieNode* node = root;
    for (char c : word) {
        if (!node->ch[c - 'a']) node->ch[c - 'a'] = new TrieNode();
        node = node->ch[c - 'a'];
    }
    node->isEnd = true;
}
bool search(TrieNode* root, string& word) {
    TrieNode* node = root;
    for (char c : word) {
        if (!node->ch[c - 'a']) return false;
        node = node->ch[c - 'a'];
    }
    return node->isEnd;
}`;
  const coords = {
    root: { label: "root", x: 220, y: 24 },
    c: { label: "c", x: 150, y: 78 }, ca: { label: "a", x: 150, y: 132 },
    cat: { label: "t*", x: 100, y: 186 }, car: { label: "r*", x: 200, y: 186 }
  };
  const allEdges = [
    { from: "root", to: "c", label: "c" }, { from: "c", to: "ca", label: "a" },
    { from: "ca", to: "cat", label: "t" }, { from: "ca", to: "car", label: "r" }
  ];
  const mk = (present, act) => ({
    nodes: present.map(id => ({ id, label: coords[id].label, x: coords[id].x, y: coords[id].y, state: id === act ? "active" : id.endsWith('t') || id.endsWith('r') ? "found" : "visited" })),
    edges: allEdges.filter(e => present.includes(e.to))
  });
  const steps = [
    { line: 3, vars: { op: 'insert("cat")' }, desc: 'Start at root to insert "cat".', state: mk(["root"], "root") },
    { line: [5, 6], vars: { op: 'insert("cat")', path: "root->c->a" }, desc: 'Create/follow edges c -> a.', state: mk(["root", "c", "ca"], "ca") },
    { line: 8, vars: { op: 'insert("cat")', isEnd: true }, desc: 'Create node t and mark isEnd = true (*). "cat" stored!', state: mk(["root", "c", "ca", "cat"], "cat") },
    { line: [5, 8], vars: { op: 'insert("car")', reused: "c->a" }, desc: 'insert("car"): reuse shared prefix c->a, branch new edge r with isEnd=true.', state: mk(["root", "c", "ca", "cat", "car"], "car") },
    { line: 15, vars: { op: 'search("ca")', "node->isEnd": false }, cond: { expr: "node->isEnd", result: false }, ret: 'search("ca") -> false', desc: 'search("ca"): reaches node a, but isEnd == false (prefix only) → return false.', state: mk(["root", "c", "ca", "cat", "car"], "ca") },
    { line: 16, vars: { op: 'search("car")', "node->isEnd": true }, cond: { expr: "node->isEnd", result: true }, ret: 'search("car") -> true', desc: 'search("car"): follows c->a->r, isEnd == true → return true!', state: mk(["root", "c", "ca", "cat", "car"], "car") }
  ];
  return {
    title: "Trie Insert & Search", topic: "Tries",
    complexity: { time: "O(L) per op", space: "O(total chars)" },
    inputLabel: 'insert("cat"), insert("car"), search("ca"), search("car")',
    expectedOutput: 'search("ca")=false, search("car")=true',
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Prefix Trie Traversal",
      subtitle: "Shared prefixes compress storage; isEnd distinguishes word vs prefix",
      nodes: [
        { id: "st", title: "node = root", subtitle: "For each char c", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "chk", title: "ch[c-'a'] exists?", subtitle: "Child pointer check", kind: "decision", col: 1, row: 0.5, step: 4 },
        { id: "ins", title: "Insert: new Node", subtitle: "Search: return false", kind: "warn", col: 2, row: 0, step: 3 },
        { id: "adv", title: "Advance Node", subtitle: "node = node->ch[c-'a']", kind: "state", col: 2, row: 1, step: 1 },
        { id: "ret", title: "End of Word", subtitle: "Ins: isEnd=T | Srch: isEnd", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "st", to: "chk", label: "" },
        { from: "chk", to: "ins", label: "null", kind: "false" },
        { from: "chk", to: "adv", label: "exists", kind: "true" },
        { from: "adv", to: "ret", label: "last char", kind: "return" }
      ]
    }
  };
};

// 79. Tries::XOR Trie: Maximum XOR
window.PATTERN_DRYRUNS["Tries::XOR Trie: Maximum XOR"] = function () {
  // 3-bit demo: nums = [3 (011), 5 (101), 6 (110)] -> max XOR is 3 ^ 5 = 6 (110)
  const cpp = `int maxXorQuery(TrieNode* root, int num) {
    TrieNode* node = root;
    int ans = 0;
    for (int i = 2; i >= 0; i--) { // MSB to LSB
        int bit = (num >> i) & 1;
        int want = 1 - bit; // opposite bit maximizes XOR!
        if (node->ch[want]) {
            ans |= (1 << i);
            node = node->ch[want];
        } else {
            node = node->ch[bit];
        }
    }
    return ans;
}`;
  const coords = {
    r: { label: "root", x: 220, y: 24 },
    b0: { label: "0", x: 130, y: 74 }, b1: { label: "1", x: 310, y: 74 },
    b01: { label: "1", x: 155, y: 126 }, b10: { label: "0", x: 265, y: 126 }, b11: { label: "1", x: 355, y: 126 },
    n3: { label: "3(011)", x: 155, y: 180 }, n5: { label: "5(101)", x: 265, y: 180 }, n6: { label: "6(110)", x: 355, y: 180 }
  };
  const edges = [
    { from: "r", to: "b0", label: "0" }, { from: "r", to: "b1", label: "1" },
    { from: "b0", to: "b01", label: "1" }, { from: "b1", to: "b10", label: "0" }, { from: "b1", to: "b11", label: "1" },
    { from: "b01", to: "n3", label: "1" }, { from: "b10", to: "n5", label: "1" }, { from: "b11", to: "n6", label: "0" }
  ];
  const mk = (actId, path) => ({
    nodes: Object.entries(coords).map(([id, c]) => ({ id, label: c.label, x: c.x, y: c.y, wide: id.startsWith('n'), state: id === actId ? "active" : path.includes(id) ? "found" : "normal" })),
    edges
  });
  const steps = [
    { line: 2, vars: { num: "3 (011)", ans: 0 }, desc: "Trie holds {3(011), 5(101), 6(110)}. Query best partner for num = 3 (011).", state: mk("r", ["r"]) },
    { line: [5, 6, 8], vars: { i: 2, bit: 0, want: 1, ans: "4 (100)" }, cond: { expr: "ch[1] exists", result: true }, desc: "Bit 2 of 3 is 0 → want opposite bit 1! Exists → take branch 1, set bit 2 in ans (4).", state: mk("b1", ["r", "b1"]) },
    { line: [5, 6, 8], vars: { i: 1, bit: 1, want: 0, ans: "6 (110)" }, cond: { expr: "ch[0] exists", result: true }, desc: "Bit 1 of 3 is 1 → want opposite bit 0! Exists → take branch 0 (towards 5), set bit 1 in ans (6).", state: mk("b10", ["r", "b1", "b10"]) },
    { line: [5, 11], vars: { i: 0, bit: 1, want: 0, ans: "6 (110)" }, cond: { expr: "ch[0] exists", result: false }, desc: "Bit 0 of 3 is 1 → want 0, absent so fallback to bit 1 (node 5=101). ans stays 6.", state: mk("n5", ["r", "b1", "b10", "n5"]) },
    { line: 14, vars: { partner: 5, maxXor: 6 }, ret: "return 6 (3 ^ 5)", desc: "Greedy MSB-to-LSB bit matching found 3 ^ 5 = 6 (max possible XOR)!", state: mk("n5", ["r", "b1", "b10", "n5"]) }
  ];
  return {
    title: "XOR Trie: Maximum XOR", topic: "Tries",
    complexity: { time: "O(32 * n)", space: "O(32 * n)" },
    inputLabel: "nums = [3 (011), 5 (101), 6 (110)], query = 3",
    expectedOutput: "6 (3 ^ 5)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Greedy Opposite-Bit Trie Search",
      subtitle: "From MSB to LSB, always prefer 1 - bit when branch exists",
      nodes: [
        { id: "b", title: "Extract Bit i", subtitle: "want = 1 - ((num>>i)&1)", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "chk", title: "node->ch[want] ?", subtitle: "Opposite bit available?", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "win", title: "Gain 2^i", subtitle: "ans |= (1<<i); go want", kind: "true", col: 2, row: 0, step: 1 },
        { id: "fb", title: "Fallback", subtitle: "go ch[bit]", kind: "warn", col: 2, row: 1, step: 3 },
        { id: "ret", title: "Return ans", subtitle: "returns 6", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "b", to: "chk", label: "i = MSB..0" },
        { from: "chk", to: "win", label: "true", kind: "true" },
        { from: "chk", to: "fb", label: "false", kind: "false" },
        { from: "win", to: "ret", label: "i < 0", kind: "return" },
        { from: "fb", to: "ret", label: "i < 0", kind: "return" }
      ]
    }
  };
};

// 80. Strings Hard::KMP: Pattern Matching
window.PATTERN_DRYRUNS["Strings Hard::KMP: Pattern Matching"] = function () {
  const txt = "ababcabcabababd", pat = "ababd";
  const cpp = `vector<int> buildLPS(string& pat) {
    int m = pat.size(), len = 0, i = 1;
    vector<int> lps(m, 0);
    while (i < m) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    return lps;
}
int kmpSearch(string& txt, string& pat) {
    auto lps = buildLPS(pat);
    int i = 0, j = 0;
    while (i < (int)txt.size()) {
        if (txt[i] == pat[j]) { i++; j++; }
        if (j == (int)pat.size()) return i - j;
        else if (i < (int)txt.size() && txt[i] != pat[j]) {
            if (j > 0) j = lps[j - 1];
            else i++;
        }
    }
    return -1;
}`;
  const lps = [0, 0, 1, 2, 0];
  const steps = [];
  steps.push({
    line: 12, vars: { pat, lps: "[0,0,1,2,0]", i: 0, j: 0 },
    desc: `Precompute LPS for "${pat}": [0, 0, 1, 2, 0] (longest proper prefix also suffix).`,
    state: { arrays: [{ name: "txt", cells: txt.split(''), pointers: { i: 0 } }, { name: "pat (with LPS)", cells: pat.split(''), labels: lps, pointers: { j: 0 } }] }
  });
  let i = 0, j = 0;
  while (i < txt.length) {
    if (txt[i] === pat[j]) {
      i++; j++;
      if (j === pat.length) {
        const matchIdx = i - j;
        steps.push({
          line: 16, vars: { i, j, matchIdx }, ret: `return ${matchIdx}`,
          desc: `j == pat.size() (${j})! Full pattern "${pat}" matched at index ${matchIdx}.`,
          state: { arrays: [{ name: "txt", cells: txt.split(''), matched: [10, 11, 12, 13, 14] }, { name: "pat", cells: pat.split(''), matched: [0, 1, 2, 3, 4] }] }
        });
        break;
      }
    } else {
      steps.push({
        line: j > 0 ? 18 : 19, vars: { i, j, "txt[i]": txt[i], "pat[j]": pat[j], fallback: j > 0 ? `lps[${j - 1}]=${lps[j - 1]}` : "i++" },
        cond: { expr: `txt[${i}]=='${txt[i]}' == pat[${j}]=='${pat[j]}'`, result: false },
        desc: j > 0
          ? `Mismatch at txt[${i}]('${txt[i]}') vs pat[${j}]('${pat[j]}'): NO backtrack on i! Jump j → lps[${j - 1}] = ${lps[j - 1]}.`
          : `Mismatch at j=0 (txt[${i}]='${txt[i]}'): advance i → ${i + 1}.`,
        state: { arrays: [{ name: "txt", cells: txt.split(''), pointers: { i }, active: [i] }, { name: "pat (LPS)", cells: pat.split(''), labels: lps, pointers: { j }, swapped: [j] }] }
      });
      if (j > 0) j = lps[j - 1]; else i++;
    }
  }
  return {
    title: "KMP: Pattern Matching", topic: "Strings Hard",
    complexity: { time: "O(n + m)", space: "O(m)" },
    inputLabel: 'txt = "ababcabcabababd", pat = "ababd"',
    expectedOutput: "10",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Zero-Backtrack KMP Automaton",
      subtitle: "Text pointer i never moves backward; j falls back via lps[j-1]",
      nodes: [
        { id: "lps", title: "buildLPS(pat)", subtitle: "lps = [0,0,1,2,0]", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "cmp", title: "txt[i] == pat[j]?", subtitle: "Compare pointers", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "adv", title: "i++; j++", subtitle: "Check j == m", kind: "true", col: 2, row: 0, step: 1 },
        { id: "fb", title: "j>0 ? lps[j-1] : i++", subtitle: "Reuse prefix match", kind: "warn", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return i - j", subtitle: "returns 10", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "lps", to: "cmp", label: "i=0, j=0" },
        { from: "cmp", to: "adv", label: "match", kind: "true" },
        { from: "cmp", to: "fb", label: "mismatch", kind: "false" },
        { from: "adv", to: "ret", label: "j == m", kind: "return" },
        { from: "fb", to: "cmp", label: "retry", kind: "loop" }
      ]
    }
  };
};

// 81. Strings Hard::Z Algorithm
window.PATTERN_DRYRUNS["Strings Hard::Z Algorithm"] = function () {
  const s = "aabxaabx";
  const cpp = `vector<int> zFunction(string& s) {
    int n = s.size(), l = 0, r = 0;
    vector<int> z(n, 0);
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]])
            z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    return z;
}`;
  const n = s.length, z = Array(n).fill(0), steps = [];
  let l = 0, r = 0;
  steps.push({ line: 3, vars: { l, r, z: `[${z}]` }, desc: `Maintain Z-box [l..r) matching prefix s[0..r-l).`, state: { arrays: [{ name: "s", cells: s.split('') }, { name: "z[]", cells: [...z] }] } });
  for (let i = 1; i < n; i++) {
    const inside = i < r;
    if (inside) z[i] = Math.min(r - i, z[i - l]);
    const reused = z[i];
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    const extended = i + z[i] > r;
    if (extended) { l = i; r = i + z[i]; }
    steps.push({
      line: [5, 6, 8], vars: { i, reused, "z[i]": z[i], l, r, z: `[${z}]` },
      desc: `i=${i} ('${s[i]}'): ${inside ? `inside Z-box → reuse min(${r - i}, z[${i - l}])=${reused}, ` : ''}expand to z[${i}]=${z[i]}. Z-box [${l}..${r}).`,
      state: { arrays: [{ name: "s", cells: s.split(''), pointers: { l, i }, window: r > l ? [l, r - 1] : null, active: [i] }, { name: "z[]", cells: [...z], matched: [i] }] }
    });
  }
  steps.push({ line: 10, vars: { z: `[${z}]` }, ret: `return [${z.join(', ')}]`, desc: `Z-array complete: [${z.join(', ')}] (z[4]=4 means suffix "aabx" matches prefix!).`, state: { arrays: [{ name: "s", cells: s.split('') }, { name: "z[]", cells: [...z], matched: [4] }] } });
  return {
    title: "Z Algorithm", topic: "Strings Hard",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: 's = "aabxaabx"',
    expectedOutput: "[0, 1, 0, 0, 4, 1, 0, 0]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Z-Box Reuse & Extension",
      subtitle: "r only moves forward across the entire string → O(n) total work",
      nodes: [
        { id: "init", title: "Init Z-box", subtitle: "l=0, r=0, z[0]=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "re", title: "i < r ?", subtitle: "z[i]=min(r-i, z[i-l])", kind: "decision", col: 1, row: 0, step: 4 },
        { id: "exp", title: "Extend Match", subtitle: "while s[z[i]]==s[i+z[i]]", kind: "state", col: 2, row: 0, step: 1 },
        { id: "upd", title: "Shift Z-box", subtitle: "if i+z[i]>r: l=i, r=i+z[i]", kind: "true", col: 3, row: 0, step: 4 },
        { id: "ret", title: "Return z[]", subtitle: "[0,1,0,0,4,1,0,0]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "re", label: "i=1..n-1" },
        { from: "re", to: "exp", label: "reuse/0" },
        { from: "exp", to: "upd", label: "" },
        { from: "upd", to: "re", label: "i++", kind: "loop" },
        { from: "upd", to: "ret", label: "i==n", kind: "return" }
      ]
    }
  };
};

// 82. Strings Hard::Palindrome Construction
window.PATTERN_DRYRUNS["Strings Hard::Palindrome Construction"] = function () {
  const s = "aacecaaa";
  const rev = s.split('').reverse().join('');
  const temp = `${s}$${rev}`;
  const cpp = `string shortestPalindrome(string s) {
    string rev(s.rbegin(), s.rend());
    string temp = s + "$" + rev;
    vector<int> lps = buildLPS(temp);
    int palPrefLen = lps.back();
    string toAdd = s.substr(palPrefLen);
    reverse(toAdd.begin(), toAdd.end());
    return toAdd + s;
}`;
  // Compute real LPS
  const lps = Array(temp.length).fill(0);
  let len = 0, i = 1;
  while (i < temp.length) {
    if (temp[i] === temp[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  const palLen = lps[lps.length - 1];
  const suffix = s.slice(palLen);
  const toAdd = suffix.split('').reverse().join('');
  const ans = toAdd + s;
  const steps = [
    { line: 2, vars: { s, rev }, desc: `Reverse s → rev = "${rev}".`, state: { arrays: [{ name: "s", cells: s.split('') }, { name: "rev", cells: rev.split('') }] } },
    { line: 3, vars: { temp }, desc: `Build sentinel string temp = s + "$" + rev ("${temp}"). Sentinel '$' prevents overlap across boundary.`, state: { arrays: [{ name: "temp = s + '$' + rev", cells: temp.split('') }] } },
    { line: [4, 5], vars: { "lps.back()": palLen, palPrefix: `"${s.slice(0, palLen)}"` }, desc: `Run KMP LPS on temp: lps.back() = ${palLen} → longest palindromic prefix is "${s.slice(0, palLen)}"!`, state: { arrays: [{ name: "temp", cells: temp.split(''), labels: lps, matched: [0,1,2,3,4,5,6, temp.length - 1] }] } },
    { line: [6, 7], vars: { remainingSuffix: `"${suffix}"`, toAdd: `"${toAdd}"` }, desc: `Remaining non-palindromic suffix is "${suffix}". Reverse it → toAdd = "${toAdd}".`, state: { arrays: [{ name: "s", cells: s.split(''), matched: [0,1,2,3,4,5,6], swapped: [7] }, { name: "toAdd", cells: toAdd.split(''), active: [0] }] } },
    { line: 8, vars: { ans: `"${ans}"` }, ret: `return "${ans}"`, desc: `Prepend "${toAdd}" to "${s}" → shortest palindrome "${ans}"!`, state: { arrays: [{ name: "result (toAdd + s)", cells: ans.split(''), matched: ans.split('').map((_, k) => k) }] } }
  ];
  return {
    title: "Palindrome Construction", topic: "Strings Hard",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: 's = "aacecaaa"',
    expectedOutput: '"aaacecaaa"',
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — KMP Longest Palindromic Prefix",
      subtitle: "lps.back() of (s + '$' + rev(s)) gives longest prefix palindrome",
      nodes: [
        { id: "cat", title: "Build s + '$' + rev", subtitle: "aacecaaa$aaacecaa", kind: "start", col: 0, row: 0, step: 1 },
        { id: "lps", title: "KMP LPS Array", subtitle: "lps.back() = 7", kind: "state", col: 1, row: 0, step: 2 },
        { id: "rev", title: "Reverse Suffix", subtitle: 'toAdd = rev(s[7..]) = "a"', kind: "true", col: 2, row: 0, step: 3 },
        { id: "ret", title: "Return toAdd + s", subtitle: '"aaacecaaa"', kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "cat", to: "lps", label: "" },
        { from: "lps", to: "rev", label: "palPrefLen=7" },
        { from: "rev", to: "ret", label: "prepend", kind: "return" }
      ]
    }
  };
};
