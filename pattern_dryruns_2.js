// ═══════════════════════════════════════════════════════════════
// PATTERN DRY RUNS — PART 2 (Recursion, Bit Manipulation, Stack & Queues, Sliding Window)
// ═══════════════════════════════════════════════════════════════
window.PATTERN_DRYRUNS = window.PATTERN_DRYRUNS || {};

// 25. Recursion::Backtracking
window.PATTERN_DRYRUNS["Recursion::Backtracking"] = function () {
  const n = 2; // Generate valid parentheses for n = 2 -> ["(())", "()()"]
  const cpp = `void backtrack(int open, int close, int n, string& curr, vector<string>& res) {
    if ((int)curr.size() == 2 * n) {
        res.push_back(curr);
        return;
    }
    if (open < n) {
        curr.push_back('(');
        backtrack(open + 1, close, n, curr, res);
        curr.pop_back();
    }
    if (close < open) {
        curr.push_back(')');
        backtrack(open, close + 1, n, curr, res);
        curr.pop_back();
    }
}`;
  const steps = [];
  const res = [];
  const treeNodes = [{ id: "root", label: '""', sublabel: "(0,0)", x: 240, y: 28, state: "normal" }];
  const treeEdges = [];
  const posMap = {
    "": { x: 240, y: 28 },
    "(": { x: 240, y: 82 },
    "((": { x: 130, y: 136 },
    "()": { x: 350, y: 136 },
    "(()": { x: 130, y: 190 },
    "()(": { x: 350, y: 190 },
    "(())": { x: 130, y: 244 },
    "()()": { x: 350, y: 244 }
  };
  const idOf = s => s === "" ? "root" : "n_" + s.replace(/\(/g, 'L').replace(/\)/g, 'R');
  const seen = new Set(["root"]);
  const callStack = [];
  const snapTree = (activeId, doneIds) => ({
    nodes: treeNodes.map(nd => ({ ...nd, state: nd.id === activeId ? "active" : doneIds.has(nd.id) ? "returned" : "normal" })),
    edges: treeEdges.map(e => ({ ...e })),
    aux: [
      { type: "callstack", title: "Call Stack", frames: callStack.map(f => ({ ...f })) },
      { type: "list", title: "res (valid strings)", items: [...res] }
    ]
  });
  const doneIds = new Set();

  function dfs(open, close, curr) {
    const nid = idOf(curr);
    if (!seen.has(nid)) {
      seen.add(nid);
      const p = posMap[curr];
      treeNodes.push({ id: nid, label: curr || '""', sublabel: `(${open},${close})`, x: p.x, y: p.y, wide: curr.length >= 3 });
      const parent = curr.slice(0, -1);
      treeEdges.push({ from: idOf(parent), to: nid, label: curr.slice(-1) });
    }
    callStack.push({ fn: `bt(${open},${close},"${curr}")` });
    if (curr.length === 2 * n) {
      res.push(curr);
      doneIds.add(nid);
      steps.push({
        line: [2, 3, 4], vars: { open, close, curr: `"${curr}"`, res: `[${res}]` },
        cond: { expr: `curr.size() == 2*n (${curr.length} == 4)`, result: true },
        ret: `push "${curr}" & return`,
        desc: `Base case reached: "${curr}" has length 4. Record into res and return.`,
        state: snapTree(nid, doneIds)
      });
      callStack.pop();
      return;
    }
    steps.push({
      line: 1, vars: { open, close, curr: `"${curr}"`, res: `[${res}]` },
      desc: `Enter backtrack(open=${open}, close=${close}, curr="${curr}").`,
      state: snapTree(nid, doneIds)
    });
    if (open < n) {
      dfs(open + 1, close, curr + '(');
      steps.push({
        line: 9, vars: { open, close, curr: `"${curr}"`, undo: "pop '('" },
        desc: `Backtrack to "${curr}": undo '(' (pop_back).`,
        state: snapTree(nid, doneIds)
      });
    }
    if (close < open) {
      dfs(open, close + 1, curr + ')');
      steps.push({
        line: 14, vars: { open, close, curr: `"${curr}"`, undo: "pop ')'" },
        desc: `Backtrack to "${curr}": undo ')' (pop_back).`,
        state: snapTree(nid, doneIds)
      });
    }
    doneIds.add(nid);
    callStack.pop();
  }
  dfs(0, 0, "");
  return {
    title: "Backtracking", topic: "Recursion",
    complexity: { time: "O(4^n / sqrt(n))", space: "O(n)" },
    inputLabel: "n = 2 (Generate Balanced Parentheses)",
    expectedOutput: '["(())", "()()"]',
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Backtracking Choice-Explore-Undo",
      subtitle: "Only branch when constraints (open < n, close < open) hold",
      nodes: [
        { id: "ent", title: "bt(open, close, curr)", subtitle: "Check base case", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "base", title: "len == 2n ?", subtitle: "res.push(curr); return", kind: "base", col: 1, row: 0, step: 4 },
        { id: "c1", title: "open < n", subtitle: "push '(' -> recurse -> pop", kind: "state", col: 1, row: 1, step: 1 },
        { id: "c2", title: "close < open", subtitle: "push ')' -> recurse -> pop", kind: "state", col: 2, row: 1, step: 5 },
        { id: "ret", title: "Unwind & Return", subtitle: 'res = ["(())", "()()"]', kind: "return", col: 2, row: 0, step: -1 }
      ],
      edges: [
        { from: "ent", to: "base", label: "len==4", kind: "true" },
        { from: "ent", to: "c1", label: "open<2", kind: "recurse" },
        { from: "c1", to: "c2", label: "after pop", kind: "normal" },
        { from: "c2", to: "ret", label: "all explored", kind: "return" },
        { from: "base", to: "ret", label: "return", kind: "return" }
      ]
    }
  };
};

