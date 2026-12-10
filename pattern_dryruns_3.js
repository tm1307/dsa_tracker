// ═══════════════════════════════════════════════════════════════
// PATTERN DRY RUNS — PART 3 (Heaps, Greedy, Binary Trees, BST)
// ═══════════════════════════════════════════════════════════════
window.PATTERN_DRYRUNS = window.PATTERN_DRYRUNS || {};

function _heapTreeViz(heap, activeIdx = -1, aux = []) {
  const pos = [
    { x: 220, y: 28 },
    { x: 130, y: 84 }, { x: 310, y: 84 },
    { x: 85, y: 140 }, { x: 175, y: 140 }, { x: 265, y: 140 }, { x: 355, y: 140 }
  ];
  const nodes = heap.slice(0, 7).map((v, i) => ({
    id: `h${i}`, label: String(v), x: pos[i].x, y: pos[i].y,
    state: i === activeIdx ? "active" : i === 0 ? "found" : "normal"
  }));
  const edges = [];
  for (let i = 1; i < nodes.length; i++) {
    edges.push({ from: `h${Math.floor((i - 1) / 2)}`, to: `h${i}` });
  }
  return { nodes, edges, aux };
}

// 43. Heaps::Top-K Elements
window.PATTERN_DRYRUNS["Heaps::Top-K Elements"] = function () {
  const arr = [3, 2, 1, 5, 6, 4], k = 2;
  const cpp = `int findKthLargest(vector<int>& arr, int k) {
    priority_queue<int, vector<int>, greater<int>> minH;
    for (int x : arr) {
        minH.push(x);
        if ((int)minH.size() > k) {
            minH.pop();
        }
    }
    return minH.top();
}`;
  const heap = [];
  const pushH = (v) => {
    heap.push(v);
    let i = heap.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const popH = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heap.length && heap[l] < heap[s]) s = l;
        if (r < heap.length && heap[r] < heap[s]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  const steps = [];
  steps.push({ line: 2, vars: { k, heap: "[]" }, desc: `Use min-heap of max size k=${k}. Top will hold Kth largest element.`, state: { nodes: [{ id: "e", label: "empty", x: 220, y: 40, wide: true }], edges: [], aux: [{ type: "list", title: "arr", items: arr }] } });
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    pushH(x);
    let popped = null;
    const over = heap.length > k;
    if (over) popped = popH();
    steps.push({
      line: over ? [4, 5, 6] : 4,
      vars: { i, x, popped: popped ?? '-', minH: `[${heap}]`, top: heap[0] },
      cond: { expr: `minH.size() > k`, result: over },
      desc: over
        ? `Push ${x}, size exceeded ${k} → pop smallest (${popped}). Min-heap=[${heap}], top=${heap[0]}.`
        : `Push ${x} → min-heap=[${heap}], top=${heap[0]}.`,
      state: _heapTreeViz(heap, 0, [{ type: "list", title: "minHeap array", items: [...heap], hiIdx: 0 }])
    });
  }
  steps.push({
    line: 9, vars: { ans: heap[0] }, ret: `return ${heap[0]}`,
    desc: `All elements processed. minH.top() = ${heap[0]} is the ${k}nd largest element!`,
    state: _heapTreeViz(heap, 0, [{ type: "text", title: "Kth Largest", value: `${heap[0]}` }])
  });
  return {
    title: "Top-K Elements", topic: "Heaps",
    complexity: { time: "O(n log k)", space: "O(k)" },
    inputLabel: "arr = [3, 2, 1, 5, 6, 4], k = 2",
    expectedOutput: "5 (2nd largest)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Size-K Min-Heap",
      subtitle: "Evicting smallest keeps the K largest elements inside the heap",
      nodes: [
        { id: "init", title: "Empty Min-Heap", subtitle: "size limit = k", kind: "start", col: 0, row: 0, step: 0 },
        { id: "psh", title: "Push x", subtitle: "minH.push(x)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "size > k ?", subtitle: "Capacity exceeded?", kind: "decision", col: 2, row: 0, step: 3 },
        { id: "pop", title: "Pop Min", subtitle: "minH.pop() evicts smallest", kind: "warn", col: 2, row: 1, step: 3 },
        { id: "ret", title: "Return minH.top()", subtitle: "returns 5", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "psh", label: "for x" },
        { from: "psh", to: "chk", label: "" },
        { from: "chk", to: "pop", label: "true", kind: "false" },
        { from: "pop", to: "psh", label: "next x", kind: "loop" },
        { from: "chk", to: "psh", label: "false", kind: "loop" },
        { from: "chk", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 44. Heaps::Merge K Sorted Lists
window.PATTERN_DRYRUNS["Heaps::Merge K Sorted Lists"] = function () {
  const lists = [[1, 4, 7], [2, 5], [3, 6]];
  const cpp = `vector<int> mergeKSorted(vector<vector<int>>& lists) {
    using T = tuple<int,int,int>; // {val, listIdx, elemIdx}
    priority_queue<T, vector<T>, greater<T>> pq;
    for (int i = 0; i < (int)lists.size(); i++)
        if (!lists[i].empty()) pq.push({lists[i][0], i, 0});
    vector<int> res;
    while (!pq.empty()) {
        auto [val, li, ei] = pq.top(); pq.pop();
        res.push_back(val);
        if (ei + 1 < (int)lists[li].size())
            pq.push({lists[li][ei + 1], li, ei + 1});
    }
    return res;
}`;
  const pq = [];
  const res = [];
  const steps = [];
  const sortPq = () => pq.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (let i = 0; i < lists.length; i++) pq.push([lists[i][0], i, 0]);
  sortPq();
  steps.push({
    line: [4, 5], vars: { pq: pq.map(x => `${x[0]}(L${x[1]})`).join(','), res: "[]" },
    desc: "Push the head of each of the K=3 sorted lists into the min-heap.",
    state: {
      arrays: lists.map((l, idx) => ({ name: `L${idx}`, cells: [...l], pointers: { head: 0 } })),
      aux: [{ type: "list", title: "minHeap pq", items: pq.map(x => `${x[0]}(L${x[1]})`), hiIdx: 0 }]
    }
  });
  const ptrs = [0, 0, 0];
  while (pq.length) {
    sortPq();
    const [val, li, ei] = pq.shift();
    res.push(val);
    ptrs[li] = ei + 1;
    const hasNext = ei + 1 < lists[li].length;
    if (hasNext) pq.push([lists[li][ei + 1], li, ei + 1]);
    sortPq();
    steps.push({
      line: hasNext ? [8, 9, 11] : [8, 9],
      vars: { popped: `${val}(L${li})`, pushed: hasNext ? `${lists[li][ei + 1]}(L${li})` : "none", res: `[${res}]` },
      desc: `Pop smallest ${val} from L${li} → append to res.${hasNext ? ` Push next element ${lists[li][ei + 1]} from L${li}.` : ` L${li} exhausted.`}`,
      state: {
        arrays: lists.map((l, idx) => ({ name: `L${idx}`, cells: [...l], pointers: ptrs[idx] < l.length ? { nxt: ptrs[idx] } : {}, matched: l.map((_, k) => k).filter(k => k < ptrs[idx]) })),
        aux: [
          { type: "list", title: "minHeap pq", items: pq.map(x => `${x[0]}(L${x[1]})`), hiIdx: 0 },
          { type: "list", title: "merged res", items: [...res] }
        ]
      }
    });
  }
  steps.push({
    line: 13, vars: { res: `[${res}]` }, ret: `return [${res.join(',')}]`,
    desc: `All K lists merged in O(N log K): [${res.join(', ')}].`,
    state: { arrays: [{ name: "merged", cells: [...res], matched: res.map((_, i) => i) }] }
  });
  return {
    title: "Merge K Sorted Lists", topic: "Heaps",
    complexity: { time: "O(N log K)", space: "O(K)" },
    inputLabel: "lists = [[1,4,7], [2,5], [3,6]]",
    expectedOutput: "[1, 2, 3, 4, 5, 6, 7]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — K-Way Min-Heap Merge",
      subtitle: "Heap always holds at most K active heads",
      nodes: [
        { id: "seed", title: "Seed K Heads", subtitle: "Push lists[i][0] for i<K", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pop", title: "Pop Min (val,li,ei)", subtitle: "res.push_back(val)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "nxt", title: "ei+1 < size ?", subtitle: "More in list li?", kind: "decision", col: 2, row: 0, step: 1 },
        { id: "psh", title: "Push Next", subtitle: "pq.push(lists[li][ei+1])", kind: "true", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return res", subtitle: "[1,2,3,4,5,6,7]", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "seed", to: "pop", label: "!pq.empty()" },
        { from: "pop", to: "nxt", label: "" },
        { from: "nxt", to: "psh", label: "true", kind: "true" },
        { from: "psh", to: "pop", label: "loop", kind: "loop" },
        { from: "nxt", to: "pop", label: "false", kind: "loop" },
        { from: "pop", to: "ret", label: "pq empty", kind: "return" }
      ]
    }
  };
};

// 45. Heaps::Running Median
window.PATTERN_DRYRUNS["Heaps::Running Median"] = function () {
  const stream = [5, 15, 1, 3, 8];
  const cpp = `priority_queue<int> maxH; // lower half
priority_queue<int, vector<int>, greater<int>> minH; // upper half
void addNum(int num) {
    maxH.push(num);
    minH.push(maxH.top()); maxH.pop();
    if (minH.size() > maxH.size()) {
        maxH.push(minH.top()); minH.pop();
    }
}
double findMedian() {
    if (maxH.size() > minH.size()) return maxH.top();
    return (maxH.top() + minH.top()) / 2.0;
}`;
  const maxH = [], minH = [], steps = [];
  const med = () => maxH.length > minH.length ? maxH[0] : (maxH[0] + minH[0]) / 2;
  steps.push({
    line: [1, 2], vars: { maxH: "[]", minH: "[]", median: "-" },
    desc: "Invariant: maxH stores smaller half (size >= minH.size()), minH stores larger half.",
    state: { arrays: [{ name: "stream", cells: [...stream] }], aux: [{ type: "list", title: "maxH (lower)", items: [] }, { type: "list", title: "minH (upper)", items: [] }] }
  });
  for (let i = 0; i < stream.length; i++) {
    const num = stream[i];
    maxH.push(num); maxH.sort((a, b) => b - a);
    minH.push(maxH.shift()); minH.sort((a, b) => a - b);
    const rebalanced = minH.length > maxH.length;
    if (rebalanced) {
      maxH.push(minH.shift()); maxH.sort((a, b) => b - a);
    }
    const m = med();
    steps.push({
      line: rebalanced ? [4, 5, 7, 11] : [4, 5, 12],
      vars: { num, maxH: `[${maxH}]`, minH: `[${minH}]`, median: m },
      cond: { expr: "minH.size() > maxH.size()", result: rebalanced },
      desc: `addNum(${num}): route through maxH → minH${rebalanced ? ' → rebalance top back to maxH' : ''}. Median = ${m}.`,
      state: {
        arrays: [{ name: "stream", cells: [...stream], pointers: { i }, matched: Array.from({ length: i + 1 }, (_, k) => k) }],
        aux: [
          { type: "list", title: "maxH (lower half, top=max)", items: [...maxH], hiIdx: 0 },
          { type: "list", title: "minH (upper half, top=min)", items: [...minH], hiIdx: 0 },
          { type: "text", title: "findMedian()", value: String(m) }
        ]
      }
    });
  }
  steps.push({
    line: 11, vars: { median: med() }, ret: `return ${med()}`,
    desc: `Final running median of [1, 3, 5, 8, 15] is ${med()}.`,
    state: {
      arrays: [{ name: "sorted view", cells: [1, 3, 5, 8, 15], matched: [2] }],
      aux: [{ type: "list", title: "maxH", items: [...maxH], hiIdx: 0 }, { type: "list", title: "minH", items: [...minH], hiIdx: 0 }]
    }
  });
  return {
    title: "Running Median", topic: "Heaps",
    complexity: { time: "O(log n) add, O(1) med", space: "O(n)" },
    inputLabel: "stream = [5, 15, 1, 3, 8]",
    expectedOutput: "5, 10, 5, 4, 5",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Two-Heap Balance Invariant",
      subtitle: "maxH.size() is either equal to minH.size() or +1 larger",
      nodes: [
        { id: "in", title: "addNum(num)", subtitle: "maxH.push(num)", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "mv", title: "Transfer Top", subtitle: "minH.push(maxH.top); pop", kind: "state", col: 1, row: 0.5, step: 1 },
        { id: "chk", title: "minH > maxH ?", subtitle: "Size invariant violated?", kind: "decision", col: 2, row: 0.5, step: 1 },
        { id: "bal", title: "Rebalance", subtitle: "maxH.push(minH.top); pop", kind: "warn", col: 2, row: 1.5, step: 1 },
        { id: "ret", title: "findMedian()", subtitle: "odd: maxH.top | even: avg", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "in", to: "mv", label: "" },
        { from: "mv", to: "chk", label: "" },
        { from: "chk", to: "bal", label: "true", kind: "false" },
        { from: "bal", to: "ret", label: "balanced", kind: "return" },
        { from: "chk", to: "ret", label: "false", kind: "true" }
      ]
    }
  };
};

// 46. Heaps::Heap-Based Scheduling
window.PATTERN_DRYRUNS["Heaps::Heap-Based Scheduling"] = function () {
  const ivs = [[0, 30], [5, 10], [15, 20]];
  const cpp = `int minMeetingRooms(vector<vector<int>>& ivs) {
    sort(ivs.begin(), ivs.end());
    priority_queue<int, vector<int>, greater<int>> minEnds;
    for (auto& iv : ivs) {
        if (!minEnds.empty() && minEnds.top() <= iv[0]) {
            minEnds.pop(); // reuse room
        }
        minEnds.push(iv[1]);
    }
    return minEnds.size();
}`;
  const pq = [], steps = [];
  steps.push({
    line: [2, 3], vars: { sorted: "[0,30], [5,10], [15,20]", rooms: 0 },
    desc: "Sort meetings by start time. Min-heap tracks earliest ending time among active rooms.",
    state: { arrays: [{ name: "intervals (sorted)", cells: ivs.map(x => `[${x[0]},${x[1]}]`) }], aux: [{ type: "list", title: "minEnds heap", items: [] }] }
  });
  for (let i = 0; i < ivs.length; i++) {
    const [s, e] = ivs[i];
    const reuse = pq.length > 0 && pq[0] <= s;
    const freed = reuse ? pq.shift() : null;
    pq.push(e); pq.sort((a, b) => a - b);
    steps.push({
      line: reuse ? [5, 6, 8] : [5, 8],
      vars: { meeting: `[${s},${e}]`, earliestEnd: freed ?? (pq[0] === e && pq.length === 1 ? '-' : pq[0]), reuse, rooms: pq.length },
      cond: { expr: `minEnds.top() <= ${s}`, result: reuse },
      desc: reuse
        ? `Meeting [${s},${e}]: room ending at ${freed} <= ${s} is free! Reuse it, push end=${e}. Rooms=${pq.length}.`
        : `Meeting [${s},${e}]: no room free before ${s}. Allocate new room ending at ${e}. Rooms=${pq.length}.`,
      state: {
        arrays: [{ name: "intervals", cells: ivs.map(x => `[${x[0]},${x[1]}]`), pointers: { i }, active: [i] }],
        aux: [{ type: "list", title: "active room end times (minHeap)", items: [...pq], hiIdx: 0 }]
      }
    });
  }
  steps.push({ line: 10, vars: { rooms: pq.length }, ret: `return ${pq.length}`, desc: `Minimum meeting rooms required = ${pq.length}.`, state: { arrays: [{ name: "intervals", cells: ivs.map(x => `[${x[0]},${x[1]}]`), matched: [0, 1, 2] }], aux: [{ type: "list", title: "active rooms", items: [...pq] }] } });
  return {
    title: "Heap-Based Scheduling", topic: "Heaps",
    complexity: { time: "O(n log n)", space: "O(n)" },
    inputLabel: "intervals = [[0,30], [5,10], [15,20]]",
    expectedOutput: "2 rooms",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Min-Heap Room Allocation",
      subtitle: "Compare next start time against earliest active room end time",
      nodes: [
        { id: "srt", title: "Sort by Start", subtitle: "sort(intervals)", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "minEnd <= start ?", subtitle: "Can reuse earliest room?", kind: "decision", col: 1, row: 0, step: 2 },
        { id: "ru", title: "Reuse Room", subtitle: "minEnds.pop()", kind: "true", col: 2, row: 0, step: 3 },
        { id: "psh", title: "Push End Time", subtitle: "minEnds.push(end)", kind: "state", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return heap.size()", subtitle: "returns 2", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "srt", to: "chk", label: "for iv" },
        { from: "chk", to: "ru", label: "true", kind: "true" },
        { from: "ru", to: "psh", label: "" },
        { from: "chk", to: "psh", label: "new room", kind: "false" },
        { from: "psh", to: "chk", label: "next iv", kind: "loop" },
        { from: "psh", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 47. Greedy::Interval Scheduling
window.PATTERN_DRYRUNS["Greedy::Interval Scheduling"] = function () {
  const ivs = [[1, 3], [2, 4], [3, 5], [0, 6], [5, 7]];
  const sorted = [...ivs].sort((a, b) => a[1] - b[1]);
  const cpp = `int maxNonOverlapping(vector<vector<int>>& ivs) {
    sort(ivs.begin(), ivs.end(), [](auto& a, auto& b) { return a[1] < b[1]; });
    int count = 1, end = ivs[0][1];
    for (int i = 1; i < (int)ivs.size(); i++) {
        if (ivs[i][0] >= end) {
            count++;
            end = ivs[i][1];
        }
    }
    return count;
}`;
  const steps = [];
  let count = 1, end = sorted[0][1];
  const picked = [0];
  steps.push({
    line: [2, 3], vars: { count, end, picked: `[${sorted[0]}]` },
    desc: `Sort by end time: ${sorted.map(x => `[${x}]`).join(', ')}. Greedily pick earliest-ending [${sorted[0]}].`,
    state: { arrays: [{ name: "sorted by end", cells: sorted.map(x => `[${x[0]},${x[1]}]`), matched: [0] }] }
  });
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    const ok = s >= end;
    if (ok) { count++; end = e; picked.push(i); }
    steps.push({
      line: ok ? [5, 6, 7] : 5,
      vars: { i, iv: `[${s},${e}]`, prevEnd: ok ? sorted[picked[picked.length - 2]][1] : end, newEnd: end, count },
      cond: { expr: `start >= end (${s} >= ${ok ? sorted[picked[picked.length - 2]][1] : end})`, result: ok },
      desc: ok
        ? `[${s},${e}] does not overlap (start ${s} >= prevEnd) → PICK! count=${count}, end=${end}.`
        : `[${s},${e}] overlaps (start ${s} < ${end}) → skip.`,
      state: { arrays: [{ name: "sorted by end", cells: sorted.map(x => `[${x[0]},${x[1]}]`), pointers: { i }, matched: [...picked], eliminated: ok ? [] : [i] }] }
    });
  }
  steps.push({ line: 10, vars: { count }, ret: `return ${count}`, desc: `Maximum non-overlapping intervals = ${count}.`, state: { arrays: [{ name: "sorted by end", cells: sorted.map(x => `[${x[0]},${x[1]}]`), matched: [...picked] }] } });
  return {
    title: "Interval Scheduling", topic: "Greedy",
    complexity: { time: "O(n log n)", space: "O(1)" },
    inputLabel: "ivs = [[1,3], [2,4], [3,5], [0,6], [5,7]]",
    expectedOutput: "3 ([1,3], [3,5], [5,7])",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Earliest End-Time Greedy",
      subtitle: "Finishing earliest leaves maximum remaining timeline",
      nodes: [
        { id: "s", title: "Sort by End", subtitle: "count=1, end=ivs[0][1]", kind: "start", col: 0, row: 0, step: 0 },
        { id: "c", title: "ivs[i][0] >= end?", subtitle: "Non-overlapping?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "p", title: "Take Interval", subtitle: "count++; end = ivs[i][1]", kind: "true", col: 2, row: 0, step: 2 },
        { id: "ret", title: "Return count", subtitle: "returns 3", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "s", to: "c", label: "i=1..n-1" },
        { from: "c", to: "p", label: "true", kind: "true" },
        { from: "p", to: "c", label: "next i", kind: "loop" },
        { from: "c", to: "c", label: "overlap: skip", kind: "false" },
        { from: "c", to: "ret", label: "i==n", kind: "return" }
      ]
    }
  };
};

// 48. Greedy::Jump Game
window.PATTERN_DRYRUNS["Greedy::Jump Game"] = function () {
  const arr = [2, 3, 1, 1, 4];
  const cpp = `bool canJump(vector<int>& arr) {
    int farthest = 0;
    for (int i = 0; i < (int)arr.size(); i++) {
        if (i > farthest) return false;
        farthest = max(farthest, i + arr[i]);
        if (farthest >= (int)arr.size() - 1) return true;
    }
    return true;
}`;
  const steps = [];
  let farthest = 0;
  steps.push({ line: 2, vars: { farthest: 0, targetIdx: arr.length - 1 }, desc: `Goal: reach index ${arr.length - 1}. Initialize farthest = 0.`, state: { arrays: [{ name: "arr (max jump)", cells: [...arr] }] } });
  for (let i = 0; i < arr.length; i++) {
    if (i > farthest) break;
    farthest = Math.max(farthest, i + arr[i]);
    const reached = farthest >= arr.length - 1;
    steps.push({
      line: reached ? [5, 6] : 5,
      vars: { i, "arr[i]": arr[i], "i+arr[i]": i + arr[i], farthest },
      cond: { expr: `farthest >= n-1 (${farthest} >= ${arr.length - 1})`, result: reached },
      ret: reached ? "return true" : null,
      desc: reached
        ? `At i=${i}: farthest = max(..., ${i}+${arr[i]}) = ${farthest} >= ${arr.length - 1} → end is reachable! Return true.`
        : `At i=${i}: reachable! Update farthest = max(..., ${i}+${arr[i]}) = ${farthest}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { i }, window: [0, Math.min(arr.length - 1, farthest)], matched: reached ? [0, 1, 2, 3, 4] : [i] }] }
    });
    if (reached) break;
  }
  return {
    title: "Jump Game", topic: "Greedy",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [2, 3, 1, 1, 4]",
    expectedOutput: "true",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Reachability Envelope",
      subtitle: "Track farthest reachable index at every step",
      nodes: [
        { id: "init", title: "Init", subtitle: "farthest = 0", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "gap", title: "i > farthest ?", subtitle: "Stranded before i?", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "retF", title: "Return false", subtitle: "Unreachable gap", kind: "warn", col: 2, row: 0, step: 1 },
        { id: "upd", title: "Extend Reach", subtitle: "farthest = max(..., i+arr[i])", kind: "state", col: 2, row: 1, step: 1 },
        { id: "retT", title: "Return true", subtitle: "farthest >= n-1", kind: "return", col: 3, row: 1, step: -1 }
      ],
      edges: [
        { from: "init", to: "gap", label: "i=0..n-1" },
        { from: "gap", to: "retF", label: "true", kind: "false" },
        { from: "gap", to: "upd", label: "false", kind: "true" },
        { from: "upd", to: "retT", label: ">= n-1", kind: "return" },
        { from: "upd", to: "gap", label: "next i", kind: "loop" }
      ]
    }
  };
};

// 49. Greedy::Assign / Matching
window.PATTERN_DRYRUNS["Greedy::Assign / Matching"] = function () {
  const g = [1, 2, 3], s = [1, 1, 3];
  const cpp = `int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());
    int i = 0, j = 0;
    while (i < (int)g.size() && j < (int)s.size()) {
        if (s[j] >= g[i]) i++;
        j++;
    }
    return i;
}`;
  const steps = [];
  let i = 0, j = 0;
  steps.push({
    line: [2, 3, 4], vars: { i, j, satisfied: 0 },
    desc: "Sort greed factors g=[1,2,3] and cookies s=[1,1,3]. Match smallest valid cookie to smallest child.",
    state: { arrays: [{ name: "children g", cells: [...g], pointers: { i: 0 } }, { name: "cookies s", cells: [...s], pointers: { j: 0 } }] }
  });
  while (i < g.length && j < s.length) {
    const ok = s[j] >= g[i];
    steps.push({
      line: ok ? [6, 7] : 7,
      vars: { i, j, "g[i]": g[i], "s[j]": s[j], match: ok },
      cond: { expr: `s[j] >= g[i] (${s[j]} >= ${g[i]})`, result: ok },
      desc: ok
        ? `Cookie s[${j}]=${s[j]} satisfies child g[${i}]=${g[i]}! Advance both i→${i + 1}, j→${j + 1}.`
        : `Cookie s[${j}]=${s[j]} < g[${i}]=${g[i]} (too small). Discard cookie, j→${j + 1}.`,
      state: {
        arrays: [
          { name: "children g", cells: [...g], pointers: { i }, matched: Array.from({ length: i }, (_, k) => k), active: ok ? [i] : [] },
          { name: "cookies s", cells: [...s], pointers: { j }, active: [j], eliminated: ok ? [] : [j] }
        ]
      }
    });
    if (ok) i++;
    j++;
  }
  steps.push({ line: 9, vars: { i }, ret: `return ${i}`, desc: `Cookies exhausted. Total content children = ${i}.`, state: { arrays: [{ name: "children g", cells: [...g], matched: [0, 1] }, { name: "cookies s", cells: [...s] }] } });
  return {
    title: "Assign / Matching", topic: "Greedy",
    complexity: { time: "O(n log n + m log m)", space: "O(1)" },
    inputLabel: "greed g = [1, 2, 3], cookies s = [1, 1, 3]",
    expectedOutput: "2 content children",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Sorted Two-Pointer Matching",
      subtitle: "Give smallest sufficient cookie to least-greedy child",
      nodes: [
        { id: "srt", title: "Sort g & s", subtitle: "i=0, j=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "cmp", title: "s[j] >= g[i] ?", subtitle: "Cookie satisfies child?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "ok", title: "Match & i++", subtitle: "i++; j++", kind: "true", col: 2, row: 0, step: 1 },
        { id: "sk", title: "Skip Cookie", subtitle: "j++ (try bigger cookie)", kind: "warn", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return i", subtitle: "returns 2", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "srt", to: "cmp", label: "i<m && j<n" },
        { from: "cmp", to: "ok", label: "true", kind: "true" },
        { from: "cmp", to: "sk", label: "false", kind: "false" },
        { from: "ok", to: "cmp", label: "next", kind: "loop" },
        { from: "sk", to: "cmp", label: "next", kind: "loop" },
        { from: "cmp", to: "ret", label: "end", kind: "return" }
      ]
    }
  };
};

// 50. Greedy::Fractional Knapsack
window.PATTERN_DRYRUNS["Greedy::Fractional Knapsack"] = function () {
  // Already sorted by value/weight desc: (val=60,wt=10,r=6), (100,20,r=5), (120,30,r=4)
  const items = [{ v: 60, w: 10, r: 6 }, { v: 100, w: 20, r: 5 }, { v: 120, w: 30, r: 4 }];
  const W = 50;
  const cpp = `double fractionalKnapsack(int W, vector<Item>& items) {
    sort(items.begin(), items.end(), [](Item& a, Item& b) {
        return (double)a.val / a.wt > (double)b.val / b.wt;
    });
    double total = 0.0, rem = W;
    for (auto& it : items) {
        if (it.wt <= rem) {
            total += it.val;
            rem -= it.wt;
        } else {
            total += it.val * (rem / it.wt);
            break;
        }
    }
    return total;
}`;
  const steps = [];
  let total = 0, rem = W;
  steps.push({
    line: [2, 5], vars: { W, rem, total },
    desc: `Sort by val/wt descending: [(60,10, r=6), (100,20, r=5), (120,30, r=4)].`,
    state: { arrays: [{ name: "items (val/wt)", cells: items.map(x => `v:${x.v}/w:${x.w}`), labels: items.map(x => `r=${x.r}`) }] }
  });
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.w <= rem) {
      total += it.v; rem -= it.w;
      steps.push({
        line: [7, 8, 9], vars: { i, val: it.v, wt: it.w, rem, total },
        cond: { expr: `wt <= rem (${it.w} <= ${rem + it.w})`, result: true },
        desc: `Take full item ${i} (wt=${it.w}): total += ${it.v} → ${total}, rem = ${rem}.`,
        state: { arrays: [{ name: "items", cells: items.map(x => `v:${x.v}/w:${x.w}`), pointers: { i }, matched: Array.from({ length: i + 1 }, (_, k) => k) }] }
      });
    } else {
      const frac = rem / it.w;
      const gain = it.v * frac;
      total += gain;
      steps.push({
        line: [11, 12], vars: { i, val: it.v, wt: it.w, rem, frac: frac.toFixed(2), gain, total },
        cond: { expr: `wt <= rem (${it.w} <= ${rem})`, result: false },
        desc: `Only rem=${rem} capacity left! Take ${rem}/${it.w} (${(frac * 100).toFixed(1)}%) of item ${i}: +${gain} → total=${total}, break.`,
        state: { arrays: [{ name: "items", cells: items.map(x => `v:${x.v}/w:${x.w}`), pointers: { i }, swapped: [i] }] }
      });
      break;
    }
  }
  steps.push({ line: 15, vars: { total }, ret: `return ${total}`, desc: `Maximum knapsack value = ${total}.`, state: { arrays: [{ name: "items", cells: items.map(x => `v:${x.v}/w:${x.w}`), matched: [0, 1, 2] }] } });
  return {
    title: "Fractional Knapsack", topic: "Greedy",
    complexity: { time: "O(n log n)", space: "O(1)" },
    inputLabel: "W = 50, items = [(60,10), (100,20), (120,30)]",
    expectedOutput: "240",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Value/Weight Ratio Greedy",
      subtitle: "Highest density item first; fractionally fill last remaining capacity",
      nodes: [
        { id: "s", title: "Sort val/wt Desc", subtitle: "rem = W, total = 0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "c", title: "wt <= rem ?", subtitle: "Fits whole item?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "w", title: "Take Whole", subtitle: "total+=val; rem-=wt", kind: "true", col: 2, row: 0, step: 1 },
        { id: "f", title: "Take Fraction", subtitle: "total+=val*(rem/wt); break", kind: "warn", col: 2, row: 1, step: 3 },
        { id: "ret", title: "Return total", subtitle: "returns 240", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "s", to: "c", label: "for item" },
        { from: "c", to: "w", label: "true", kind: "true" },
        { from: "w", to: "c", label: "next item", kind: "loop" },
        { from: "c", to: "f", label: "false", kind: "false" },
        { from: "f", to: "ret", label: "break", kind: "return" }
      ]
    }
  };
};

// Shared 5-node tree helper for Binary Tree patterns:
//       1
//      / \
//     2   3
//    / \
//   4   5
function _bt5(states = {}, sublabels = {}) {
  const coords = {
    1: { x: 230, y: 30 },
    2: { x: 140, y: 92 }, 3: { x: 320, y: 92 },
    4: { x: 90, y: 156 }, 5: { x: 190, y: 156 }
  };
  const nodes = [1, 2, 3, 4, 5].map(id => ({
    id: String(id), label: String(id), x: coords[id].x, y: coords[id].y,
    state: states[id] || "normal", sublabel: sublabels[id] || ""
  }));
  const edges = [
    { from: "1", to: "2", label: "L" },
    { from: "1", to: "3", label: "R" },
    { from: "2", to: "4", label: "L" },
    { from: "2", to: "5", label: "R" }
  ];
  return { nodes, edges };
}

// 51. Binary Trees::DFS Traversals
window.PATTERN_DRYRUNS["Binary Trees::DFS Traversals"] = function () {
  const cpp = `void inorder(Node* root, vector<int>& out) {
    if (!root) return;
    inorder(root->left, out);
    out.push_back(root->val);
    inorder(root->right, out);
}`;
  const tree = { 1: [2, 3], 2: [4, 5], 3: [null, null], 4: [null, null], 5: [null, null] };
  const steps = [], out = [], stack = [];
  const visited = new Set();
  const snap = (act, desc, line, ret = null) => {
    const st = {};
    [1, 2, 3, 4, 5].forEach(id => { st[id] = id === act ? "active" : visited.has(id) ? "visited" : "normal"; });
    const base = _bt5(st);
    return {
      line, vars: { node: act ?? "null", out: `[${out}]` }, ret, desc,
      state: { ...base, aux: [{ type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) }, { type: "list", title: "inorder out", items: [...out] }] }
    };
  };
  function dfs(u) {
    if (!u) {
      steps.push(snap(null, "Reached nullptr → return immediately.", 2, "return"));
      return;
    }
    stack.push({ fn: `inorder(${u})` });
    steps.push(snap(u, `Enter inorder(${u}): first recurse left.`, 3));
    dfs(tree[u][0]);
    out.push(u); visited.add(u);
    steps.push(snap(u, `Left subtree of ${u} done. Visit ${u} → out=[${out}]. Now recurse right.`, [4, 5]));
    dfs(tree[u][1]);
    stack.pop();
  }
  dfs(1);
  steps.push({ line: 6, vars: { out: `[${out}]` }, ret: `out = [${out.join(',')}]`, desc: `Inorder (L -> Root -> R) complete: [${out.join(', ')}].`, state: { ..._bt5({ 1: "visited", 2: "visited", 3: "visited", 4: "visited", 5: "visited" }), aux: [{ type: "list", title: "inorder out", items: [...out] }] } });
  return {
    title: "DFS Traversals", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "root = [1, 2, 3, 4, 5] (Inorder DFS)",
    expectedOutput: "[4, 2, 5, 1, 3]",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Inorder DFS (L -> Root -> R)",
      subtitle: "Null nodes return immediately; visit happens between left & right calls",
      nodes: [
        { id: "ent", title: "inorder(root)", subtitle: "!root -> return", kind: "start", col: 0, row: 0, step: 0 },
        { id: "l", title: "Recurse Left", subtitle: "inorder(root->left)", kind: "state", col: 1, row: 0, step: 1 },
        { id: "v", title: "Visit Node", subtitle: "out.push_back(val)", kind: "true", col: 2, row: 0, step: 3 },
        { id: "r", title: "Recurse Right", subtitle: "inorder(root->right)", kind: "state", col: 3, row: 0, step: 5 },
        { id: "ret", title: "Return to Parent", subtitle: "[4, 2, 5, 1, 3]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "ent", to: "l", label: "non-null" },
        { from: "l", to: "v", label: "left returns", kind: "return" },
        { from: "v", to: "r", label: "" },
        { from: "r", to: "ret", label: "right returns", kind: "return" }
      ]
    }
  };
};

// 52. Binary Trees::BFS / Level Order
window.PATTERN_DRYRUNS["Binary Trees::BFS / Level Order"] = function () {
  const cpp = `vector<vector<int>> levelOrder(Node* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        for (int i = 0; i < sz; i++) {
            Node* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(level);
    }
    return res;
}`;
  const tree = { 1: [2, 3], 2: [4, 5], 3: [], 4: [], 5: [] };
  const q = [1], res = [], done = new Set(), steps = [];
  const snap = (act, lvl) => {
    const st = {};
    [1, 2, 3, 4, 5].forEach(id => { st[id] = id === act ? "active" : done.has(id) ? "visited" : "normal"; });
    return { ..._bt5(st), aux: [{ type: "queue", title: "queue q", items: [...q] }, { type: "list", title: "res levels", items: res.map(l => `[${l}]`) }] };
  };
  steps.push({ line: 4, vars: { q: "[1]", res: "[]" }, desc: "Seed queue with root (1).", state: snap(null, []) });
  while (q.length) {
    const sz = q.length, level = [];
    steps.push({ line: [6, 7], vars: { sz, q: `[${q}]` }, desc: `Start new level of size sz=${sz}.`, state: snap(null, level) });
    for (let i = 0; i < sz; i++) {
      const u = q.shift();
      level.push(u); done.add(u);
      for (const c of tree[u]) q.push(c);
      steps.push({ line: [9, 10, 11, 12], vars: { popped: u, level: `[${level}]`, q: `[${q}]` }, desc: `Pop ${u}, push children [${tree[u].join(',') || 'none'}]. level=[${level}].`, state: snap(u, level) });
    }
    res.push(level);
    steps.push({ line: 14, vars: { level: `[${level}]`, res: res.map(l => `[${l}]`).join(' ') }, desc: `Level complete → res.push([${level}]).`, state: snap(null, level) });
  }
  steps.push({ line: 16, vars: { res: "[[1],[2,3],[4,5]]" }, ret: "return [[1],[2,3],[4,5]]", desc: "Queue empty. Return level-order traversal.", state: snap(null, []) });
  return {
    title: "BFS / Level Order", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "root = [1, 2, 3, 4, 5]",
    expectedOutput: "[[1], [2, 3], [4, 5]]",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Level-Size Snapshot BFS",
      subtitle: "Freeze sz = q.size() at start of each level",
      nodes: [
        { id: "init", title: "Seed Queue", subtitle: "q.push(root)", kind: "start", col: 0, row: 0, step: 0 },
        { id: "snap", title: "Snapshot sz", subtitle: "sz = q.size()", kind: "state", col: 1, row: 0, step: 1 },
        { id: "loop", title: "Pop sz Nodes", subtitle: "push children to q", kind: "state", col: 2, row: 0, step: 2 },
        { id: "emit", title: "Save Level", subtitle: "res.push_back(level)", kind: "true", col: 3, row: 0, step: 4 },
        { id: "ret", title: "Return res", subtitle: "[[1],[2,3],[4,5]]", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "snap", label: "!q.empty()" },
        { from: "snap", to: "loop", label: "i=0..sz-1" },
        { from: "loop", to: "emit", label: "level done" },
        { from: "emit", to: "snap", label: "next level", kind: "loop" },
        { from: "emit", to: "ret", label: "q empty", kind: "return" }
      ]
    }
  };
};

// 53. Binary Trees::Height & Diameter
window.PATTERN_DRYRUNS["Binary Trees::Height & Diameter"] = function () {
  const cpp = `int diameter = 0;
int height(Node* root) {
    if (!root) return 0;
    int lh = height(root->left);
    int rh = height(root->right);
    diameter = max(diameter, lh + rh);
    return 1 + max(lh, rh);
}`;
  const tree = { 1: [2, 3], 2: [4, 5], 3: [null, null], 4: [null, null], 5: [null, null] };
  const steps = [], subs = {}, retSet = new Set(), stack = [];
  let diam = 0;
  const snap = (act, desc, line, ret = null) => {
    const st = {};
    [1, 2, 3, 4, 5].forEach(id => { st[id] = id === act ? "active" : retSet.has(id) ? "returned" : "normal"; });
    return {
      line, vars: { node: act ?? "null", diameter: diam }, ret, desc,
      state: { ..._bt5(st, subs), aux: [{ type: "callstack", title: "Call Stack", frames: stack.map(f => ({ ...f })) }] }
    };
  };
  function h(u) {
    if (!u) return 0;
    stack.push({ fn: `height(${u})` });
    steps.push(snap(u, `Call height(${u}): compute left & right heights first.`, [4, 5]));
    const lh = h(tree[u][0]);
    const rh = h(tree[u][1]);
    diam = Math.max(diam, lh + rh);
    const myH = 1 + Math.max(lh, rh);
    subs[u] = `lh=${lh},rh=${rh}→ret ${myH}`;
    retSet.add(u);
    stack[stack.length - 1].ret = `ret ${myH}`;
    steps.push(snap(u, `Node ${u}: lh=${lh}, rh=${rh} → diameter=max(${diam},${lh + rh})=${diam}, return ${myH}.`, [6, 7], `height(${u}) -> ${myH}`));
    stack.pop();
    return myH;
  }
  const rootH = h(1);
  steps.push({ line: 7, vars: { rootHeight: rootH, diameter: diam }, ret: `height=3, diameter=3`, desc: `Finished! Tree height = ${rootH}, Diameter = ${diam} edges (4→2→1→3).`, state: _bt5({ 1: "returned", 2: "returned", 3: "returned", 4: "returned", 5: "returned" }, subs) });
  return {
    title: "Height & Diameter", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "root = [1, 2, 3, 4, 5]",
    expectedOutput: "height = 3, diameter = 3",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Post-Order Height & Diameter",
      subtitle: "Each node returns height (1+max(lh,rh)) while updating global diameter (lh+rh)",
      nodes: [
        { id: "n4", title: "height(4)", subtitle: "lh=0, rh=0 -> ret 1", kind: "base", col: 0, row: 2, step: 2 },
        { id: "n5", title: "height(5)", subtitle: "lh=0, rh=0 -> ret 1", kind: "base", col: 1, row: 2, step: 4 },
        { id: "n2", title: "height(2)", subtitle: "lh=1, rh=1; d=2 -> ret 2", kind: "state", col: 0.5, row: 1, step: 5 },
        { id: "n3", title: "height(3)", subtitle: "lh=0, rh=0 -> ret 1", kind: "base", col: 2, row: 1, step: 7 },
        { id: "n1", title: "height(1)", subtitle: "lh=2, rh=1; d=3 -> ret 3", kind: "return", col: 1.2, row: 0, step: -1 }
      ],
      edges: [
        { from: "n1", to: "n2", label: "ret 2", kind: "return" },
        { from: "n1", to: "n3", label: "ret 1", kind: "return" },
        { from: "n2", to: "n4", label: "ret 1", kind: "return" },
        { from: "n2", to: "n5", label: "ret 1", kind: "return" }
      ]
    }
  };
};

// 54. Binary Trees::Symmetric / Mirror Check
window.PATTERN_DRYRUNS["Binary Trees::Symmetric / Mirror Check"] = function () {
  // Tree: 1 -> (2, 2), left 2 -> (3, 4), right 2 -> (4, 3)
  const cpp = `bool isMirror(Node* a, Node* b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a->val == b->val
        && isMirror(a->left, b->right)
        && isMirror(a->right, b->left);
}`;
  const coords = {
    r: { x: 220, y: 28, lbl: "1" },
    l: { x: 130, y: 84, lbl: "2" }, ri: { x: 310, y: 84, lbl: "2" },
    ll: { x: 80, y: 144, lbl: "3" }, lr: { x: 175, y: 144, lbl: "4" },
    rl: { x: 265, y: 144, lbl: "4" }, rr: { x: 360, y: 144, lbl: "3" }
  };
  const baseEdges = [
    { from: "r", to: "l" }, { from: "r", to: "ri" },
    { from: "l", to: "ll" }, { from: "l", to: "lr" },
    { from: "ri", to: "rl" }, { from: "ri", to: "rr" }
  ];
  const mk = (actPair, okSet) => ({
    nodes: Object.entries(coords).map(([id, c]) => ({
      id, label: c.lbl, x: c.x, y: c.y,
      state: actPair.includes(id) ? "active" : okSet.includes(id) ? "returned" : "normal"
    })),
    edges: baseEdges
  });
  const steps = [
    { line: 1, vars: { a: "L(2)", b: "R(2)" }, desc: "Check isMirror(root->left=2, root->right=2).", state: mk(["l", "ri"], []) },
    { line: [4, 5], vars: { "a->val": 2, "b->val": 2 }, cond: { expr: "2 == 2", result: true }, desc: "Values match (2==2). Recurse outer pair: isMirror(a->left=3, b->right=3).", state: mk(["ll", "rr"], []) },
    { line: [2, 4], vars: { a: "3", b: "3" }, ret: "outer pair -> true", desc: "Outer pair (3, 3) matches and both have null children → returns true.", state: mk([], ["ll", "rr"]) },
    { line: 6, vars: { a: "4", b: "4" }, cond: { expr: "4 == 4", result: true }, ret: "inner pair -> true", desc: "Recurse inner pair: isMirror(a->right=4, b->left=4) → returns true.", state: mk(["lr", "rl"], ["ll", "rr"]) },
    { line: 4, vars: { result: true }, ret: "return true", desc: "Both outer and inner subtrees mirror each other → isMirror(2, 2) returns true!", state: mk([], ["r", "l", "ri", "ll", "lr", "rl", "rr"]) }
  ];
  return {
    title: "Symmetric / Mirror Check", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "root = [1, 2, 2, 3, 4, 4, 3]",
    expectedOutput: "true",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Cross-Child Mirror Recursion",
      subtitle: "Compare outer (a->left, b->right) AND inner (a->right, b->left)",
      nodes: [
        { id: "m2", title: "isMirror(2, 2)", subtitle: "2==2 -> ret true", kind: "return", col: 1, row: 0, step: 0 },
        { id: "out", title: "isMirror(3, 3)", subtitle: "a->L vs b->R -> true", kind: "true", col: 0, row: 1, step: 1 },
        { id: "in", title: "isMirror(4, 4)", subtitle: "a->R vs b->L -> true", kind: "true", col: 2, row: 1, step: 3 }
      ],
      edges: [
        { from: "m2", to: "out", label: "ret true", kind: "return" },
        { from: "m2", to: "in", label: "ret true", kind: "return" }
      ]
    }
  };
};

// 55. Binary Trees::Lowest Common Ancestor
window.PATTERN_DRYRUNS["Binary Trees::Lowest Common Ancestor"] = function () {
  // Tree 1 -> (2,3), 2 -> (4,5). Find LCA(4, 3) -> 1
  const cpp = `Node* lca(Node* root, Node* p, Node* q) {
    if (!root || root == p || root == q) return root;
    Node* L = lca(root->left, p, q);
    Node* R = lca(root->right, p, q);
    if (L && R) return root;
    return L ? L : R;
}`;
  const tree = { 1: [2, 3], 2: [4, 5], 3: [null, null], 4: [null, null], 5: [null, null] };
  const p = 4, q = 3, steps = [], subs = {}, retSet = new Set();
  const snap = (act, desc, line, ret = null) => {
    const st = {};
    [1, 2, 3, 4, 5].forEach(id => { st[id] = id === act ? "active" : retSet.has(id) ? "returned" : "normal"; });
    return { line, vars: { root: act ?? "null", p, q }, ret, desc, state: _bt5(st, subs) };
  };
  function run(u) {
    if (!u) return null;
    if (u === p || u === q) {
      subs[u] = `match→ret ${u}`; retSet.add(u);
      steps.push(snap(u, `root==${u} matches ${u === p ? 'p' : 'q'}! Return Node(${u}) immediately.`, 2, `return ${u}`));
      return u;
    }
    steps.push(snap(u, `At Node(${u}): search left and right subtrees for p=${p}, q=${q}.`, [3, 4]));
    const L = run(tree[u][0]);
    const R = run(tree[u][1]);
    if (L && R) {
      subs[u] = `L=${L},R=${R}→LCA!`; retSet.add(u);
      steps.push(snap(u, `Node(${u}): L=${L} and R=${R} both non-null → Node(${u}) is LCA!`, 5, `return ${u}`));
      return u;
    }
    const res = L || R;
    subs[u] = `L=${L ?? 'null'},R=${R ?? 'null'}→${res ?? 'null'}`; retSet.add(u);
    steps.push(snap(u, `Node(${u}): L=${L ?? 'null'}, R=${R ?? 'null'} → propagate ${res ?? 'null'} up.`, 6, `return ${res ?? 'null'}`));
    return res;
  }
  run(1);
  return {
    title: "Lowest Common Ancestor", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "tree = [1, 2, 3, 4, 5], p = 4, q = 3",
    expectedOutput: "Node(1)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Bottom-Up LCA Propagation",
      subtitle: "First node receiving non-null from BOTH left & right is the LCA",
      nodes: [
        { id: "n4", title: "lca(4)", subtitle: "== p -> return 4", kind: "base", col: 0, row: 2, step: 2 },
        { id: "n5", title: "lca(5)", subtitle: "L=null, R=null -> null", kind: "warn", col: 1, row: 2, step: 3 },
        { id: "n2", title: "lca(2)", subtitle: "L=4, R=null -> ret 4", kind: "state", col: 0.5, row: 1, step: 4 },
        { id: "n3", title: "lca(3)", subtitle: "== q -> return 3", kind: "base", col: 2, row: 1, step: 5 },
        { id: "n1", title: "lca(1)", subtitle: "L=4 & R=3 -> LCA = 1", kind: "return", col: 1.2, row: 0, step: -1 }
      ],
      edges: [
        { from: "n1", to: "n2", label: "ret 4", kind: "return" },
        { from: "n1", to: "n3", label: "ret 3", kind: "return" },
        { from: "n2", to: "n4", label: "ret 4", kind: "return" },
        { from: "n2", to: "n5", label: "ret null", kind: "false" }
      ]
    }
  };
};

// 56. Binary Trees::Path Sum / Root-to-Leaf
window.PATTERN_DRYRUNS["Binary Trees::Path Sum / Root-to-Leaf"] = function () {
  // Tree 1 -> (2, 3), 2 -> (4, 5), targetSum = 8 (1 + 2 + 5 = 8)
  const cpp = `void pathSum(Node* root, int rem, vector<int>& path, vector<vector<int>>& res) {
    if (!root) return;
    path.push_back(root->val);
    if (!root->left && !root->right && rem == root->val) {
        res.push_back(path);
    }
    pathSum(root->left, rem - root->val, path, res);
    pathSum(root->right, rem - root->val, path, res);
    path.pop_back(); // backtrack
}`;
  const tree = { 1: [2, 3], 2: [4, 5], 3: [null, null], 4: [null, null], 5: [null, null] };
  const steps = [], path = [], res = [], subs = {};
  const snap = (act, rem, desc, line, ret = null) => {
    const st = {};
    [1, 2, 3, 4, 5].forEach(id => { st[id] = id === act ? "active" : path.includes(id) ? "visited" : "normal"; });
    return {
      line, vars: { node: act ?? "null", rem, path: `[${path}]`, found: res.map(x => `[${x}]`).join('') || "[]" }, ret, desc,
      state: { ..._bt5(st, subs), aux: [{ type: "list", title: "current path", items: [...path] }, { type: "list", title: "res", items: res.map(x => `[${x}]`) }] }
    };
  };
  function dfs(u, rem) {
    if (!u) return;
    path.push(u);
    const isLeaf = !tree[u][0] && !tree[u][1];
    subs[u] = `rem=${rem}`;
    if (isLeaf && rem === u) {
      res.push([...path]);
      steps.push(snap(u, rem, `Leaf ${u} and rem==${u}! Save path [${path}] to res.`, [3, 4, 5], `MATCH [${path}]`));
    } else {
      steps.push(snap(u, rem, `Push ${u} to path (rem=${rem}). ${isLeaf ? 'Leaf mismatch.' : `Recurse with rem=${rem - u}.`}`, [3, 7]));
    }
    dfs(tree[u][0], rem - u);
    dfs(tree[u][1], rem - u);
    path.pop();
    steps.push(snap(u, rem, `Backtrack: pop ${u} from path → [${path}].`, 9));
  }
  dfs(1, 8);
  return {
    title: "Path Sum / Root-to-Leaf", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "tree = [1, 2, 3, 4, 5], target = 8",
    expectedOutput: "[[1, 2, 5]]",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Root-to-Leaf Backtracking",
      subtitle: "Push node on entry, check leaf sum, pop_back() before returning",
      nodes: [
        { id: "n1", title: "Node 1 (rem=8)", subtitle: "path=[1], pass rem=7", kind: "start", col: 1, row: 0, step: 0 },
        { id: "n2", title: "Node 2 (rem=7)", subtitle: "path=[1,2], pass rem=5", kind: "state", col: 0, row: 1, step: 1 },
        { id: "n3", title: "Node 3 (rem=7)", subtitle: "leaf 3 != 7 -> pop", kind: "warn", col: 2, row: 1, step: 7 },
        { id: "n4", title: "Leaf 4 (rem=5)", subtitle: "4 != 5 -> pop", kind: "warn", col: 0, row: 2, step: 2 },
        { id: "n5", title: "Leaf 5 (rem=5)", subtitle: "5 == 5 -> SAVE [1,2,5]", kind: "return", col: 1, row: 2, step: 4 }
      ],
      edges: [
        { from: "n1", to: "n2", label: "rem=7" },
        { from: "n1", to: "n3", label: "rem=7" },
        { from: "n2", to: "n4", label: "rem=5" },
        { from: "n2", to: "n5", label: "rem=5", kind: "return" }
      ]
    }
  };
};

// 57. Binary Trees::Serialize / Deserialize
window.PATTERN_DRYRUNS["Binary Trees::Serialize / Deserialize"] = function () {
  // Tree: 1 -> (2, 3), 3 -> (4, 5)
  const cpp = `void serialize(Node* root, string& out) {
    if (!root) { out += "N,"; return; }
    out += to_string(root->val) + ",";
    serialize(root->left, out);
    serialize(root->right, out);
}`;
  const coords = {
    1: { x: 220, y: 28 },
    2: { x: 130, y: 88 }, 3: { x: 310, y: 88 },
    4: { x: 260, y: 150 }, 5: { x: 360, y: 150 }
  };
  const tree = { 1: [2, 3], 2: [null, null], 3: [4, 5], 4: [null, null], 5: [null, null] };
  const edges = [{ from: "1", to: "2" }, { from: "1", to: "3" }, { from: "3", to: "4" }, { from: "3", to: "5" }];
  const tokens = [], done = new Set(), steps = [];
  const snap = (act, desc, line, ret = null) => ({
    line, vars: { node: act ?? "null", out: `"${tokens.join(',')}"` }, ret, desc,
    state: {
      nodes: [1, 2, 3, 4, 5].map(id => ({ id: String(id), label: String(id), x: coords[id].x, y: coords[id].y, state: id === act ? "active" : done.has(id) ? "visited" : "normal" })),
      edges,
      aux: [{ type: "list", title: "serialized tokens", items: [...tokens] }]
    }
  });
  function ser(u) {
    if (!u) {
      tokens.push("N");
      steps.push(snap(null, `Null child → emit sentinel "N" and return.`, 2, 'emit "N"'));
      return;
    }
    tokens.push(String(u)); done.add(u);
    steps.push(snap(u, `Preorder visit Node(${u}) → emit "${u}", then serialize left & right.`, [3, 4, 5]));
    ser(tree[u][0]);
    ser(tree[u][1]);
  }
  ser(1);
  steps.push({ line: 5, vars: { out: tokens.join(',') }, ret: `return "${tokens.join(',')}"`, desc: `Serialized preorder with null sentinels: "${tokens.join(',')}". Uniquely reconstructible!`, state: { nodes: [1, 2, 3, 4, 5].map(id => ({ id: String(id), label: String(id), x: coords[id].x, y: coords[id].y, state: "returned" })), edges, aux: [{ type: "list", title: "serialized tokens", items: [...tokens] }] } });
  return {
    title: "Serialize / Deserialize", topic: "Binary Trees",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "tree = [1, 2, 3, null, null, 4, 5]",
    expectedOutput: '"1,2,N,N,3,4,N,N,5,N,N"',
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Preorder + Null Sentinel",
      subtitle: "Explicit 'N' markers make preorder encoding 1-to-1 invertible",
      nodes: [
        { id: "chk", title: "root == null ?", subtitle: "Check node", kind: "decision", col: 0, row: 0.5, step: 0 },
        { id: "nil", title: 'Emit "N"', subtitle: "return", kind: "base", col: 1, row: 0, step: 2 },
        { id: "val", title: "Emit val", subtitle: "out += val + ','", kind: "state", col: 1, row: 1, step: 0 },
        { id: "rec", title: "Recurse L then R", subtitle: "serialize(L); serialize(R)", kind: "state", col: 2, row: 1, step: 4 },
        { id: "ret", title: "Encoded String", subtitle: "1,2,N,N,3,4,N,N,5,N,N", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "chk", to: "nil", label: "true", kind: "true" },
        { from: "chk", to: "val", label: "false", kind: "false" },
        { from: "val", to: "rec", label: "" },
        { from: "rec", to: "ret", label: "all visited", kind: "return" }
      ]
    }
  };
};

// Shared BST (4 -> (2, 7), 2 -> (1, 3))
function _bst5(states = {}, sublabels = {}) {
  const coords = { 4: { x: 230, y: 30 }, 2: { x: 140, y: 92 }, 7: { x: 320, y: 92 }, 1: { x: 90, y: 156 }, 3: { x: 190, y: 156 } };
  return {
    nodes: [4, 2, 7, 1, 3].map(id => ({ id: String(id), label: String(id), x: coords[id].x, y: coords[id].y, state: states[id] || "normal", sublabel: sublabels[id] || "" })),
    edges: [{ from: "4", to: "2", label: "<" }, { from: "4", to: "7", label: ">" }, { from: "2", to: "1", label: "<" }, { from: "2", to: "3", label: ">" }]
  };
}

// 58. BST::BST Search & Insert
window.PATTERN_DRYRUNS["BST::BST Search & Insert"] = function () {
  const cpp = `Node* searchBST(Node* root, int val) {
    if (!root || root->val == val) return root;
    if (val < root->val) return searchBST(root->left, val);
    return searchBST(root->right, val);
}`;
  const target = 3;
  const steps = [
    { line: 2, vars: { root: 4, val: target }, cond: { expr: "3 < 4", result: true }, desc: "At root 4: 3 < 4 → go left to Node(2).", state: _bst5({ 4: "active" }) },
    { line: 3, vars: { root: 2, val: target }, cond: { expr: "3 < 2", result: false }, desc: "At Node(2): 3 > 2 → go right to Node(3).", state: _bst5({ 4: "visited", 2: "active" }) },
    { line: 2, vars: { root: 3, val: target }, cond: { expr: "root->val == 3", result: true }, ret: "return Node(3)", desc: "At Node(3): root->val == 3! Return Node(3).", state: _bst5({ 4: "visited", 2: "visited", 3: "found" }, { 3: "FOUND" }) }
  ];
  return {
    title: "BST Search & Insert", topic: "BST",
    complexity: { time: "O(h)", space: "O(h)" },
    inputLabel: "BST = [4, 2, 7, 1, 3], target = 3",
    expectedOutput: "Node(3)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — BST Decision Path",
      subtitle: "Eliminates half the tree at every comparison",
      nodes: [
        { id: "r4", title: "search(4, 3)", subtitle: "3 < 4 -> left", kind: "start", col: 0, row: 0, step: 0 },
        { id: "r2", title: "search(2, 3)", subtitle: "3 > 2 -> right", kind: "state", col: 1, row: 0, step: 1 },
        { id: "r3", title: "search(3, 3)", subtitle: "3 == 3 -> ret Node(3)", kind: "return", col: 2, row: 0, step: 2 }
      ],
      edges: [
        { from: "r4", to: "r2", label: "left" },
        { from: "r2", to: "r3", label: "right" },
        { from: "r3", to: "r2", label: "ret Node(3)", kind: "return" }
      ]
    }
  };
};

// 59. BST::Inorder = Sorted Order
window.PATTERN_DRYRUNS["BST::Inorder = Sorted Order"] = function () {
  const k = 3;
  const cpp = `int kthSmallest(Node* root, int k) {
    stack<Node*> st;
    while (true) {
        while (root) { st.push(root); root = root->left; }
        root = st.top(); st.pop();
        if (--k == 0) return root->val;
        root = root->right;
    }
}`;
  const left = { 4: 2, 2: 1, 1: null, 3: null, 7: null };
  const right = { 4: 7, 2: 3, 1: null, 3: null, 7: null };
  const st = [], visited = [], steps = [];
  let root = 4, rem = k;
  const snap = (act, desc, line, ret = null) => {
    const map = {};
    [4, 2, 7, 1, 3].forEach(id => { map[id] = id === act ? "active" : visited.includes(id) ? "visited" : "normal"; });
    return {
      line, vars: { curr: act ?? "null", k: rem, st: `[${st}]`, sorted: `[${visited}]` }, ret, desc,
      state: { ..._bst5(map), aux: [{ type: "stack", title: "stack<Node*> st", items: [...st] }, { type: "list", title: "inorder sequence", items: [...visited] }] }
    };
  };
  steps.push(snap(root, `Find kthSmallest with k=${rem}. Iterative inorder visits nodes in sorted order.`, 2));
  while (true) {
    while (root !== null) {
      st.push(root);
      root = left[root];
    }
    steps.push(snap(st[st.length - 1], `Pushed left spine onto stack: st=[${st}].`, 4));
    root = st.pop();
    visited.push(root);
    rem--;
    if (rem === 0) {
      steps.push(snap(root, `Popped ${root}: --k == 0! Return ${root}.`, [5, 6], `return ${root}`));
      break;
    }
    steps.push(snap(root, `Popped ${root} (rank ${k - rem}), k=${rem}. Move to right child (${right[root] ?? 'null'}).`, [5, 6, 7]));
    root = right[root];
  }
  return {
    title: "Inorder = Sorted Order", topic: "BST",
    complexity: { time: "O(h + k)", space: "O(h)" },
    inputLabel: "BST = [4, 2, 7, 1, 3], k = 3",
    expectedOutput: "3 (sorted: 1, 2, 3, 4, 7)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Iterative Inorder Kth Smallest",
      subtitle: "Stop early on the kth pop without visiting entire tree",
      nodes: [
        { id: "sp", title: "Push Left Spine", subtitle: "while(root) push; root=left", kind: "start", col: 0, row: 0, step: 1 },
        { id: "pop", title: "Pop Smallest", subtitle: "root=st.top(); st.pop()", kind: "state", col: 1, row: 0, step: 2 },
        { id: "chk", title: "--k == 0 ?", subtitle: "Is this kth element?", kind: "decision", col: 2, row: 0, step: 2 },
        { id: "rt", title: "Go Right", subtitle: "root = root->right", kind: "state", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return root->val", subtitle: "returns 3", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "sp", to: "pop", label: "root==null" },
        { from: "pop", to: "chk", label: "" },
        { from: "chk", to: "ret", label: "true", kind: "return" },
        { from: "chk", to: "rt", label: "false", kind: "false" },
        { from: "rt", to: "sp", label: "loop", kind: "loop" }
      ]
    }
  };
};

// 60. BST::Validate BST
window.PATTERN_DRYRUNS["BST::Validate BST"] = function () {
  const cpp = `bool isValid(Node* root, long lo = LONG_MIN, long hi = LONG_MAX) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValid(root->left, lo, root->val)
        && isValid(root->right, root->val, hi);
}`;
  const tree = { 4: [2, 7], 2: [1, 3], 7: [null, null], 1: [null, null], 3: [null, null] };
  const steps = [], subs = {}, okSet = new Set();
  const snap = (act, lo, hi, desc, line, ret = null) => {
    const st = {};
    [4, 2, 7, 1, 3].forEach(id => { st[id] = id === act ? "active" : okSet.has(id) ? "returned" : "normal"; });
    return { line, vars: { node: act ?? "null", lo, hi }, ret, desc, state: _bst5(st, subs) };
  };
  function val(u, lo, hi) {
    if (!u) return true;
    const inRange = u > lo && u < hi;
    subs[u] = `(${lo},${hi})`;
    steps.push(snap(u, lo, hi, `Node(${u}) in (${lo}, ${hi}) → valid! Check left (${lo},${u}) and right (${u},${hi}).`, [3, 4, 5]));
    const ok = inRange && val(tree[u][0], lo, u) && val(tree[u][1], u, hi);
    if (ok) okSet.add(u);
    return ok;
  }
  val(4, "-∞", "+∞");
  steps.push({ line: 2, vars: { valid: true }, ret: "return true", desc: "All nodes satisfied strict (lo, hi) range invariants → return true.", state: _bst5({ 4: "returned", 2: "returned", 7: "returned", 1: "returned", 3: "returned" }, subs) });
  return {
    title: "Validate BST", topic: "BST",
    complexity: { time: "O(n)", space: "O(h)" },
    inputLabel: "BST = [4, 2, 7, 1, 3]",
    expectedOutput: "true",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Top-Down Range Propagation",
      subtitle: "Left narrows upper bound (hi = val); Right narrows lower bound (lo = val)",
      nodes: [
        { id: "n4", title: "val(4, -∞, +∞)", subtitle: "4 in (-∞,+∞) -> true", kind: "return", col: 0, row: 0.5, step: 0 },
        { id: "n2", title: "val(2, -∞, 4)", subtitle: "2 in (-∞,4) -> true", kind: "state", col: 1, row: 0, step: 1 },
        { id: "n7", title: "val(7, 4, +∞)", subtitle: "7 in (4,+∞) -> true", kind: "true", col: 1, row: 1, step: 4 },
        { id: "n1", title: "val(1, -∞, 2)", subtitle: "ret true", kind: "base", col: 2, row: 0, step: 2 },
        { id: "n3", title: "val(3, 2, 4)", subtitle: "ret true", kind: "base", col: 2, row: 1, step: 3 }
      ],
      edges: [
        { from: "n4", to: "n2", label: "ret true", kind: "return" },
        { from: "n4", to: "n7", label: "ret true", kind: "return" },
        { from: "n2", to: "n1", label: "ret true", kind: "return" },
        { from: "n2", to: "n3", label: "ret true", kind: "return" }
      ]
    }
  };
};

// 61. BST::BST LCA
window.PATTERN_DRYRUNS["BST::BST LCA"] = function () {
  const cpp = `Node* lcaBST(Node* root, int p, int q) {
    if (p < root->val && q < root->val)
        return lcaBST(root->left, p, q);
    if (p > root->val && q > root->val)
        return lcaBST(root->right, p, q);
    return root; // split point!
}`;
  const p = 1, q = 3;
  const steps = [
    { line: [2, 3], vars: { root: 4, p, q }, cond: { expr: "1 < 4 && 3 < 4", result: true }, desc: "At 4: both 1 and 3 are < 4 → LCA must be in left subtree. Recurse left(2).", state: _bst5({ 4: "active" }) },
    { line: [2, 4, 6], vars: { root: 2, p, q }, cond: { expr: "split: 1 < 2 < 3", result: true }, ret: "return Node(2)", desc: "At 2: 1 < 2 and 3 > 2 — paths split here! Return Node(2).", state: _bst5({ 4: "visited", 2: "found", 1: "returned", 3: "returned" }, { 2: "SPLIT → LCA" }) }
  ];
  return {
    title: "BST LCA", topic: "BST",
    complexity: { time: "O(h)", space: "O(h)" },
    inputLabel: "BST = [4, 2, 7, 1, 3], p = 1, q = 3",
    expectedOutput: "Node(2)",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — BST Split-Point LCA",
      subtitle: "Follow ordering until p and q diverge on opposite sides",
      nodes: [
        { id: "c1", title: "lcaBST(4, 1, 3)", subtitle: "both < 4 -> go left", kind: "start", col: 0, row: 0, step: 0 },
        { id: "c2", title: "lcaBST(2, 1, 3)", subtitle: "1 < 2 < 3 (split!)", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "ret", title: "Return Node(2)", subtitle: "LCA = 2", kind: "return", col: 2, row: 0, step: 1 }
      ],
      edges: [
        { from: "c1", to: "c2", label: "left" },
        { from: "c2", to: "ret", label: "split point", kind: "return" }
      ]
    }
  };
};

// 62. BST::Construct BST
window.PATTERN_DRYRUNS["BST::Construct BST"] = function () {
  const arr = [1, 2, 3, 4, 7];
  const cpp = `Node* buildBST(vector<int>& arr, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;
    Node* node = new Node(arr[mid]);
    node->left = buildBST(arr, lo, mid - 1);
    node->right = buildBST(arr, mid + 1, hi);
    return node;
}`;
  const coords = { 3: { x: 230, y: 30 }, 1: { x: 130, y: 92 }, 4: { x: 330, y: 92 }, 2: { x: 175, y: 156 }, 7: { x: 375, y: 156 } };
  const built = new Set(), builtEdges = [], steps = [];
  const snap = (act, lo, hi, desc, line, ret = null) => ({
    line, vars: { lo, hi, mid: lo <= hi ? lo + Math.floor((hi - lo) / 2) : '-', built: `[${Array.from(built)}]` }, ret, desc,
    state: {
      nodes: Array.from(built).map(v => ({ id: String(v), label: String(v), x: coords[v].x, y: coords[v].y, state: v === act ? "active" : "returned" })),
      edges: [...builtEdges]
    }
  });
  function build(lo, hi, parent) {
    if (lo > hi) return null;
    const mid = lo + Math.floor((hi - lo) / 2);
    const val = arr[mid];
    built.add(val);
    if (parent !== null) builtEdges.push({ from: String(parent), to: String(val), label: val < parent ? "L" : "R" });
    steps.push(snap(val, lo, hi, `Range [${lo}..${hi}]: mid=${mid} → create Node(${val}).`, [3, 4]));
    build(lo, mid - 1, val);
    build(mid + 1, hi, val);
    return val;
  }
  build(0, arr.length - 1, null);
  steps.push({ line: 7, vars: { root: 3 }, ret: "return Node(3)", desc: "Height-balanced BST constructed from sorted array [1,2,3,4,7]!", state: snap(null, 0, 4, "", 7) });
  return {
    title: "Construct BST", topic: "BST",
    complexity: { time: "O(n)", space: "O(log n)" },
    inputLabel: "sorted arr = [1, 2, 3, 4, 7]",
    expectedOutput: "Balanced BST rooted at 3",
    cpp, vizType: "tree", steps,
    diagram: {
      title: "States & Returns — Balanced BST Divide & Conquer",
      subtitle: "Always choose mid as root so left/right subtrees differ by <= 1 node",
      nodes: [
        { id: "r", title: "build(0, 4)", subtitle: "mid=2 -> Node(3)", kind: "return", col: 1, row: 0, step: 0 },
        { id: "l", title: "build(0, 1)", subtitle: "mid=0 -> Node(1)", kind: "state", col: 0, row: 1, step: 1 },
        { id: "ri", title: "build(3, 4)", subtitle: "mid=3 -> Node(4)", kind: "state", col: 2, row: 1, step: 3 },
        { id: "lr", title: "build(1, 1)", subtitle: "Node(2)", kind: "base", col: 0, row: 2, step: 2 },
        { id: "rr", title: "build(4, 4)", subtitle: "Node(7)", kind: "base", col: 2, row: 2, step: 4 }
      ],
      edges: [
        { from: "r", to: "l", label: "ret 1", kind: "return" },
        { from: "r", to: "ri", label: "ret 4", kind: "return" },
        { from: "l", to: "lr", label: "ret 2", kind: "return" },
        { from: "ri", to: "rr", label: "ret 7", kind: "return" }
      ]
    }
  };
};