// 26. Recursion::Subset / Powerset
window.PATTERN_DRYRUNS["Recursion::Subset / Powerset"] = function () {
  const nums = [1, 2];
  const cpp = `void subsets(vector<int>& nums, int idx, vector<int>& curr, vector<vector<int>>& res) {
    if (idx == (int)nums.size()) {
        res.push_back(curr);
        return;
    }
    subsets(nums, idx + 1, curr, res); // skip nums[idx]
    curr.push_back(nums[idx]);         // pick nums[idx]
    subsets(nums, idx + 1, curr, res);
    curr.pop_back();
}`;
  const steps = [];
  const res = [], curr = [];
  const nodes = [{ id: "r", label: "[]", sublabel: "idx=0", x: 230, y: 28 }];
  const edges = [];
  const coords = {
    "0:": { id: "r", x: 230, y: 28 },
    "1:": { id: "s1", x: 130, y: 92 },
    "1:1": { id: "p1", x: 330, y: 92 },
    "2:": { id: "s2a", x: 70, y: 162 },
    "2:2": { id: "p2a", x: 180, y: 162 },
    "2:1": { id: "s2b", x: 280, y: 162 },
    "2:1,2": { id: "p2b", x: 390, y: 162 }
  };
  const added = new Set(["r"]);
  const done = new Set();
  const stack = [];
  function run(idx, parentId, edgeLbl) {
    const key = `${idx}:${curr.join(',')}`;
    const info = coords[key];
    if (!added.has(info.id)) {
      added.add(info.id);
      nodes.push({ id: info.id, label: `[${curr.join(',')}]`, sublabel: `idx=${idx}`, x: info.x, y: info.y, wide: curr.length === 2 });
      edges.push({ from: parentId, to: info.id, label: edgeLbl });
    }
    stack.push({ fn: `subsets(idx=${idx}, [${curr}])` });
    if (idx === nums.length) {
      res.push([...curr]);
      done.add(info.id);
      steps.push({
        line: [2, 3, 4], vars: { idx, curr: `[${curr}]`, count: res.length },
        ret: `push [${curr}]`,
        desc: `Base case idx==${nums.length}: add subset [${curr}] to res and return.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === info.id ? "active" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [
            { type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) },
            { type: "list", title: "res (powerset)", items: res.map(x => `[${x}]`) }
          ]
        }
      });
      stack.pop();
      return;
    }
    steps.push({
      line: 6, vars: { idx, "nums[idx]": nums[idx], curr: `[${curr}]` },
      desc: `At idx=${idx} (val=${nums[idx]}): first branch SKIPS ${nums[idx]}.`,
      state: {
        nodes: nodes.map(n => ({ ...n, state: n.id === info.id ? "active" : done.has(n.id) ? "returned" : "normal" })),
        edges: [...edges],
        aux: [
          { type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) },
          { type: "list", title: "res (powerset)", items: res.map(x => `[${x}]`) }
        ]
      }
    });
    run(idx + 1, info.id, `skip ${nums[idx]}`);
    curr.push(nums[idx]);
    steps.push({
      line: [7, 8], vars: { idx, "nums[idx]": nums[idx], curr: `[${curr}]` },
      desc: `At idx=${idx}: second branch PICKS ${nums[idx]} → curr=[${curr}].`,
      state: {
        nodes: nodes.map(n => ({ ...n, state: n.id === info.id ? "active" : done.has(n.id) ? "returned" : "normal" })),
        edges: [...edges],
        aux: [
          { type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) },
          { type: "list", title: "res (powerset)", items: res.map(x => `[${x}]`) }
        ]
      }
    });
    run(idx + 1, info.id, `pick ${nums[idx]}`);
    curr.pop();
    done.add(info.id);
    stack.pop();
  }
  run(0, null, "");
  return {
    title: "Subset / Powerset", topic: "Recursion",
    complexity: { time: "O(n * 2^n)", space: "O(n)" },
    inputLabel: "nums = [1, 2]",
    expectedOutput: "[[], [2], [1], [1, 2]]",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Binary Pick / Skip Tree",
      subtitle: "Each element creates 2 branches → 2^n leaves",
      nodes: [
        { id: "s0", title: "subsets(0, [])", subtitle: "skip 1 vs pick 1", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "sk", title: "Skip Branch", subtitle: "subsets(idx+1, curr)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "pk", title: "Pick Branch", subtitle: "push; subsets(idx+1); pop", kind: "state", col: 1, row: 1, step: 4 },
        { id: "lf", title: "Leaf (idx == n)", subtitle: "res.push_back(curr)", kind: "base", col: 2, row: 0.5, step: 2 },
        { id: "ret", title: "4 Subsets Built", subtitle: "[], [2], [1], [1,2]", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "s0", to: "sk", label: "skip", kind: "normal" },
        { from: "s0", to: "pk", label: "pick", kind: "recurse" },
        { from: "sk", to: "lf", label: "idx==2" },
        { from: "pk", to: "lf", label: "idx==2" },
        { from: "lf", to: "ret", label: "return", kind: "return" }
      ]
    }
  };
};

// 27. Recursion::Permutations
window.PATTERN_DRYRUNS["Recursion::Permutations"] = function () {
  const arr = [1, 2, 3];
  const cpp = `void permute(vector<int>& arr, int start, vector<vector<int>>& res) {
    if (start == (int)arr.size()) {
        res.push_back(arr);
        return;
    }
    for (int i = start; i < (int)arr.size(); i++) {
        swap(arr[start], arr[i]);
        permute(arr, start + 1, res);
        swap(arr[start], arr[i]); // backtrack
    }
}`;
  const steps = [];
  const res = [];
  const nodes = [{ id: "root", label: "[1,2,3]", sublabel: "start=0", x: 240, y: 26, wide: true }];
  const edges = [];
  const leafX = [46, 124, 202, 280, 358, 436];
  const lvl1X = [85, 240, 397];
  let leafIdx = 0;
  const done = new Set();
  const stack = [];
  function run(start, pId, xHint, depth) {
    const label = `[${arr.join(',')}]`;
    const nid = start === 0 ? "root" : `n_${depth}_${start}_${label}_${nodes.length}`;
    if (start > 0) {
      const y = depth === 1 ? 88 : depth === 2 ? 150 : 210;
      const x = depth === 3 ? leafX[leafIdx++] : xHint;
      nodes.push({ id: nid, label, sublabel: start === 3 ? "leaf" : `s=${start}`, x, y, wide: true });
      edges.push({ from: pId, to: nid, label: `s=${start}` });
    }
    stack.push({ fn: `permute(start=${start}, [${arr}])` });
    if (start === arr.length) {
      res.push([...arr]);
      done.add(nid);
      steps.push({
        line: [2, 3, 4], vars: { start, arr: `[${arr}]`, count: res.length },
        ret: `push [${arr}]`,
        desc: `Base case start==3: record permutation [${arr}] and return.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === nid ? "active" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [{ type: "list", title: "permutations", items: res.map(x => `[${x}]`) }]
        }
      });
      stack.pop();
      return;
    }
    for (let i = start; i < arr.length; i++) {
      [arr[start], arr[i]] = [arr[i], arr[start]];
      steps.push({
        line: [7, 8], vars: { start, i, swapped: `(${start},${i})`, arr: `[${arr}]` },
        desc: `Swap arr[${start}] & arr[${i}] → [${arr}], recurse with start=${start + 1}.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === nid ? "active" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [{ type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) }]
        }
      });
      const childX = depth === 0 ? lvl1X[i] : (xHint + (i === start ? -38 : 38));
      run(start + 1, nid, childX, depth + 1);
      [arr[start], arr[i]] = [arr[i], arr[start]];
    }
    done.add(nid);
    stack.pop();
  }
  run(0, null, 240, 0);
  return {
    title: "Permutations", topic: "Recursion",
    complexity: { time: "O(n * n!)", space: "O(n)" },
    inputLabel: "arr = [1, 2, 3]",
    expectedOutput: "6 permutations (3! = 6)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — In-Place Swap Permutations",
      subtitle: "Fix position 'start' with each choice i in [start..n-1], then unswap",
      nodes: [
        { id: "s0", title: "permute(start)", subtitle: "start == n ?", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "sw", title: "Swap(start, i)", subtitle: "Place arr[i] at start", kind: "state", col: 1, row: 0, step: 1 },
        { id: "rec", title: "Recurse start+1", subtitle: "permute(arr, start+1)", kind: "state", col: 2, row: 0, step: 2 },
        { id: "un", title: "Undo Swap", subtitle: "Restore array order", kind: "warn", col: 2, row: 1, step: 4 },
        { id: "ret", title: "Base Case Leaf", subtitle: "res.push(arr) -> 6 total", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "s0", to: "sw", label: "i=start..n-1" },
        { from: "sw", to: "rec", label: "" },
        { from: "rec", to: "ret", label: "start==n", kind: "true" },
        { from: "rec", to: "un", label: "returned", kind: "return" },
        { from: "un", to: "sw", label: "next i", kind: "loop" }
      ]
    }
  };
};

// 28. Recursion::Combination Sum
window.PATTERN_DRYRUNS["Recursion::Combination Sum"] = function () {
  const cand = [2, 3, 5], target = 5;
  const cpp = `void combo(vector<int>& a, int rem, int idx, vector<int>& curr, vector<vector<int>>& res) {
    if (rem == 0) { res.push_back(curr); return; }
    if (rem < 0 || idx == (int)a.size()) return;
    for (int i = idx; i < (int)a.size(); i++) {
        curr.push_back(a[i]);
        combo(a, rem - a[i], i, curr, res); // reuse i
        curr.pop_back();
    }
}`;
  const steps = [];
  const res = [], curr = [];
  const nodes = [{ id: "root", label: "rem=5", sublabel: "[]", x: 230, y: 26 }];
  const edges = [];
  const done = new Set(), pruned = new Set();
  let xCursor = 55;
  const stack = [];
  function run(rem, idx, parentId, depth, xEst) {
    const nid = depth === 0 ? "root" : `c_${nodes.length}`;
    if (depth > 0) {
      const x = rem <= 0 ? (xCursor += 66, xCursor - 66) : xEst;
      const y = 26 + depth * 64;
      nodes.push({ id: nid, label: `rem=${rem}`, sublabel: `[${curr}]`, x, y, wide: true });
      edges.push({ from: parentId, to: nid, label: `+${curr[curr.length - 1]}` });
    }
    stack.push({ fn: `combo(rem=${rem}, idx=${idx}, [${curr}])` });
    if (rem === 0) {
      res.push([...curr]);
      done.add(nid);
      steps.push({
        line: 2, vars: { rem, idx, curr: `[${curr}]`, res: res.map(x => `[${x}]`).join(' ') },
        ret: `MATCH [${curr}]`,
        desc: `rem == 0! Valid combination [${curr}] found. Push to res & return.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === nid ? "active" : pruned.has(n.id) ? "pruned" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [{ type: "list", title: "res", items: res.map(x => `[${x}]`) }]
        }
      });
      stack.pop();
      return;
    }
    if (rem < 0) {
      pruned.add(nid);
      steps.push({
        line: 3, vars: { rem, idx, curr: `[${curr}]` },
        ret: "prune (rem < 0)",
        desc: `rem = ${rem} < 0: overshot target, prune branch and backtrack.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === nid ? "pruned" : pruned.has(n.id) ? "pruned" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [{ type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) }]
        }
      });
      stack.pop();
      return;
    }
    for (let i = idx; i < cand.length; i++) {
      curr.push(cand[i]);
      steps.push({
        line: [5, 6], vars: { rem, i, pick: cand[i], nextRem: rem - cand[i], curr: `[${curr}]` },
        desc: `Pick ${cand[i]} (index ${i}, reusable): recurse with rem=${rem - cand[i]}.`,
        state: {
          nodes: nodes.map(n => ({ ...n, state: n.id === nid ? "active" : pruned.has(n.id) ? "pruned" : done.has(n.id) ? "returned" : "normal" })),
          edges: [...edges],
          aux: [{ type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) }]
        }
      });
      run(rem - cand[i], i, nid, depth + 1, 70 + i * 145);
      curr.pop();
    }
    done.add(nid);
    stack.pop();
  }
  run(target, 0, null, 0, 230);
  return {
    title: "Combination Sum", topic: "Recursion",
    complexity: { time: "O(2^T)", space: "O(T)" },
    inputLabel: "candidates = [2, 3, 5], target = 5",
    expectedOutput: "[[2, 3], [5]]",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Bounded Reuse Combinations",
      subtitle: "Loop from idx (not 0) avoids duplicate permutations; pass i to allow reuse",
      nodes: [
        { id: "ent", title: "combo(rem, idx)", subtitle: "Check rem", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "hit", title: "rem == 0", subtitle: "res.push(curr); return", kind: "return", col: 1, row: 0, step: 7 },
        { id: "cut", title: "rem < 0", subtitle: "Prune & return", kind: "warn", col: 1, row: 1, step: 5 },
        { id: "lp", title: "For i = idx..n-1", subtitle: "push a[i]; combo(rem-a[i], i)", kind: "state", col: 1, row: 2, step: 1 },
        { id: "fin", title: "Return Results", subtitle: "[[2,3], [5]]", kind: "return", col: 2, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "ent", to: "hit", label: "rem==0", kind: "true" },
        { from: "ent", to: "cut", label: "rem<0", kind: "false" },
        { from: "ent", to: "lp", label: "rem>0", kind: "recurse" },
        { from: "lp", to: "ent", label: "recurse(i)", kind: "loop" },
        { from: "hit", to: "fin", label: "done", kind: "return" }
      ]
    }
  };
};

// 29. Recursion::N-Queens / Constraint Satisfaction
window.PATTERN_DRYRUNS["Recursion::N-Queens / Constraint Satisfaction"] = function () {
  const N = 4;
  const cpp = `bool isSafe(vector<string>& b, int r, int c, int n) {
    for (int i = 0; i < r; i++) if (b[i][c] == 'Q') return false;
    for (int i = r-1, j = c-1; i>=0 && j>=0; i--, j--) if (b[i][j]=='Q') return false;
    for (int i = r-1, j = c+1; i>=0 && j<n; i--, j++) if (b[i][j]=='Q') return false;
    return true;
}
void solveNQ(vector<string>& b, int r, int n, vector<vector<string>>& res) {
    if (r == n) { res.push_back(b); return; }
    for (int c = 0; c < n; c++) {
        if (isSafe(b, r, c, n)) {
            b[r][c] = 'Q';
            solveNQ(b, r + 1, n, res);
            b[r][c] = '.';
        }
    }
}`;
  const board = Array.from({ length: N }, () => Array(N).fill('.'));
  const steps = [];
  const res = [];
  const snap = (tryCell = null, conflictCell = null) => ({
    arrays: [],
    aux: [
      { type: "board", title: "4x4 Chessboard", grid: board.map(r => [...r]), tryCell, conflictCell },
      { type: "text", title: "Solutions Found", value: `${res.length}` }
    ]
  });
  function safe(r, c) {
    for (let i = 0; i < r; i++) if (board[i][c] === 'Q') return false;
    for (let i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) if (board[i][j] === 'Q') return false;
    for (let i = r - 1, j = c + 1; i >= 0 && j < N; i--, j++) if (board[i][j] === 'Q') return false;
    return true;
  }
  function solve(r) {
    if (res.length >= 1) return; // stop after first valid solution to keep dry run concise & clear
    if (r === N) {
      res.push(board.map(rw => rw.join('')));
      steps.push({
        line: 8, vars: { row: r, solutions: res.length }, ret: "Found valid 4-Queens board!",
        desc: `row == 4: All 4 queens placed safely! Record solution [.Q.., ...Q, Q..., ..Q.].`,
        state: snap()
      });
      return;
    }
    for (let c = 0; c < N; c++) {
      if (res.length >= 1) break;
      const ok = safe(r, c);
      if (ok) {
        board[r][c] = 'Q';
        steps.push({
          line: [10, 11, 12], vars: { row: r, col: c, safe: true },
          cond: { expr: `isSafe(${r}, ${c})`, result: true },
          desc: `Place 'Q' at (${r}, ${c}) — safe! Recurse to row ${r + 1}.`,
          state: snap([r, c], null)
        });
        solve(r + 1);
        if (res.length >= 1) break;
        board[r][c] = '.';
        steps.push({
          line: 13, vars: { row: r, col: c, backtrack: true },
          desc: `Dead end below (${r}, ${c}): backtrack and remove 'Q'.`,
          state: snap(null, [r, c])
        });
      } else {
        steps.push({
          line: 10, vars: { row: r, col: c, safe: false },
          cond: { expr: `isSafe(${r}, ${c})`, result: false },
          desc: `(${r}, ${c}) is attacked by an existing queen → skip.`,
          state: snap(null, [r, c])
        });
      }
    }
  }
  steps.push({ line: 7, vars: { n: 4, row: 0 }, desc: "Start N-Queens search at row 0.", state: snap() });
  solve(0);
  return {
    title: "N-Queens / Constraint Satisfaction", topic: "Recursion",
    complexity: { time: "O(N!)", space: "O(N^2)" },
    inputLabel: "N = 4 (First Valid Configuration)",
    expectedOutput: '[".Q..", "...Q", "Q...", "..Q."]',
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Row-by-Row Constraint Backtracking",
      subtitle: "Place 1 queen per row; prune unsafe columns/diagonals immediately",
      nodes: [
        { id: "r", title: "solveNQ(row)", subtitle: "row == n ?", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "chk", title: "isSafe(row, col)?", subtitle: "col & 2 diagonals free", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "pl", title: "Place Q & Recurse", subtitle: "b[r][c]='Q'; solve(r+1)", kind: "true", col: 2, row: 0, step: 1 },
        { id: "bk", title: "Undo (Backtrack)", subtitle: "b[r][c]='.'", kind: "warn", col: 2, row: 1, step: 7 },
        { id: "ret", title: "Return Solution", subtitle: "row == 4 -> save board", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "r", to: "chk", label: "col=0..3" },
        { from: "chk", to: "pl", label: "safe", kind: "true" },
        { from: "chk", to: "chk", label: "attacked -> next col", kind: "loop" },
        { from: "pl", to: "ret", label: "row==4", kind: "return" },
        { from: "pl", to: "bk", label: "dead end", kind: "false" },
        { from: "bk", to: "chk", label: "next col", kind: "loop" }
      ]
    }
  };
};

// 30. Bit Manipulation::XOR Properties
window.PATTERN_DRYRUNS["Bit Manipulation::XOR Properties"] = function () {
  const arr = [1, 2, 1, 3, 2, 5]; // Two unique numbers: 3 and 5
  const cpp = `vector<int> singleNumberIII(vector<int>& arr) {
    int xr = 0;
    for (int x : arr) xr ^= x;
    int rsb = xr & (-xr); // rightmost set bit
    int a = 0, b = 0;
    for (int x : arr) {
        if (x & rsb) a ^= x;
        else b ^= x;
    }
    return {a, b};
}`;
  const b8 = n => (n & 0xff).toString(2).padStart(8, '0');
  const steps = [];
  let xr = 0;
  for (const x of arr) xr ^= x;
  const rsb = xr & (-xr);
  steps.push({
    line: 3, vars: { xr, bin: b8(xr) },
    desc: `XOR all elements: pairs cancel (1^1=0, 2^2=0), leaving xr = 3 ^ 5 = ${xr} (${b8(xr)}).`,
    state: { op: `xr = 3 ^ 5 = ${xr}`, rows: [{ name: "3", dec: 3, bits: b8(3) }, { name: "5", dec: 5, bits: b8(5) }, { name: "xr (3^5)", dec: xr, bits: b8(xr), highlightBits: [1, 2] }] }
  });
  steps.push({
    line: 4, vars: { xr, rsb, bin: b8(rsb) },
    desc: `Isolate rightmost differing bit: rsb = xr & (-xr) = ${rsb} (${b8(rsb)}) — bit 1 differs between 3 and 5!`,
    state: { op: `rsb = ${xr} & (-${xr}) = ${rsb}`, rows: [{ name: "xr", dec: xr, bits: b8(xr), highlightBits: [1] }, { name: "rsb", dec: rsb, bits: b8(rsb), highlightBits: [1] }] }
  });
  let a = 0, b = 0;
  for (const x of arr) {
    const inA = (x & rsb) !== 0;
    if (inA) a ^= x; else b ^= x;
    steps.push({
      line: inA ? 7 : 8, vars: { x, "x&rsb": x & rsb, a, b },
      cond: { expr: `(${x} & ${rsb}) != 0`, result: inA },
      desc: `${x} (${b8(x)}) has bit 1 = ${inA ? 1 : 0} → XOR into bucket ${inA ? 'a' : 'b'} (a=${a}, b=${b}).`,
      state: {
        op: `Partition by bit 1: a=${a}, b=${b}`,
        rows: [
          { name: `x=${x}`, dec: x, bits: b8(x), highlightBits: [1] },
          { name: "bucket a", dec: a, bits: b8(a) },
          { name: "bucket b", dec: b, bits: b8(b) }
        ]
      }
    });
  }
  steps.push({
    line: 10, vars: { a, b }, ret: `return {${a}, ${b}}`,
    desc: `Duplicates cancelled within each bucket. Unique pair is {${a}, ${b}}!`,
    state: { op: `Return {${a}, ${b}}`, rows: [{ name: "a", dec: a, bits: b8(a), highlightBits: [0, 1] }, { name: "b", dec: b, bits: b8(b), highlightBits: [0, 2] }] }
  });
  return {
    title: "XOR Properties", topic: "Bit Manipulation",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [1, 2, 1, 3, 2, 5] (2 unique elements)",
    expectedOutput: "{3, 5}",
    cpp, vizType: "bits", steps,
    diagram: {
      title: "States & Returns — Split Two Uniques via RSB",
      subtitle: "Rightmost set bit of (a ^ b) separates a and b into distinct buckets",
      nodes: [
        { id: "xall", title: "XOR All", subtitle: "xr = a ^ b = 6", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "rsb", title: "Extract RSB", subtitle: "rsb = xr & (-xr) = 2", kind: "state", col: 1, row: 0.5, step: 1 },
        { id: "b1", title: "Bit Set (x & rsb)", subtitle: "a ^= x -> 3", kind: "true", col: 2, row: 0, step: 3 },
        { id: "b0", title: "Bit Clear", subtitle: "b ^= x -> 5", kind: "state", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return {a, b}", subtitle: "{3, 5}", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "xall", to: "rsb", label: "" },
        { from: "rsb", to: "b1", label: "!= 0", kind: "true" },
        { from: "rsb", to: "b0", label: "== 0", kind: "false" },
        { from: "b1", to: "ret", label: "", kind: "return" },
        { from: "b0", to: "ret", label: "", kind: "return" }
      ]
    }
  };
};

// 31. Bit Manipulation::Bit Masking
window.PATTERN_DRYRUNS["Bit Manipulation::Bit Masking"] = function () {
  let n = 29; // 00011101 -> 4 set bits
  const cpp = `int countSetBits(int n) {
    int count = 0;
    while (n > 0) {
        n = n & (n - 1); // clears lowest set bit
        count++;
    }
    return count;
}`;
  const b8 = v => (v & 0xff).toString(2).padStart(8, '0');
  const steps = [];
  let count = 0;
  steps.push({
    line: 2, vars: { n, bin: b8(n), count },
    desc: `Brian Kernighan's trick: n = ${n} (${b8(n)}). Each iteration clears only the lowest set bit.`,
    state: { op: `Initial n = ${n}`, rows: [{ name: "n", dec: n, bits: b8(n), highlightBits: [0, 2, 3, 4] }] }
  });
  while (n > 0) {
    const prev = n, nMinus1 = n - 1;
    const clearedBit = Math.log2(n & -n);
    n = n & (n - 1);
    count++;
    steps.push({
      line: [4, 5], vars: { prev, "prev-1": nMinus1, n, count },
      cond: { expr: `n > 0 (${prev} > 0)`, result: true },
      desc: `${prev} (${b8(prev)}) & ${nMinus1} (${b8(nMinus1)}) = ${n} (${b8(n)}). Cleared bit ${clearedBit}, count=${count}.`,
      state: {
        op: `n = ${prev} & ${nMinus1} = ${n} (cleared bit ${clearedBit})`,
        rows: [
          { name: "prev n", dec: prev, bits: b8(prev), highlightBits: [clearedBit] },
          { name: "n - 1", dec: nMinus1, bits: b8(nMinus1) },
          { name: "n & (n-1)", dec: n, bits: b8(n) }
        ]
      }
    });
  }
  steps.push({
    line: 7, vars: { n: 0, count }, ret: `return ${count}`,
    desc: `n == 0, loop exits after exact number of set bits (${count} iterations). Return ${count}.`,
    state: { op: `Done: count = ${count}`, rows: [{ name: "n", dec: 0, bits: b8(0) }] }
  });
  return {
    title: "Bit Masking", topic: "Bit Manipulation",
    complexity: { time: "O(popcount(n))", space: "O(1)" },
    inputLabel: "n = 29 (binary 00011101)",
    expectedOutput: "4 set bits",
    cpp, vizType: "bits", steps,
    diagram: {
      title: "States & Returns — Brian Kernighan's Set-Bit Counter",
      subtitle: "n & (n - 1) strips rightmost '1' bit in O(1)",
      nodes: [
        { id: "init", title: "Init count = 0", subtitle: "n = 29 (00011101)", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "n > 0 ?", subtitle: "Any 1-bit left?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "clr", title: "Strip Lowest 1", subtitle: "n = n & (n-1); count++", kind: "state", col: 2, row: 0, step: 1 },
        { id: "ret", title: "Return count", subtitle: "returns 4", kind: "return", col: 2, row: 1, step: -1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "" },
        { from: "chk", to: "clr", label: "true", kind: "true" },
        { from: "clr", to: "chk", label: "loop", kind: "loop" },
        { from: "chk", to: "ret", label: "n == 0", kind: "return" }
      ]
    }
  };
};

// 32. Bit Manipulation::Power of Two / Subset Enum
window.PATTERN_DRYRUNS["Bit Manipulation::Power of Two / Subset Enum"] = function () {
  const arr = ['a', 'b', 'c'];
  const n = arr.length;
  const cpp = `vector<vector<char>> subsetsBitmask(vector<char>& arr) {
    int n = arr.size();
    vector<vector<char>> res;
    for (int mask = 0; mask < (1 << n); mask++) {
        vector<char> sub;
        for (int i = 0; i < n; i++) {
            if (mask & (1 << i)) sub.push_back(arr[i]);
        }
        res.push_back(sub);
    }
    return res;
}`;
  const b3 = m => (m & 7).toString(2).padStart(3, '0');
  const steps = [];
  const res = [];
  steps.push({
    line: 4, vars: { n, totalMasks: 1 << n },
    desc: `Iterate mask from 0 to (1<<3)-1 = 7. Bit i indicates whether arr[i] is included.`,
    state: { op: `mask in [0..7] for ['a','b','c']`, rows: [{ name: "mask", dec: 0, bits: "000" }] }
  });
  for (let mask = 0; mask < (1 << n); mask++) {
    const sub = [];
    const hi = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) { sub.push(arr[i]); hi.push(i); }
    }
    res.push(sub);
    steps.push({
      line: [5, 7, 9], vars: { mask, bits: b3(mask), subset: `[${sub.join(',')}]`, total: res.length },
      desc: `mask=${mask} (${b3(mask)}): pick indices [${hi.join(',')}] → subset [${sub.join(',')}].`,
      state: {
        op: `mask ${b3(mask)} -> [${sub.join(', ')}]`,
        rows: [{ name: "mask (cba)", dec: mask, bits: b3(mask), highlightBits: hi }],
        aux: [{ type: "list", title: "res (subsets)", items: res.map(s => `[${s.join('')}]`) }]
      }
    });
  }
  steps.push({
    line: 11, vars: { count: res.length }, ret: `return 8 subsets`,
    desc: `All 2^3 = 8 bitmasks enumerated!`,
    state: { op: "Complete: 8 subsets", rows: [{ name: "mask", dec: 7, bits: "111", highlightBits: [0, 1, 2] }], aux: [{ type: "list", title: "res", items: res.map(s => `[${s.join('')}]`) }] }
  });
  return {
    title: "Power of Two / Subset Enum", topic: "Bit Manipulation",
    complexity: { time: "O(n * 2^n)", space: "O(1) aux" },
    inputLabel: "arr = ['a', 'b', 'c'] (n = 3)",
    expectedOutput: "8 subsets ([], [a], [b], [a,b], ...)",
    cpp, vizType: "bits", steps,
    diagram: {
      title: "States & Returns — Bitmask Subset Enumeration",
      subtitle: "Each integer mask in [0, 2^n - 1] encodes one subset",
      nodes: [
        { id: "init", title: "Mask Range", subtitle: "mask = 0 .. (1<<n)-1", kind: "start", col: 0, row: 0, step: 0 },
        { id: "bit", title: "Test Bit i", subtitle: "mask & (1 << i)", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "add", title: "Include arr[i]", subtitle: "sub.push_back(arr[i])", kind: "true", col: 2, row: 0, step: 2 },
        { id: "push", title: "Save Subset", subtitle: "res.push_back(sub)", kind: "state", col: 2, row: 1, step: 4 },
        { id: "ret", title: "Return 2^n Subsets", subtitle: "8 subsets", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "bit", label: "for mask" },
        { from: "bit", to: "add", label: "bit == 1", kind: "true" },
        { from: "add", to: "push", label: "i==n" },
        { from: "bit", to: "push", label: "i==n", kind: "normal" },
        { from: "push", to: "init", label: "mask++", kind: "loop" },
        { from: "push", to: "ret", label: "mask==8", kind: "return" }
      ]
    }
  };
};

// 33. Bit Manipulation::Divide Without Division
window.PATTERN_DRYRUNS["Bit Manipulation::Divide Without Division"] = function () {
  let dividend = 43, divisor = 8;
  const cpp = `int dividePos(long long dividend, long long divisor) {
    long long ans = 0;
    for (int i = 5; i >= 0; i--) {
        if ((dividend >> i) >= divisor) {
            ans += (1LL << i);
            dividend -= (divisor << i);
        }
    }
    return (int)ans;
}`;
  const b8 = v => (v & 0xff).toString(2).padStart(8, '0');
  const steps = [];
  let ans = 0;
  steps.push({
    line: 2, vars: { dividend, divisor, ans },
    desc: `Divide ${dividend} by ${divisor} using binary long division (greedy largest power-of-2 multiples).`,
    state: {
      op: `${dividend} / ${divisor}`,
      rows: [{ name: "dividend", dec: dividend, bits: b8(dividend) }, { name: "divisor", dec: divisor, bits: b8(divisor) }]
    }
  });
  for (let i = 5; i >= 0; i--) {
    const shifted = dividend >> i;
    const fits = shifted >= divisor;
    if (fits) {
      ans += (1 << i);
      dividend -= (divisor << i);
    }
    steps.push({
      line: fits ? [4, 5, 6] : 4,
      vars: { i, "dividend>>i": shifted, divisor, fits, ans, rem: dividend },
      cond: { expr: `(dividend >> ${i}) >= ${divisor} (${shifted} >= ${divisor})`, result: fits },
      desc: fits
        ? `2^${i}=${1 << i} fits! Add 1<<${i} to ans (${ans}), subtract ${divisor << i} → rem=${dividend}.`
        : `i=${i}: ${shifted} < ${divisor} (too large), skip.`,
      state: {
        op: fits ? `ans += 2^${i} = ${ans}, rem = ${dividend}` : `skip 2^${i} (${divisor << i} > ${dividend})`,
        rows: [
          { name: "rem", dec: dividend, bits: b8(dividend) },
          { name: "ans", dec: ans, bits: b8(ans), highlightBits: fits ? [i] : [] }
        ]
      }
    });
  }
  steps.push({
    line: 9, vars: { ans, remainder: dividend }, ret: `return ${ans}`,
    desc: `Quotient ans = ${ans} (remainder = ${dividend}, check: ${ans}*${divisor}+${dividend} = 43).`,
    state: { op: `Quotient = ${ans}`, rows: [{ name: "ans", dec: ans, bits: b8(ans), highlightBits: [0, 2] }] }
  });
  return {
    title: "Divide Without Division", topic: "Bit Manipulation",
    complexity: { time: "O(log N)", space: "O(1)" },
    inputLabel: "dividend = 43, divisor = 8",
    expectedOutput: "5",
    cpp, vizType: "bits", steps,
    diagram: {
      title: "States & Returns — Binary Long Division",
      subtitle: "Build quotient bit-by-bit from MSB to LSB",
      nodes: [
        { id: "init", title: "Init ans = 0", subtitle: "dividend=43, divisor=8", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "(divd >> i) >= divs?", subtitle: "Does divisor * 2^i fit?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "sub", title: "Subtract & Add Bit", subtitle: "ans+=1<<i; divd-=divs<<i", kind: "true", col: 2, row: 0, step: 4 },
        { id: "ret", title: "Return Quotient", subtitle: "returns 5", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "i = MSB..0" },
        { from: "chk", to: "sub", label: "fits", kind: "true" },
        { from: "sub", to: "chk", label: "i--", kind: "loop" },
        { from: "chk", to: "chk", label: "skip, i--", kind: "false" },
        { from: "chk", to: "ret", label: "i < 0", kind: "return" }
      ]
    }
  };
};

// 34. Stack & Queues::Monotonic Stack
window.PATTERN_DRYRUNS["Stack & Queues::Monotonic Stack"] = function () {
  const arr = [2, 1, 2, 4, 3];
  const n = arr.length;
  const cpp = `vector<int> nextGreater(vector<int>& arr) {
    int n = arr.size();
    vector<int> nge(n, -1);
    stack<int> st;
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && st.top() <= arr[i]) {
            st.pop();
        }
        nge[i] = st.empty() ? -1 : st.top();
        st.push(arr[i]);
    }
    return nge;
}`;
  const nge = Array(n).fill('?');
  const st = [];
  const steps = [];
  steps.push({
    line: [3, 4], vars: { st: "[]", nge: "[?,?,?,?,?]" },
    desc: "Traverse right-to-left maintaining a strictly decreasing monotonic stack.",
    state: { arrays: [{ name: "arr", cells: [...arr] }, { name: "nge", cells: [...nge] }], aux: [{ type: "stack", title: "stack<int> st", items: [] }] }
  });
  for (let i = n - 1; i >= 0; i--) {
    let popped = [];
    while (st.length && st[st.length - 1] <= arr[i]) {
      popped.push(st.pop());
    }
    if (popped.length) {
      steps.push({
        line: [6, 7], vars: { i, "arr[i]": arr[i], popped: `[${popped}]`, st: `[${st}]` },
        cond: { expr: `st.top() <= ${arr[i]}`, result: true },
        desc: `Pop smaller/equal elements [${popped.join(',')}] <= arr[${i}]=${arr[i]} (dominated, never needed).`,
        state: {
          arrays: [{ name: "arr", cells: [...arr], pointers: { i }, active: [i] }, { name: "nge", cells: [...nge] }],
          aux: [{ type: "stack", title: "stack<int> st", items: [...st] }]
        }
      });
    }
    nge[i] = st.length ? st[st.length - 1] : -1;
    st.push(arr[i]);
    steps.push({
      line: [9, 10], vars: { i, "nge[i]": nge[i], st: `[${st}]` },
      desc: `nge[${i}] = ${nge[i]}. Push ${arr[i]} onto stack.`,
      state: {
        arrays: [{ name: "arr", cells: [...arr], pointers: { i }, active: [i] }, { name: "nge", cells: [...nge], matched: [i] }],
        aux: [{ type: "stack", title: "stack<int> st", items: [...st], hiIdx: st.length - 1 }]
      }
    });
  }
  steps.push({
    line: 12, vars: { nge: `[${nge}]` }, ret: `return [${nge.join(', ')}]`,
    desc: `All Next Greater Elements computed in O(n): [${nge.join(', ')}].`,
    state: { arrays: [{ name: "arr", cells: [...arr] }, { name: "nge", cells: [...nge], matched: [0,1,2,3,4] }] }
  });
  return {
    title: "Monotonic Stack", topic: "Stack & Queues",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "arr = [2, 1, 2, 4, 3]",
    expectedOutput: "[4, 2, 4, -1, -1]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Decreasing Monotonic Stack",
      subtitle: "Each element pushed once & popped at most once → O(n)",
      nodes: [
        { id: "init", title: "Scan Right -> Left", subtitle: "i = n-1 .. 0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pop", title: "Pop <= arr[i]", subtitle: "while !empty && top<=arr[i]", kind: "warn", col: 1, row: 0, step: 2 },
        { id: "ans", title: "Record nge[i]", subtitle: "empty ? -1 : st.top()", kind: "state", col: 2, row: 0, step: 1 },
        { id: "psh", title: "Push arr[i]", subtitle: "st.push(arr[i])", kind: "state", col: 3, row: 0, step: 1 },
        { id: "ret", title: "Return nge", subtitle: "[4, 2, 4, -1, -1]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "pop", label: "next i" },
        { from: "pop", to: "ans", label: "top > arr[i]" },
        { from: "ans", to: "psh", label: "" },
        { from: "psh", to: "pop", label: "i--", kind: "loop" },
        { from: "psh", to: "ret", label: "i < 0", kind: "return" }
      ]
    }
  };
};

// 35. Stack & Queues::Balanced Parentheses
window.PATTERN_DRYRUNS["Stack & Queues::Balanced Parentheses"] = function () {
  const s = "{[()]}";
  const cpp = `bool isValid(string s) {
    stack<char> st;
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '['))
                return false;
        }
    }
    return st.empty();
}`;
  const steps = [];
  const st = [];
  const match = { ')': '(', '}': '{', ']': '[' };
  steps.push({
    line: 2, vars: { st: "[]" },
    desc: `Initialize empty char stack for s = "${s}".`,
    state: { arrays: [{ name: "s", cells: s.split('') }], aux: [{ type: "stack", title: "stack<char> st", items: [] }] }
  });
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '{' || c === '[') {
      st.push(c);
      steps.push({
        line: [5, 6], vars: { i, c, st: `[${st.join('')}]` },
        cond: { expr: `isOpen('${c}')`, result: true },
        desc: `Opening '${c}' → push onto stack.`,
        state: { arrays: [{ name: "s", cells: s.split(''), pointers: { i }, active: [i] }], aux: [{ type: "stack", title: "stack<char> st", items: [...st], hiIdx: st.length - 1 }] }
      });
    } else {
      const t = st.pop();
      steps.push({
        line: [9, 10], vars: { i, c, popped: t, st: `[${st.join('')}]` },
        cond: { expr: `match('${t}', '${c}')`, result: t === match[c] },
        desc: `Closing '${c}' matches stack top '${t}' → pop '${t}'.`,
        state: { arrays: [{ name: "s", cells: s.split(''), pointers: { i }, matched: [i] }], aux: [{ type: "stack", title: "stack<char> st", items: [...st] }] }
      });
    }
  }
  steps.push({
    line: 14, vars: { "st.empty()": true }, ret: "return true",
    desc: `End of string and stack is empty → valid parentheses! Return true.`,
    state: { arrays: [{ name: "s", cells: s.split(''), matched: [0,1,2,3,4,5] }], aux: [{ type: "stack", title: "stack<char> st", items: [] }] }
  });
  return {
    title: "Balanced Parentheses", topic: "Stack & Queues",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: 's = "{[()]}"',
    expectedOutput: "true",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Bracket Matching Stack",
      subtitle: "LIFO order matches innermost open bracket first",
      nodes: [
        { id: "rd", title: "Read c = s[i]", subtitle: "Open or Close?", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "op", title: "Push Open", subtitle: "st.push(c)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "cl", title: "Match Top?", subtitle: "!empty && match(top,c)", kind: "decision", col: 1, row: 1, step: 4 },
        { id: "retF", title: "Return false", subtitle: "Mismatch / unclosed", kind: "warn", col: 2, row: 1, step: 4 },
        { id: "retT", title: "Return st.empty()", subtitle: "returns true", kind: "return", col: 2, row: 0, step: -1 }
      ],
      edges: [
        { from: "rd", to: "op", label: "open", kind: "true" },
        { from: "rd", to: "cl", label: "close", kind: "normal" },
        { from: "op", to: "rd", label: "next i", kind: "loop" },
        { from: "cl", to: "rd", label: "pop & next", kind: "loop" },
        { from: "cl", to: "retF", label: "fail", kind: "false" },
        { from: "rd", to: "retT", label: "end of s", kind: "return" }
      ]
    }
  };
};

// 36. Stack & Queues::Largest Rectangle / Histogram
window.PATTERN_DRYRUNS["Stack & Queues::Largest Rectangle / Histogram"] = function () {
  const h = [2, 1, 5, 6, 2, 3];
  const n = h.length;
  const cpp = `int largestRectangleArea(vector<int>& h) {
    int n = h.size(), maxArea = 0;
    stack<int> st; // increasing heights (indices)
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];
        while (!st.empty() && h[st.top()] >= cur) {
            int height = h[st.top()]; st.pop();
            int w = st.empty() ? i : i - st.top() - 1;
            maxArea = max(maxArea, height * w);
        }
        st.push(i);
    }
    return maxArea;
}`;
  const st = [];
  let maxArea = 0;
  const steps = [];
  steps.push({
    line: [2, 3], vars: { maxArea: 0, st: "[]" },
    desc: "Maintain increasing stack of bar indices. Sentinel 0 at i=n flushes remaining bars.",
    state: { arrays: [{ name: "heights", cells: [...h] }], aux: [{ type: "bars", title: "Histogram", heights: h }, { type: "stack", title: "stack<idx>", items: [] }] }
  });
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? 0 : h[i];
    while (st.length && h[st[st.length - 1]] >= cur) {
      const topIdx = st.pop();
      const height = h[topIdx];
      const w = st.length === 0 ? i : i - st[st.length - 1] - 1;
      const area = height * w;
      maxArea = Math.max(maxArea, area);
      steps.push({
        line: [6, 7, 8, 9], vars: { i, cur, poppedIdx: topIdx, height, w, area, maxArea },
        cond: { expr: `h[top]=${height} >= cur=${cur}`, result: true },
        desc: `Pop bar ${topIdx} (h=${height}): right bound=${i}, left bound=${st.length ? st[st.length - 1] : -1} → w=${w}, area=${area}, maxArea=${maxArea}.`,
        state: {
          arrays: [{ name: "heights", cells: [...h], pointers: i < n ? { i } : {}, active: [topIdx] }],
          aux: [{ type: "bars", title: "Histogram", heights: h, popped: topIdx, active: [...st] }, { type: "stack", title: "stack<idx>", items: [...st] }]
        }
      });
    }
    st.push(i);
    if (i < n) {
      steps.push({
        line: 11, vars: { i, "h[i]": cur, st: `[${st}]`, maxArea },
        desc: `Push index ${i} (height ${cur}) onto increasing stack.`,
        state: {
          arrays: [{ name: "heights", cells: [...h], pointers: { i } }],
          aux: [{ type: "bars", title: "Histogram", heights: h, active: [...st] }, { type: "stack", title: "stack<idx>", items: [...st], hiIdx: st.length - 1 }]
        }
      });
    }
  }
  steps.push({
    line: 13, vars: { maxArea }, ret: `return ${maxArea}`,
    desc: `Sentinel flushed all bars. Largest rectangle area = ${maxArea} (bars 2 & 3: 5 * 2 = 10).`,
    state: { arrays: [{ name: "heights", cells: [...h], matched: [2, 3] }], aux: [{ type: "bars", title: "Histogram", heights: h, active: [2, 3] }] }
  });
  return {
    title: "Largest Rectangle / Histogram", topic: "Stack & Queues",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "heights = [2, 1, 5, 6, 2, 3]",
    expectedOutput: "10 (width 2 x height 5)",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Monotonic Stack Boundaries",
      subtitle: "Popping index p reveals exact left & right smaller boundaries",
      nodes: [
        { id: "i", title: "i = 0 .. n", subtitle: "cur = i==n ? 0 : h[i]", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "h[top] >= cur ?", subtitle: "Right bound found?", kind: "decision", col: 1, row: 0, step: 2 },
        { id: "pop", title: "Pop & Calc Area", subtitle: "w = i - newTop - 1; maxArea", kind: "true", col: 2, row: 0, step: 2 },
        { id: "psh", title: "Push Index i", subtitle: "st.push(i)", kind: "state", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return maxArea", subtitle: "returns 10", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "i", to: "chk", label: "" },
        { from: "chk", to: "pop", label: "true", kind: "true" },
        { from: "pop", to: "chk", label: "while", kind: "loop" },
        { from: "chk", to: "psh", label: "false", kind: "false" },
        { from: "psh", to: "i", label: "i++", kind: "loop" },
        { from: "psh", to: "ret", label: "i == n done", kind: "return" }
      ]
    }
  };
};

// 37. Stack & Queues::Sliding Window Maximum (Deque)
window.PATTERN_DRYRUNS["Stack & Queues::Sliding Window Maximum (Deque)"] = function () {
  const arr = [1, 3, -1, -3, 5, 3, 6, 7], k = 3;
  const cpp = `vector<int> maxSlidingWindow(vector<int>& arr, int k) {
    deque<int> dq; // stores indices, values decreasing
    vector<int> res;
    for (int i = 0; i < (int)arr.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(arr[dq.front()]);
    }
    return res;
}`;
  const dq = [], res = [], steps = [];
  steps.push({
    line: [2, 3], vars: { k, dq: "[]", res: "[]" },
    desc: `Deque stores candidate indices in decreasing order of arr[idx] for window size k=${k}.`,
    state: { arrays: [{ name: "arr", cells: [...arr] }], aux: [{ type: "queue", title: "deque dq (indices)", items: [] }] }
  });
  for (let i = 0; i < arr.length; i++) {
    let stale = false;
    if (dq.length && dq[0] <= i - k) { dq.shift(); stale = true; }
    while (dq.length && arr[dq[dq.length - 1]] <= arr[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(arr[dq[0]]);
    const winStart = Math.max(0, i - k + 1);
    steps.push({
      line: i >= k - 1 ? [5, 6, 7, 8] : [5, 6, 7],
      vars: { i, "arr[i]": arr[i], stalePopped: stale, dq: `[${dq.map(x => `${x}:${arr[x]}`)}]`, res: `[${res}]` },
      desc: `i=${i} (val=${arr[i]}): ${stale ? 'evict stale front, ' : ''}pop <=${arr[i]} from back, push ${i}. ${i >= k - 1 ? `Window max = arr[${dq[0]}] = ${arr[dq[0]]}.` : 'Window warming up.'}`,
      state: {
        arrays: [{ name: "arr", cells: [...arr], pointers: { i }, window: [winStart, i], active: [dq[0]] }],
        aux: [
          { type: "queue", title: "deque (idx:val)", items: dq.map(x => `${x}:${arr[x]}`), hiIdx: 0 },
          { type: "list", title: "res", items: [...res] }
        ]
      }
    });
  }
  steps.push({
    line: 10, vars: { res: `[${res}]` }, ret: `return [${res.join(', ')}]`,
    desc: `Return sliding window maximums: [${res.join(', ')}].`,
    state: { arrays: [{ name: "arr", cells: [...arr] }], aux: [{ type: "list", title: "res", items: [...res] }] }
  });
  return {
    title: "Sliding Window Maximum (Deque)", topic: "Stack & Queues",
    complexity: { time: "O(n)", space: "O(k)" },
    inputLabel: "arr = [1, 3, -1, -3, 5, 3, 6, 7], k = 3",
    expectedOutput: "[3, 3, 5, 5, 6, 7]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Monotonic Decreasing Deque",
      subtitle: "Front always holds max index of current k-window",
      nodes: [
        { id: "st", title: "Evict Stale Front", subtitle: "dq.front() <= i - k", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pb", title: "Pop Smaller Back", subtitle: "arr[back] <= arr[i]", kind: "warn", col: 1, row: 0, step: 1 },
        { id: "push", title: "Push Index i", subtitle: "dq.push_back(i)", kind: "state", col: 2, row: 0, step: 1 },
        { id: "rec", title: "Emit Window Max", subtitle: "if i>=k-1: push front", kind: "true", col: 3, row: 0, step: 3 },
        { id: "ret", title: "Return res", subtitle: "[3, 3, 5, 5, 6, 7]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "st", to: "pb", label: "" },
        { from: "pb", to: "push", label: "" },
        { from: "push", to: "rec", label: "i>=k-1", kind: "true" },
        { from: "rec", to: "st", label: "i++", kind: "loop" },
        { from: "rec", to: "ret", label: "i==n", kind: "return" }
      ]
    }
  };
};

// 38. Stack & Queues::LRU Cache Design
window.PATTERN_DRYRUNS["Stack & Queues::LRU Cache Design"] = function () {
  const cpp = `class LRUCache {
    int cap;
    list<pair<int,int>> dll;
    unordered_map<int, list<pair<int,int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        if (!mp.count(key)) return -1;
        dll.splice(dll.begin(), dll, mp[key]); // move to MRU
        return mp[key]->second;
    }
    void put(int key, int val) {
        if (mp.count(key)) {
            mp[key]->second = val;
            dll.splice(dll.begin(), dll, mp[key]);
            return;
        }
        if ((int)dll.size() == cap) {
            mp.erase(dll.back().first);
            dll.pop_back(); // evict LRU
        }
        dll.push_front({key, val});
        mp[key] = dll.begin();
    }
};`;
  const cap = 2;
  let dll = [];
  const snap = (lastOp, activeKey) => ({
    capacity: cap,
    lastOp,
    dll: dll.map(x => ({ ...x, state: x.key === activeKey ? 'active' : 'normal' })),
    map: dll.map(x => ({ key: x.key, val: x.val, hi: x.key === activeKey }))
  });
  const steps = [];
  steps.push({ line: 6, vars: { cap: 2, size: 0 }, desc: "Initialize LRUCache(capacity = 2) with empty DLL and HashMap.", state: snap("LRUCache(2)", null) });

  dll.unshift({ key: 1, val: 10 });
  steps.push({ line: [22, 23], vars: { op: "put(1,10)", size: 1 }, desc: "put(1, 10): insert (1,10) at MRU front and store iterator in mp[1].", state: snap("put(1, 10)", 1) });

  dll.unshift({ key: 2, val: 20 });
  steps.push({ line: [22, 23], vars: { op: "put(2,20)", size: 2 }, desc: "put(2, 20): insert (2,20) at MRU front. Cache now full [2->1].", state: snap("put(2, 20)", 2) });

  dll = [dll[1], dll[0]];
  steps.push({ line: [8, 9, 10], vars: { op: "get(1)", ret: 10 }, ret: "get(1) -> 10", desc: "get(1): key 1 hit! splice(1,10) to MRU front → order [1->2]. Return 10.", state: snap("get(1) -> returns 10", 1) });

  const evicted = dll.pop();
  dll.unshift({ key: 3, val: 30 });
  steps.push({
    line: [18, 19, 20, 22, 23], vars: { op: "put(3,30)", evicted: evicted.key, size: 2 },
    cond: { expr: "dll.size() == cap (2 == 2)", result: true },
    desc: `put(3, 30): capacity full! Evict LRU key=${evicted.key} from back, insert (3,30) at MRU front.`,
    state: snap("put(3, 30) -> evicted key 2", 3)
  });

  steps.push({ line: 8, vars: { op: "get(2)", ret: -1 }, ret: "get(2) -> -1", desc: "get(2): key 2 was evicted (cache miss) → return -1.", state: snap("get(2) -> -1 (miss)", null) });

  return {
    title: "LRU Cache Design", topic: "Stack & Queues",
    complexity: { time: "O(1) get & put", space: "O(cap)" },
    inputLabel: "cap=2: put(1,10), put(2,20), get(1), put(3,30), get(2)",
    expectedOutput: "get(1)=10, get(2)=-1",
    cpp, vizType: "lru", steps,
    diagram: {
      title: "States & Returns — HashMap + Doubly Linked List",
      subtitle: "O(1) lookup via HashMap, O(1) recency promotion/eviction via DLL",
      nodes: [
        { id: "get", title: "get(key)", subtitle: "mp.count(key)?", kind: "decision", col: 0, row: 0, step: 3 },
        { id: "miss", title: "Return -1", subtitle: "Cache miss", kind: "warn", col: 1, row: 0, step: 5 },
        { id: "hit", title: "Splice to MRU", subtitle: "return mp[key]->val", kind: "return", col: 1, row: 1, step: 3 },
        { id: "put", title: "put(key, val)", subtitle: "Exists or full?", kind: "start", col: 2, row: 0, step: 4 },
        { id: "ev", title: "Evict LRU Back", subtitle: "mp.erase(back); pop_back()", kind: "warn", col: 3, row: 0, step: 4 },
        { id: "ins", title: "Push MRU Front", subtitle: "dll.push_front; mp[k]=begin", kind: "return", col: 3, row: 1, step: 4 }
      ],
      edges: [
        { from: "get", to: "miss", label: "miss", kind: "false" },
        { from: "get", to: "hit", label: "hit", kind: "true" },
        { from: "put", to: "ev", label: "new & full", kind: "false" },
        { from: "ev", to: "ins", label: "" },
        { from: "put", to: "ins", label: "new & space", kind: "true" }
      ]
    }
  };
};

// 39. Sliding Window::Variable-Size Window
window.PATTERN_DRYRUNS["Sliding Window::Variable-Size Window"] = function () {
  const s = "eceba", k = 2;
  const cpp = `int lengthOfLongestSubstringKDistinct(string s, int k) {
    unordered_map<char, int> freq;
    int left = 0, maxLen = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        freq[s[right]]++;
        while ((int)freq.size() > k) {
            freq[s[left]]--;
            if (freq[s[left]] == 0) freq.erase(s[left]);
            left++;
        }
        maxLen = max(maxLen, right - left + 1);
    }
    return maxLen;
}`;
  const freq = new Map(), steps = [];
  let left = 0, maxLen = 0;
  const snapM = (hi) => Array.from(freq.entries()).map(([c, v]) => [c, v, c === hi]);
  steps.push({ line: 3, vars: { left, maxLen, k }, desc: `Find longest substring with at most k=${k} distinct chars.`, state: { arrays: [{ name: "s", cells: s.split('') }] } });
  for (let right = 0; right < s.length; right++) {
    freq.set(s[right], (freq.get(s[right]) || 0) + 1);
    steps.push({
      line: 5, vars: { left, right, "s[r]": s[right], distinct: freq.size, maxLen },
      cond: { expr: `freq.size() > k (${freq.size} > ${k})`, result: freq.size > k },
      desc: `Expand right=${right} ('${s[right]}'): distinct chars = ${freq.size}.`,
      state: { arrays: [{ name: "s", cells: s.split(''), pointers: { left, right }, window: [left, right], active: [right] }], aux: [{ type: "map", title: "freq", entries: snapM(s[right]) }] }
    });
    while (freq.size > k) {
      const lc = s[left];
      freq.set(lc, freq.get(lc) - 1);
      if (freq.get(lc) === 0) freq.delete(lc);
      left++;
      steps.push({
        line: [7, 8, 9], vars: { left, right, removed: lc, distinct: freq.size, maxLen },
        desc: `Too many distinct chars: remove '${lc}', advance left → ${left}.`,
        state: { arrays: [{ name: "s", cells: s.split(''), pointers: { left, right }, window: [left, right] }], aux: [{ type: "map", title: "freq", entries: snapM(null) }] }
      });
    }
    maxLen = Math.max(maxLen, right - left + 1);
    steps.push({
      line: 11, vars: { left, right, win: `"${s.slice(left, right + 1)}"`, maxLen },
      desc: `Valid window "${s.slice(left, right + 1)}" (len ${right - left + 1}). maxLen = ${maxLen}.`,
      state: { arrays: [{ name: "s", cells: s.split(''), pointers: { left, right }, window: [left, right], matched: Array.from({ length: right - left + 1 }, (_, x) => left + x) }], aux: [{ type: "map", title: "freq", entries: snapM(null) }] }
    });
  }
  steps.push({ line: 13, vars: { maxLen }, ret: `return ${maxLen}`, desc: `Return maxLen = ${maxLen} ("ece").`, state: { arrays: [{ name: "s", cells: s.split(''), matched: [0, 1, 2] }] } });
  return {
    title: "Variable-Size Window", topic: "Sliding Window",
    complexity: { time: "O(n)", space: "O(k)" },
    inputLabel: 's = "eceba", k = 2 (at most 2 distinct chars)',
    expectedOutput: '3 ("ece")',
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Variable-Size Window",
      subtitle: "Expand right unconditionally; shrink left until distinct <= k",
      nodes: [
        { id: "init", title: "Init", subtitle: "left=0, maxLen=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "exp", title: "Add s[right]", subtitle: "freq[s[right]]++", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "distinct > k ?", subtitle: "freq.size() > k", kind: "decision", col: 2, row: 0, step: 4 },
        { id: "shk", title: "Shrink Left", subtitle: "dec/erase s[left]; left++", kind: "warn", col: 2, row: 1, step: 5 },
        { id: "upd", title: "Update maxLen", subtitle: "max(maxLen, r-l+1)", kind: "state", col: 3, row: 0, step: 3 },
        { id: "ret", title: "Return maxLen", subtitle: "returns 3", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "exp", label: "right++" },
        { from: "exp", to: "chk", label: "" },
        { from: "chk", to: "shk", label: "true", kind: "false" },
        { from: "shk", to: "chk", label: "while", kind: "loop" },
        { from: "chk", to: "upd", label: "false", kind: "true" },
        { from: "upd", to: "exp", label: "next", kind: "loop" },
        { from: "upd", to: "ret", label: "end", kind: "return" }
      ]
    }
  };
};

// 40. Sliding Window::Fixed-Size Window
window.PATTERN_DRYRUNS["Sliding Window::Fixed-Size Window"] = function () {
  const arr = [2, 1, 5, 1, 3, 2], k = 3;
  const cpp = `int maxSumK(vector<int>& arr, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += arr[i];
    int best = sum;
    for (int i = k; i < (int)arr.size(); i++) {
        sum += arr[i] - arr[i - k];
        best = max(best, sum);
    }
    return best;
}`;
  const steps = [];
  let sum = arr.slice(0, k).reduce((a, b) => a + b, 0);
  let best = sum;
  steps.push({
    line: [3, 4], vars: { k, sum, best },
    desc: `Build initial window [0..${k - 1}] = [${arr.slice(0, k)}]: sum = ${sum}, best = ${best}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], window: [0, k - 1], matched: [0, 1, 2] }] }
  });
  for (let i = k; i < arr.length; i++) {
    const out = arr[i - k], inn = arr[i];
    sum += inn - out;
    best = Math.max(best, sum);
    steps.push({
      line: [6, 7], vars: { i, add: inn, remove: out, sum, best },
      desc: `Slide right: +arr[${i}](${inn}) -arr[${i - k}](${out}) → sum=${sum}, best=${best}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { out: i - k, in: i }, window: [i - k + 1, i], active: [i], swapped: [i - k] }] }
    });
  }
  steps.push({
    line: 9, vars: { best }, ret: `return ${best}`,
    desc: `All windows of size ${k} checked. Maximum sum = ${best}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [2, 3, 4] }] }
  });
  return {
    title: "Fixed-Size Window", topic: "Sliding Window",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [2, 1, 5, 1, 3, 2], k = 3",
    expectedOutput: "9 ([5, 1, 3])",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Fixed k-Window Slide",
      subtitle: "O(1) incremental update: +arr[i] -arr[i-k]",
      nodes: [
        { id: "init", title: "First Window", subtitle: "sum = arr[0..k-1]; best=sum", kind: "start", col: 0, row: 0, step: 0 },
        { id: "sl", title: "Slide +1 Right", subtitle: "sum += arr[i] - arr[i-k]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "upd", title: "Update Best", subtitle: "best = max(best, sum)", kind: "state", col: 2, row: 0, step: 2 },
        { id: "ret", title: "Return best", subtitle: "returns 9", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "sl", label: "i = k..n-1" },
        { from: "sl", to: "upd", label: "" },
        { from: "upd", to: "sl", label: "i++", kind: "loop" },
        { from: "upd", to: "ret", label: "i == n", kind: "return" }
      ]
    }
  };
};

// 41. Sliding Window::Window with HashMap
window.PATTERN_DRYRUNS["Sliding Window::Window with HashMap"] = function () {
  const arr = [1, 2, 1, 3];
  const cpp = `int countUniqueSubarrays(vector<int>& arr) {
    unordered_map<int, int> freq;
    int left = 0, count = 0;
    for (int right = 0; right < (int)arr.size(); right++) {
        freq[arr[right]]++;
        while (freq[arr[right]] > 1) {
            freq[arr[left]]--;
            left++;
        }
        count += (right - left + 1);
    }
    return count;
}`;
  const freq = new Map(), steps = [];
  let left = 0, count = 0;
  const snap = (hi) => Array.from(freq.entries()).filter(([, v]) => v > 0).map(([k, v]) => [k, v, k === hi]);
  steps.push({ line: 3, vars: { left, count }, desc: "Count subarrays with all distinct elements. For valid [left..right], it adds (right-left+1) subarrays.", state: { arrays: [{ name: "arr", cells: [...arr] }] } });
  for (let right = 0; right < arr.length; right++) {
    const val = arr[right];
    freq.set(val, (freq.get(val) || 0) + 1);
    while (freq.get(val) > 1) {
      freq.set(arr[left], freq.get(arr[left]) - 1);
      steps.push({
        line: [6, 7, 8], vars: { left: left + 1, right, dup: val, count },
        cond: { expr: `freq[${val}] > 1`, result: true },
        desc: `Duplicate ${val} at right=${right}: shrink left from ${left} → ${left + 1}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left: left + 1, right }, window: [left + 1, right], swapped: [left] }], aux: [{ type: "map", title: "freq", entries: snap(val) }] }
      });
      left++;
    }
    const add = right - left + 1;
    count += add;
    steps.push({
      line: 10, vars: { left, right, add, count },
      desc: `Window [${left}..${right}] all unique → adds ${add} subarrays ending at ${right}. count=${count}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left, right }, window: [left, right], matched: Array.from({ length: add }, (_, x) => left + x) }], aux: [{ type: "map", title: "freq", entries: snap(val) }] }
    });
  }
  steps.push({ line: 12, vars: { count }, ret: `return ${count}`, desc: `Total unique-element subarrays = ${count}.`, state: { arrays: [{ name: "arr", cells: [...arr] }] } });
  return {
    title: "Window with HashMap", topic: "Sliding Window",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "arr = [1, 2, 1, 3] (count subarrays with distinct elements)",
    expectedOutput: "8",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Distinct-Window Counting",
      subtitle: "Valid window [left..right] contributes (right - left + 1) subarrays",
      nodes: [
        { id: "init", title: "Init", subtitle: "left=0, count=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "add", title: "Add arr[right]", subtitle: "freq[arr[right]]++", kind: "state", col: 1, row: 0, step: 1 },
        { id: "dup", title: "Duplicate > 1 ?", subtitle: "Shrink left until unique", kind: "decision", col: 2, row: 0, step: 3 },
        { id: "cnt", title: "Add Window Count", subtitle: "count += right - left + 1", kind: "true", col: 3, row: 0, step: 1 },
        { id: "ret", title: "Return count", subtitle: "returns 8", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "add", label: "right++" },
        { from: "add", to: "dup", label: "" },
        { from: "dup", to: "dup", label: "shrink left", kind: "loop" },
        { from: "dup", to: "cnt", label: "unique", kind: "true" },
        { from: "cnt", to: "add", label: "next", kind: "loop" },
        { from: "cnt", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 42. Sliding Window::Minimum Window Substring
window.PATTERN_DRYRUNS["Sliding Window::Minimum Window Substring"] = function () {
  const s = "ADOBECODEBANC", t = "ABC";
  const cpp = `string minWindow(string s, string t) {
    unordered_map<char, int> req;
    for (char c : t) req[c]++;
    int have = 0, need = t.size(), left = 0, bestLen = INT_MAX, bestL = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        if (--req[s[right]] >= 0) have++;
        while (have == need) {
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestL = left; }
            if (++req[s[left]] > 0) have--;
            left++;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestL, bestLen);
}`;
  const req = { A: 1, B: 1, C: 1 };
  let have = 0, need = 3, left = 0, bestLen = Infinity, bestL = 0;
  const steps = [];
  const snapR = () => Object.entries(req).filter(([k]) => ['A', 'B', 'C'].includes(k)).map(([k, v]) => [k, v, v <= 0]);
  steps.push({
    line: [3, 4], vars: { need, have, left, bestLen: "INF" },
    desc: `Need t="ABC" (3 chars). req holds remaining deficit per needed character.`,
    state: { arrays: [{ name: "s", cells: s.split('') }], aux: [{ type: "map", title: "req deficit", entries: snapR() }] }
  });
  for (let right = 0; right < s.length; right++) {
    const rc = s[right];
    req[rc] = (req[rc] || 0) - 1;
    if (req[rc] >= 0) {
      have++;
      steps.push({
        line: 6, vars: { left, right, ch: rc, have, need, bestLen: bestLen === Infinity ? "INF" : bestLen },
        desc: `right=${right} ('${rc}'): needed! have → ${have}/${need}.`,
        state: { arrays: [{ name: "s", cells: s.split(''), pointers: { left, right }, window: [left, right], active: [right] }], aux: [{ type: "map", title: "req deficit", entries: snapR() }] }
      });
    }
    while (have === need) {
      const len = right - left + 1;
      if (len < bestLen) { bestLen = len; bestL = left; }
      const lc = s[left];
      req[lc] = (req[lc] || 0) + 1;
      const broke = req[lc] > 0;
      if (broke) have--;
      steps.push({
        line: [8, 9, 10], vars: { left, right, win: `"${s.slice(left, right + 1)}"`, best: `"${s.slice(bestL, bestL + bestLen)}"`, bestLen, have },
        cond: { expr: "have == need (3 == 3)", result: true },
        desc: `Valid window "${s.slice(left, right + 1)}" (len=${len}). Best="${s.slice(bestL, bestL + bestLen)}". Pop '${lc}' & left→${left + 1}${broke ? ' (have drops to 2)' : ''}.`,
        state: { arrays: [{ name: "s", cells: s.split(''), pointers: { left, right }, window: [left, right], matched: Array.from({ length: bestLen }, (_, x) => bestL + x) }], aux: [{ type: "map", title: "req deficit", entries: snapR() }] }
      });
      left++;
    }
  }
  const ansStr = s.slice(bestL, bestL + bestLen);
  steps.push({
    line: 13, vars: { bestL, bestLen, ans: `"${ansStr}"` }, ret: `return "${ansStr}"`,
    desc: `Scan complete. Minimum window substring is "${ansStr}" (length ${bestLen}).`,
    state: { arrays: [{ name: "s", cells: s.split(''), matched: [9, 10, 11, 12] }] }
  });
  return {
    title: "Minimum Window Substring", topic: "Sliding Window",
    complexity: { time: "O(n + m)", space: "O(1)" },
    inputLabel: 's = "ADOBECODEBANC", t = "ABC"',
    expectedOutput: '"BANC"',
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Expand-to-Satisfy, Shrink-to-Minimize",
      subtitle: "Track 'have == need' counter instead of re-scanning frequency map",
      nodes: [
        { id: "init", title: "Seed req[t]", subtitle: "need = t.size(), have = 0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "exp", title: "Expand Right", subtitle: "if(--req[s[r]]>=0) have++", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "have == need ?", subtitle: "All target chars covered?", kind: "decision", col: 2, row: 0, step: 4 },
        { id: "shk", title: "Update & Shrink", subtitle: "save best; left++", kind: "true", col: 2, row: 1, step: 4 },
        { id: "ret", title: "Return substr", subtitle: 'returns "BANC"', kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "exp", label: "r=0..n-1" },
        { from: "exp", to: "chk", label: "" },
        { from: "chk", to: "shk", label: "true", kind: "true" },
        { from: "shk", to: "chk", label: "while valid", kind: "loop" },
        { from: "chk", to: "exp", label: "false", kind: "loop" },
        { from: "chk", to: "ret", label: "r==n", kind: "return" }
      ]
    }
  };
};
