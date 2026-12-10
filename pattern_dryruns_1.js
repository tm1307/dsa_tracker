// ═══════════════════════════════════════════════════════════════
// PATTERN DRY RUNS — PART 1 (Arrays, Binary Search, Strings, Linked List)
// ═══════════════════════════════════════════════════════════════
window.PATTERN_DRYRUNS = window.PATTERN_DRYRUNS || {};

// 1. Arrays::Sliding Window
window.PATTERN_DRYRUNS["Arrays::Sliding Window"] = function () {
  const arr = [2, 1, 5, 1, 3, 2], k = 7;
  const cpp = `int longestSubarray(vector<int>& arr, int k) {
    int left = 0, sum = 0, ans = 0;
    for (int right = 0; right < (int)arr.size(); right++) {
        sum += arr[right];
        while (sum > k) {
            sum -= arr[left];
            left++;
        }
        ans = max(ans, right - left + 1);
    }
    return ans;
}`;
  const steps = [];
  let left = 0, sum = 0, ans = 0;
  steps.push({
    line: 2, vars: { left, right: '-', sum, ans, k },
    desc: "Initialize window left=0, running sum=0, best length ans=0.",
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left: 0 } }] }
  });
  for (let right = 0; right < arr.length; right++) {
    sum += arr[right];
    steps.push({
      line: 4, vars: { left, right, sum, ans, k },
      cond: { expr: `sum > k (${sum} > ${k})`, result: sum > k },
      desc: `Expand right to ${right} (arr[${right}]=${arr[right]}): sum becomes ${sum}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left, right }, window: [left, right], active: [right] }] }
    });
    while (sum > k) {
      const dropped = arr[left];
      sum -= dropped;
      left++;
      steps.push({
        line: [6, 7], vars: { left, right, sum, ans, k },
        cond: { expr: `sum > k (${sum} > ${k})`, result: sum > k },
        desc: `sum exceeded ${k}: subtract arr[${left - 1}]=${dropped}, shrink left → ${left}, sum=${sum}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left, right }, window: [left, right], swapped: [left - 1] }] }
      });
    }
    const winLen = right - left + 1;
    ans = Math.max(ans, winLen);
    steps.push({
      line: 9, vars: { left, right, sum, winLen, ans },
      desc: `Valid window [${left}..${right}] of length ${winLen}. ans = max(${ans}, ${winLen}) = ${ans}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { left, right }, window: [left, right], matched: Array.from({ length: winLen }, (_, idx) => left + idx) }] }
    });
  }
  steps.push({
    line: 11, vars: { left, sum, ans }, ret: `return ${ans}`,
    desc: `Loop complete. Return longest valid subarray length ans = ${ans}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [1, 2, 3] }] }
  });
  return {
    title: "Sliding Window", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [2, 1, 5, 1, 3, 2], k = 7 (max len with sum <= k)",
    expectedOutput: "3",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Sliding Window",
      subtitle: "Each element enters & leaves window at most once → O(n)",
      nodes: [
        { id: "init", title: "Init Window", subtitle: "left=0, sum=0, ans=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "exp", title: "Expand Right", subtitle: "sum += arr[right]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "sum > k ?", subtitle: "Window violated?", kind: "decision", col: 2, row: 0, step: 3 },
        { id: "shk", title: "Shrink Left", subtitle: "sum-=arr[left]; left++", kind: "warn", col: 2, row: 1, step: 4 },
        { id: "upd", title: "Update Best", subtitle: "ans = max(ans, r-l+1)", kind: "state", col: 3, row: 0, step: 5 },
        { id: "ret", title: "Return ans", subtitle: "returns 3", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "exp", label: "r = 0..n-1" },
        { from: "exp", to: "chk", label: "" },
        { from: "chk", to: "shk", label: "true", kind: "false" },
        { from: "shk", to: "chk", label: "re-check", kind: "loop" },
        { from: "chk", to: "upd", label: "false", kind: "true" },
        { from: "upd", to: "exp", label: "next r", kind: "loop" },
        { from: "upd", to: "ret", label: "r == n", kind: "return" }
      ]
    }
  };
};

// 2. Arrays::Two Pointers
window.PATTERN_DRYRUNS["Arrays::Two Pointers"] = function () {
  const arr = [1, 2, 4, 6, 8, 11], target = 10;
  const cpp = `vector<int> twoSumSorted(vector<int>& arr, int target) {
    int i = 0, j = (int)arr.size() - 1;
    while (i < j) {
        int sum = arr[i] + arr[j];
        if (sum == target) return {i, j};
        else if (sum < target) i++;
        else j--;
    }
    return {-1, -1};
}`;
  const steps = [];
  let i = 0, j = arr.length - 1, ans = null;
  steps.push({
    line: 2, vars: { i, j, target },
    desc: `Place pointers at ends: i=0 (${arr[0]}), j=${j} (${arr[j]}).`,
    state: { arrays: [{ name: "arr (sorted)", cells: [...arr], pointers: { i, j } }] }
  });
  while (i < j) {
    const sum = arr[i] + arr[j];
    if (sum === target) {
      ans = [i, j];
      steps.push({
        line: 5, vars: { i, j, sum, target },
        cond: { expr: `sum == target (${sum} == ${target})`, result: true },
        ret: `return {${i}, ${j}}`,
        desc: `arr[${i}]+arr[${j}] = ${arr[i]}+${arr[j]} = ${sum} == ${target}! Return indices {${i}, ${j}}.`,
        state: { arrays: [{ name: "arr (sorted)", cells: [...arr], pointers: { i, j }, matched: [i, j] }] }
      });
      break;
    } else if (sum < target) {
      steps.push({
        line: 6, vars: { i, j, sum, target },
        cond: { expr: `sum < target (${sum} < ${target})`, result: true },
        desc: `Sum ${sum} < ${target}: need larger sum, advance i → ${i + 1}.`,
        state: { arrays: [{ name: "arr (sorted)", cells: [...arr], pointers: { i, j }, active: [i, j], eliminated: [i] }] }
      });
      i++;
    } else {
      steps.push({
        line: 7, vars: { i, j, sum, target },
        cond: { expr: `sum > target (${sum} > ${target})`, result: true },
        desc: `Sum ${sum} > ${target}: need smaller sum, decrement j → ${j - 1}.`,
        state: { arrays: [{ name: "arr (sorted)", cells: [...arr], pointers: { i, j }, active: [i, j], eliminated: [j] }] }
      });
      j--;
    }
  }
  return {
    title: "Two Pointers", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [1, 2, 4, 6, 8, 11], target = 10",
    expectedOutput: "{1, 4} (arr[1]=2, arr[4]=8)",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Two Pointers",
      subtitle: "Monotonicity of sorted array prunes one pointer per step",
      nodes: [
        { id: "init", title: "Init Pointers", subtitle: "i=0, j=n-1", kind: "start", col: 0, row: 0, step: 0 },
        { id: "eval", title: "Compute Sum", subtitle: "sum = arr[i]+arr[j]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "cmp", title: "Compare Target", subtitle: "sum vs target", kind: "decision", col: 2, row: 0, step: 2 },
        { id: "inc", title: "Move Left", subtitle: "i++ (sum too small)", kind: "state", col: 2, row: 1, step: 2 },
        { id: "dec", title: "Move Right", subtitle: "j-- (sum too big)", kind: "warn", col: 3, row: 1, step: 1 },
        { id: "ret", title: "Return Pair", subtitle: "return {1, 4}", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "eval", label: "i < j" },
        { from: "eval", to: "cmp", label: "" },
        { from: "cmp", to: "ret", label: "sum == target", kind: "true" },
        { from: "cmp", to: "inc", label: "sum < target", kind: "loop" },
        { from: "cmp", to: "dec", label: "sum > target", kind: "false" },
        { from: "inc", to: "eval", label: "next", kind: "loop" },
        { from: "dec", to: "eval", label: "next", kind: "loop" }
      ]
    }
  };
};

// 3. Arrays::Prefix Sum / XOR
window.PATTERN_DRYRUNS["Arrays::Prefix Sum / XOR"] = function () {
  const nums = [1, 2, 3, -1, 1, 2], k = 3;
  const cpp = `int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> mp;
    mp[0] = 1;
    int prefix = 0, ans = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        prefix += nums[i];
        if (mp.count(prefix - k)) {
            ans += mp[prefix - k];
        }
        mp[prefix]++;
    }
    return ans;
}`;
  const steps = [];
  const mp = new Map([[0, 1]]);
  let prefix = 0, ans = 0;
  const snapMap = (hiKey) => Array.from(mp.entries()).map(([key, v]) => [String(key), v, key === hiKey]);
  steps.push({
    line: [3, 4], vars: { prefix, ans, k },
    desc: "Seed map mp[0] = 1 (empty prefix has sum 0) so subarrays starting at 0 are counted.",
    state: {
      arrays: [{ name: "nums", cells: [...nums] }],
      aux: [{ type: "map", title: "mp (prefix -> count)", entries: snapMap(0) }]
    }
  });
  for (let i = 0; i < nums.length; i++) {
    prefix += nums[i];
    const need = prefix - k;
    const hit = mp.has(need);
    const add = hit ? mp.get(need) : 0;
    if (hit) ans += add;
    steps.push({
      line: hit ? [6, 7, 8] : [6, 7], vars: { i, "nums[i]": nums[i], prefix, need, hit, ans },
      cond: { expr: `mp.count(${need})`, result: hit },
      desc: hit
        ? `prefix=${prefix}. Need prefix-k=${need} → FOUND ${add} time(s)! ans=${ans}.`
        : `prefix=${prefix}. Need prefix-k=${need} → not in map.`,
      state: {
        arrays: [{ name: "nums", cells: [...nums], pointers: { i }, active: [i] }],
        aux: [{ type: "map", title: "mp (prefix -> count)", entries: snapMap(hit ? need : null) }]
      }
    });
    mp.set(prefix, (mp.get(prefix) || 0) + 1);
    steps.push({
      line: 10, vars: { i, prefix, ans },
      desc: `Record mp[${prefix}] = ${mp.get(prefix)}.`,
      state: {
        arrays: [{ name: "nums", cells: [...nums], pointers: { i }, matched: hit ? [i] : [] }],
        aux: [{ type: "map", title: "mp (prefix -> count)", entries: snapMap(prefix) }]
      }
    });
  }
  steps.push({
    line: 12, vars: { prefix, ans }, ret: `return ${ans}`,
    desc: `Finished scan. Total subarrays with sum ${k}: ${ans}.`,
    state: {
      arrays: [{ name: "nums", cells: [...nums] }],
      aux: [{ type: "map", title: "mp (prefix -> count)", entries: snapMap(null) }]
    }
  });
  return {
    title: "Prefix Sum / XOR", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: "nums = [1, 2, 3, -1, 1, 2], k = 3",
    expectedOutput: "4 ([1,2], [3], [3,-1,1], [1,2])",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Prefix Sum + HashMap",
      subtitle: "Subarray(j+1..i) == k  iff  prefix[i] - k == prefix[j]",
      nodes: [
        { id: "init", title: "Init Map", subtitle: "mp[0]=1, prefix=0, ans=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "acc", title: "Accumulate", subtitle: "prefix += nums[i]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "Lookup prefix-k", subtitle: "mp.count(prefix-k)?", kind: "decision", col: 2, row: 0, step: 1 },
        { id: "add", title: "Add Matches", subtitle: "ans += mp[prefix-k]", kind: "true", col: 2, row: 1, step: 3 },
        { id: "ins", title: "Store Prefix", subtitle: "mp[prefix]++", kind: "state", col: 3, row: 0, step: 2 },
        { id: "ret", title: "Return ans", subtitle: "returns 4", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "acc", label: "i=0..n-1" },
        { from: "acc", to: "chk", label: "" },
        { from: "chk", to: "add", label: "hit", kind: "true" },
        { from: "add", to: "ins", label: "" },
        { from: "chk", to: "ins", label: "miss", kind: "false" },
        { from: "ins", to: "acc", label: "next i", kind: "loop" },
        { from: "ins", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 4. Arrays::Kadane's Algorithm
window.PATTERN_DRYRUNS["Arrays::Kadane's Algorithm"] = function () {
  const arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
  const cpp = `int maxSubArray(vector<int>& arr) {
    int curr = 0, ans = INT_MIN;
    for (int i = 0; i < (int)arr.size(); i++) {
        curr += arr[i];
        ans = max(ans, curr);
        if (curr < 0) curr = 0;
    }
    return ans;
}`;
  const steps = [];
  let curr = 0, ans = -Infinity, winStart = 0, bestRange = [0, 0];
  steps.push({
    line: 2, vars: { curr: 0, ans: "-INF" },
    desc: "Initialize curr = 0 and ans = INT_MIN (handles all-negative arrays).",
    state: { arrays: [{ name: "arr", cells: [...arr] }] }
  });
  for (let i = 0; i < arr.length; i++) {
    curr += arr[i];
    const prevAns = ans;
    if (curr > ans) {
      ans = curr;
      bestRange = [winStart, i];
    }
    const reset = curr < 0;
    steps.push({
      line: [4, 5], vars: { i, "arr[i]": arr[i], curr, ans: ans === -Infinity ? "-INF" : ans },
      cond: { expr: `curr < 0 (${curr} < 0)`, result: reset },
      desc: `Add arr[${i}]=${arr[i]} → curr=${curr}. ans = max(${prevAns === -Infinity ? "-INF" : prevAns}, ${curr}) = ${ans}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { i }, window: [winStart, i], active: [i] }] }
    });
    if (reset) {
      curr = 0;
      winStart = i + 1;
      steps.push({
        line: 6, vars: { i, curr, ans },
        desc: `curr was negative, so reset curr = 0 (drop negative prefix, restart at ${winStart}).`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { i }, eliminated: Array.from({ length: i + 1 }, (_, k) => k) }] }
      });
    }
  }
  steps.push({
    line: 8, vars: { curr, ans }, ret: `return ${ans}`,
    desc: `Max subarray sum is ${ans} (subarray [${bestRange[0]}..${bestRange[1]}] = [4, -1, 2, 1]).`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [3, 4, 5, 6] }] }
  });
  return {
    title: "Kadane's Algorithm", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
    expectedOutput: "6 ([4, -1, 2, 1])",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Kadane's Algorithm",
      subtitle: "Carry positive prefix forward; reset negative prefix to 0",
      nodes: [
        { id: "init", title: "Init", subtitle: "curr=0, ans=INT_MIN", kind: "start", col: 0, row: 0, step: 0 },
        { id: "add", title: "Extend Subarray", subtitle: "curr += arr[i]; update ans", kind: "state", col: 1, row: 0, step: 1 },
        { id: "chk", title: "curr < 0 ?", subtitle: "Negative prefix?", kind: "decision", col: 2, row: 0, step: 1 },
        { id: "rst", title: "Reset Prefix", subtitle: "curr = 0", kind: "warn", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return ans", subtitle: "returns 6", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "add", label: "i = 0..n-1" },
        { from: "add", to: "chk", label: "" },
        { from: "chk", to: "rst", label: "true", kind: "false" },
        { from: "rst", to: "add", label: "next i", kind: "loop" },
        { from: "chk", to: "add", label: "false", kind: "loop" },
        { from: "chk", to: "ret", label: "i == n", kind: "return" }
      ]
    }
  };
};

// 5. Arrays::Dutch National Flag
window.PATTERN_DRYRUNS["Arrays::Dutch National Flag"] = function () {
  const arr = [2, 0, 2, 1, 1, 0];
  const cpp = `void sortColors(vector<int>& arr) {
    int lo = 0, mid = 0, hi = (int)arr.size() - 1;
    while (mid <= hi) {
        if (arr[mid] == 0) {
            swap(arr[lo], arr[mid]);
            lo++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            swap(arr[mid], arr[hi]);
            hi--;
        }
    }
}`;
  const steps = [];
  let lo = 0, mid = 0, hi = arr.length - 1;
  steps.push({
    line: 2, vars: { lo, mid, hi },
    desc: "Partition invariants: [0..lo-1]=0s, [lo..mid-1]=1s, [mid..hi]=unknown, [hi+1..n-1]=2s.",
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi } }] }
  });
  while (mid <= hi) {
    const val = arr[mid];
    if (val === 0) {
      [arr[lo], arr[mid]] = [arr[mid], arr[lo]];
      steps.push({
        line: [4, 5, 6], vars: { val, lo: lo + 1, mid: mid + 1, hi },
        cond: { expr: "arr[mid] == 0", result: true },
        desc: `arr[${mid}]==0: swap(arr[${lo}], arr[${mid}]), increment lo→${lo + 1}, mid→${mid + 1}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo: lo + 1, mid: mid + 1, hi }, swapped: [lo, mid] }] }
      });
      lo++; mid++;
    } else if (val === 1) {
      steps.push({
        line: [7, 8], vars: { val, lo, mid: mid + 1, hi },
        cond: { expr: "arr[mid] == 1", result: true },
        desc: `arr[${mid}]==1: already in middle region, advance mid→${mid + 1}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid: mid + 1, hi }, active: [mid] }] }
      });
      mid++;
    } else {
      [arr[mid], arr[hi]] = [arr[hi], arr[mid]];
      steps.push({
        line: [9, 10, 11], vars: { val, lo, mid, hi: hi - 1 },
        cond: { expr: "arr[mid] == 2", result: true },
        desc: `arr[${mid}]==2: swap(arr[${mid}], arr[${hi}]), decrement hi→${hi - 1} (keep mid to inspect swapped value).`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi: hi - 1 }, swapped: [mid, hi] }] }
      });
      hi--;
    }
  }
  steps.push({
    line: 13, vars: { lo, mid, hi }, ret: "void -> [0,0,1,1,2,2]",
    desc: `mid (${mid}) > hi (${hi}): unknown region is empty. Array sorted in one pass!`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [0, 1, 2, 3, 4, 5] }] }
  });
  return {
    title: "Dutch National Flag", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [2, 0, 2, 1, 1, 0]",
    expectedOutput: "[0, 0, 1, 1, 2, 2]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Dutch National Flag (3-Way Partition)",
      subtitle: "4 regions maintained across mid <= hi",
      nodes: [
        { id: "init", title: "Init 3 Ptrs", subtitle: "lo=0, mid=0, hi=n-1", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "loop", title: "mid <= hi ?", subtitle: "Inspect arr[mid]", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "b0", title: "Case 0", subtitle: "swap(lo,mid); lo++; mid++", kind: "state", col: 2, row: 0, step: 2 },
        { id: "b1", title: "Case 1", subtitle: "mid++", kind: "state", col: 2, row: 1, step: 3 },
        { id: "b2", title: "Case 2", subtitle: "swap(mid,hi); hi--", kind: "warn", col: 2, row: 2, step: 1 },
        { id: "ret", title: "Done (In-Place)", subtitle: "[0, 0, 1, 1, 2, 2]", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "init", to: "loop", label: "" },
        { from: "loop", to: "b0", label: "== 0", kind: "true" },
        { from: "loop", to: "b1", label: "== 1", kind: "normal" },
        { from: "loop", to: "b2", label: "== 2", kind: "false" },
        { from: "b0", to: "loop", label: "next", kind: "loop" },
        { from: "b1", to: "loop", label: "next", kind: "loop" },
        { from: "b2", to: "loop", label: "re-check mid", kind: "loop" },
        { from: "loop", to: "ret", label: "mid > hi", kind: "return" }
      ]
    }
  };
};

// 6. Arrays::Boyer-Moore Voting
window.PATTERN_DRYRUNS["Arrays::Boyer-Moore Voting"] = function () {
  const arr = [2, 2, 1, 1, 1, 2, 2];
  const cpp = `int majorityElement(vector<int>& arr) {
    int candidate = 0, votes = 0;
    for (int i = 0; i < (int)arr.size(); i++) {
        if (votes == 0) candidate = arr[i];
        votes += (arr[i] == candidate) ? 1 : -1;
    }
    return candidate;
}`;
  const steps = [];
  let candidate = 0, votes = 0;
  steps.push({
    line: 2, vars: { candidate, votes },
    desc: "Initialize candidate = 0, votes = 0.",
    state: { arrays: [{ name: "arr", cells: [...arr] }] }
  });
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    const zeroReset = votes === 0;
    if (zeroReset) candidate = x;
    const same = x === candidate;
    votes += same ? 1 : -1;
    steps.push({
      line: zeroReset ? [4, 5] : 5,
      vars: { i, x, candidate, votes },
      cond: zeroReset ? { expr: "votes == 0 (new candidate)", result: true } : { expr: `x == candidate (${x} == ${candidate})`, result: same },
      desc: zeroReset
        ? `votes was 0 → pick candidate=${x}, votes becomes ${votes}.`
        : same
        ? `arr[${i}]=${x} matches candidate ${candidate} → votes++ (${votes}).`
        : `arr[${i}]=${x} != candidate ${candidate} → votes-- (${votes}) [pair cancelled].`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { i }, active: same ? [i] : [], swapped: !same ? [i] : [] }] }
    });
  }
  steps.push({
    line: 7, vars: { candidate, votes }, ret: `return ${candidate}`,
    desc: `Majority element (> n/2 occurrences) survives cancellation: return ${candidate}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [0, 1, 5, 6] }] }
  });
  return {
    title: "Boyer-Moore Voting", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [2, 2, 1, 1, 1, 2, 2]",
    expectedOutput: "2",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Boyer-Moore Voting",
      subtitle: "Distinct pairs cancel; majority (> n/2) always survives",
      nodes: [
        { id: "init", title: "Init", subtitle: "candidate=0, votes=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "votes == 0 ?", subtitle: "Need new candidate?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "pick", title: "Set Candidate", subtitle: "candidate = arr[i]", kind: "state", col: 1, row: 1, step: 1 },
        { id: "vote", title: "Update Votes", subtitle: "x==cand ? +1 : -1", kind: "state", col: 2, row: 0, step: 2 },
        { id: "ret", title: "Return Candidate", subtitle: "returns 2", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "for x in arr" },
        { from: "chk", to: "pick", label: "true", kind: "true" },
        { from: "pick", to: "vote", label: "" },
        { from: "chk", to: "vote", label: "false", kind: "false" },
        { from: "vote", to: "chk", label: "next x", kind: "loop" },
        { from: "vote", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 7. Arrays::Array Reversal / Rotation
window.PATTERN_DRYRUNS["Arrays::Array Reversal / Rotation"] = function () {
  const arr = [1, 2, 3, 4, 5, 6, 7], n = 7, k0 = 3;
  const cpp = `void rotateRight(vector<int>& arr, int k) {
    int n = arr.size();
    k %= n;
    reverse(arr.begin(), arr.begin() + (n - k));
    reverse(arr.begin() + (n - k), arr.end());
    reverse(arr.begin(), arr.end());
}`;
  const steps = [];
  const k = k0 % n;
  steps.push({
    line: [2, 3], vars: { n, k0, k, "n-k": n - k },
    desc: `Compute effective rotation k = ${k0} % ${n} = ${k}. Split at index n-k = ${n - k}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], window: [0, n - k - 1] }] }
  });
  const rev = (l, r, line, label) => {
    let i = l, j = r;
    while (i < j) { [arr[i], arr[j]] = [arr[j], arr[i]]; i++; j--; }
    steps.push({
      line, vars: { l, r, k },
      desc: `${label} [${l}..${r}] → [${arr.slice(l, r + 1).join(', ')}].`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { l, r }, window: [l, r], swapped: Array.from({ length: r - l + 1 }, (_, x) => l + x) }] }
    });
  };
  rev(0, n - k - 1, 4, "Step 1: Reverse first n-k elements");
  rev(n - k, n - 1, 5, "Step 2: Reverse last k elements");
  rev(0, n - 1, 6, "Step 3: Reverse entire array");
  steps.push({
    line: 7, vars: { k }, ret: `void -> [${arr.join(',')}]`,
    desc: `Array rotated right by ${k}: [${arr.join(', ')}].`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [0, 1, 2, 3, 4, 5, 6] }] }
  });
  return {
    title: "Array Reversal / Rotation", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [1, 2, 3, 4, 5, 6, 7], k = 3",
    expectedOutput: "[5, 6, 7, 1, 2, 3, 4]",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — 3-Reverse Rotation",
      subtitle: "rev(A)rev(B) -> rev(rev(A)rev(B)) = BA",
      nodes: [
        { id: "n0", title: "Normalize k", subtitle: "k = k % n = 3", kind: "start", col: 0, row: 0, step: 0 },
        { id: "n1", title: "Reverse [0..n-k-1]", subtitle: "[4,3,2,1 | 5,6,7]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "n2", title: "Reverse [n-k..n-1]", subtitle: "[4,3,2,1 | 7,6,5]", kind: "state", col: 2, row: 0, step: 2 },
        { id: "n3", title: "Reverse [0..n-1]", subtitle: "[5,6,7,1,2,3,4]", kind: "state", col: 3, row: 0, step: 3 },
        { id: "ret", title: "Rotated Array", subtitle: "In-place O(1) space", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "n0", to: "n1", label: "prefix" },
        { from: "n1", to: "n2", label: "suffix" },
        { from: "n2", to: "n3", label: "whole" },
        { from: "n3", to: "ret", label: "done", kind: "return" }
      ]
    }
  };
};

// 8. Arrays::Bit Manipulation (XOR)
window.PATTERN_DRYRUNS["Arrays::Bit Manipulation (XOR)"] = function () {
  const arr = [4, 1, 2, 1, 2];
  const cpp = `int singleNumber(vector<int>& arr) {
    int xr = 0;
    for (int x : arr) {
        xr ^= x;
    }
    return xr;
}`;
  const bin8 = n => (n & 0xff).toString(2).padStart(8, '0');
  const steps = [];
  let xr = 0;
  steps.push({
    line: 2, vars: { xr: 0, x: '-' },
    desc: "Initialize xr = 0 (identity element for XOR: a ^ 0 = a, a ^ a = 0).",
    state: { op: "xr = 0", rows: [{ name: "xr", dec: 0, bits: bin8(0) }] }
  });
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i], prev = xr;
    xr ^= x;
    const diffBits = [];
    for (let b = 0; b < 8; b++) if (((prev ^ xr) >> b) & 1) diffBits.push(b);
    steps.push({
      line: 4, vars: { i, x, prev_xr: prev, xr },
      desc: `arr[${i}]=${x}: ${prev} (${bin8(prev)}) ^ ${x} (${bin8(x)}) = ${xr} (${bin8(xr)}).`,
      state: {
        op: `${prev} ^ ${x} = ${xr}`,
        rows: [
          { name: "prev xr", dec: prev, bits: bin8(prev) },
          { name: `arr[${i}]`, dec: x, bits: bin8(x), highlightBits: diffBits },
          { name: "new xr", dec: xr, bits: bin8(xr), highlightBits: diffBits }
        ]
      }
    });
  }
  steps.push({
    line: 6, vars: { xr }, ret: `return ${xr}`,
    desc: `All paired duplicates cancelled out (1^1=0, 2^2=0). Unique element is ${xr}.`,
    state: { op: `Unique element = ${xr}`, rows: [{ name: "xr (ans)", dec: xr, bits: bin8(xr), highlightBits: [2] }] }
  });
  return {
    title: "Bit Manipulation (XOR)", topic: "Arrays",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "arr = [4, 1, 2, 1, 2]",
    expectedOutput: "4",
    cpp, vizType: "bits", steps,
    diagram: {
      title: "States & Returns — XOR Cancellation",
      subtitle: "x ^ x = 0, x ^ 0 = x, commutative & associative",
      nodes: [
        { id: "init", title: "Init xr = 0", subtitle: "00000000", kind: "start", col: 0, row: 0, step: 0 },
        { id: "xor", title: "Accumulate XOR", subtitle: "xr ^= arr[i]", kind: "state", col: 1, row: 0, step: 1 },
        { id: "cancel", title: "Pairs Cancel", subtitle: "1^1=0, 2^2=0", kind: "base", col: 2, row: 0, step: 4 },
        { id: "ret", title: "Return xr", subtitle: "returns 4", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "xor", label: "i=0..n-1" },
        { from: "xor", to: "xor", label: "next x", kind: "loop" },
        { from: "xor", to: "cancel", label: "all pairs" },
        { from: "cancel", to: "ret", label: "return 4", kind: "return" }
      ]
    }
  };
};

// 9. Arrays::Merge Sort Applications
window.PATTERN_DRYRUNS["Arrays::Merge Sort Applications"] = function () {
  const arr = [5, 3, 2, 4, 1];
  const cpp = `long long mergeCount(vector<int>& a, int l, int m, int r) {
    vector<int> L(a.begin()+l, a.begin()+m+1), R(a.begin()+m+1, a.begin()+r+1);
    int i = 0, j = 0, k = l; long long inv = 0;
    while (i < (int)L.size() && j < (int)R.size()) {
        if (L[i] <= R[j]) a[k++] = L[i++];
        else { inv += (L.size() - i); a[k++] = R[j++]; }
    }
    while (i < (int)L.size()) a[k++] = L[i++];
    while (j < (int)R.size()) a[k++] = R[j++];
    return inv;
}
long long countInversions(vector<int>& a, int l, int r) {
    if (l >= r) return 0;
    int m = l + (r - l) / 2;
    return countInversions(a, l, m) + countInversions(a, m+1, r) + mergeCount(a, l, m, r);
}`;
  const steps = [];
  let totalInv = 0;
  function sim(l, r) {
    if (l >= r) {
      steps.push({
        line: 13, vars: { l, r, ret: 0 }, ret: "return 0",
        desc: `Base case l>=r (${l}>=${r}): single element [${arr[l]}], 0 inversions.`,
        state: { arrays: [{ name: "a", cells: [...arr], active: [l] }] }
      });
      return 0;
    }
    const m = l + Math.floor((r - l) / 2);
    steps.push({
      line: 14, vars: { l, m, r },
      desc: `Divide [${l}..${r}] into [${l}..${m}] and [${m + 1}..${r}].`,
      state: { arrays: [{ name: "a", cells: [...arr], pointers: { l, m, r }, window: [l, r] }] }
    });
    const leftInv = sim(l, m);
    const rightInv = sim(m + 1, r);
    const L = arr.slice(l, m + 1), R = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l, inv = 0;
    while (i < L.length && j < R.length) {
      if (L[i] <= R[j]) arr[k++] = L[i++];
      else { inv += (L.length - i); arr[k++] = R[j++]; }
    }
    while (i < L.length) arr[k++] = L[i++];
    while (j < R.length) arr[k++] = R[j++];
    const sum = leftInv + rightInv + inv;
    totalInv = sum;
    steps.push({
      line: [6, 15], vars: { l, m, r, leftInv, rightInv, splitInv: inv, total: sum },
      ret: `return ${sum}`,
      desc: `Merge [${L}] & [${R}] → [${arr.slice(l, r + 1)}]. Split inversions=${inv}; return ${leftInv}+${rightInv}+${inv} = ${sum}.`,
      state: { arrays: [{ name: "a (merged)", cells: [...arr], window: [l, r], matched: Array.from({ length: r - l + 1 }, (_, x) => l + x) }] }
    });
    return sum;
  }
  sim(0, arr.length - 1);
  return {
    title: "Merge Sort Applications", topic: "Arrays",
    complexity: { time: "O(n log n)", space: "O(n)" },
    inputLabel: "arr = [5, 3, 2, 4, 1]",
    expectedOutput: "8 inversions",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Inversion Count Recursion",
      subtitle: "Each merge adds cross-inversions (L.size() - i) when L[i] > R[j]",
      nodes: [
        { id: "root", title: "solve(0,4)", subtitle: "[5,3,2,4,1] -> ret 8", kind: "return", col: 1.5, row: 0, step: -1 },
        { id: "l1", title: "solve(0,2)", subtitle: "[5,3,2] -> ret 3", kind: "state", col: 0.5, row: 1, step: 1 },
        { id: "r1", title: "solve(3,4)", subtitle: "[4,1] -> ret 1", kind: "state", col: 2.5, row: 1, step: 7 },
        { id: "l2a", title: "solve(0,1)", subtitle: "[5,3] -> inv=1", kind: "state", col: 0, row: 2, step: 2 },
        { id: "l2b", title: "solve(2,2)", subtitle: "[2] -> ret 0", kind: "base", col: 1, row: 2, step: 5 },
        { id: "r2a", title: "solve(3,3)", subtitle: "[4] -> ret 0", kind: "base", col: 2, row: 2, step: 8 },
        { id: "r2b", title: "solve(4,4)", subtitle: "[1] -> ret 0", kind: "base", col: 3, row: 2, step: 9 }
      ],
      edges: [
        { from: "root", to: "l1", label: "left" },
        { from: "root", to: "r1", label: "right (+4 split)" },
        { from: "l1", to: "l2a", label: "left" },
        { from: "l1", to: "l2b", label: "right (+2 split)" },
        { from: "r1", to: "r2a", label: "left" },
        { from: "r1", to: "r2b", label: "right (+1 split)" }
      ]
    }
  };
};

// 10. Binary Search::Standard Binary Search
window.PATTERN_DRYRUNS["Binary Search::Standard Binary Search"] = function () {
  const arr = [2, 5, 8, 12, 16, 23, 38], target = 23;
  const cpp = `int binarySearch(vector<int>& arr, int target) {
    int lo = 0, hi = (int)arr.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`;
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  const elim = () => arr.map((_, i) => i).filter(i => i < lo || i > hi);
  steps.push({
    line: 2, vars: { lo, hi, target },
    desc: `Search space [0..${hi}] for target=${target}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, hi }, window: [lo, hi] }] }
  });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] === target) {
      steps.push({
        line: [4, 5], vars: { lo, mid, hi, "arr[mid]": arr[mid], target },
        cond: { expr: `arr[mid] == target (${arr[mid]} == ${target})`, result: true },
        ret: `return ${mid}`,
        desc: `mid=${mid}, arr[${mid}]=${arr[mid]} == ${target}! Found at index ${mid}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, matched: [mid], eliminated: elim() }] }
      });
      break;
    } else if (arr[mid] < target) {
      steps.push({
        line: [4, 6], vars: { lo, mid, hi, "arr[mid]": arr[mid], target },
        cond: { expr: `arr[mid] < target (${arr[mid]} < ${target})`, result: true },
        desc: `mid=${mid}, arr[${mid}]=${arr[mid]} < ${target}: discard left half, set lo = ${mid + 1}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, active: [mid], window: [lo, hi], eliminated: elim() }] }
      });
      lo = mid + 1;
    } else {
      steps.push({
        line: [4, 7], vars: { lo, mid, hi, "arr[mid]": arr[mid], target },
        cond: { expr: `arr[mid] > target (${arr[mid]} > ${target})`, result: true },
        desc: `mid=${mid}, arr[${mid}]=${arr[mid]} > ${target}: discard right half, set hi = ${mid - 1}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, active: [mid], window: [lo, hi], eliminated: elim() }] }
      });
      hi = mid - 1;
    }
  }
  return {
    title: "Standard Binary Search", topic: "Binary Search",
    complexity: { time: "O(log n)", space: "O(1)" },
    inputLabel: "arr = [2, 5, 8, 12, 16, 23, 38], target = 23",
    expectedOutput: "5",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Standard Binary Search",
      subtitle: "Halves search range [lo..hi] on every comparison",
      nodes: [
        { id: "init", title: "Init [lo..hi]", subtitle: "lo=0, hi=6", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "mid", title: "Compute mid", subtitle: "lo + (hi-lo)/2", kind: "state", col: 1, row: 0.5, step: 1 },
        { id: "cmp", title: "arr[mid] vs target", subtitle: "3-way branch", kind: "decision", col: 2, row: 0.5, step: 1 },
        { id: "goR", title: "Go Right", subtitle: "lo = mid + 1", kind: "state", col: 2, row: 1.5, step: 1 },
        { id: "goL", title: "Go Left", subtitle: "hi = mid - 1", kind: "warn", col: 3, row: 1.5, step: 1 },
        { id: "hit", title: "Found Target", subtitle: "return mid (5)", kind: "return", col: 3, row: 0, step: -1 },
        { id: "miss", title: "lo > hi", subtitle: "return -1", kind: "base", col: 3, row: 0.8, step: -1 }
      ],
      edges: [
        { from: "init", to: "mid", label: "lo <= hi" },
        { from: "mid", to: "cmp", label: "" },
        { from: "cmp", to: "hit", label: "==", kind: "true" },
        { from: "cmp", to: "goR", label: "<", kind: "loop" },
        { from: "cmp", to: "goL", label: ">", kind: "false" },
        { from: "goR", to: "mid", label: "halved", kind: "loop" },
        { from: "goL", to: "mid", label: "halved", kind: "loop" },
        { from: "init", to: "miss", label: "exhausted", kind: "false" }
      ]
    }
  };
};

// 11. Binary Search::Lower / Upper Bound
window.PATTERN_DRYRUNS["Binary Search::Lower / Upper Bound"] = function () {
  const arr = [1, 3, 5, 5, 5, 8, 10], target = 5;
  const cpp = `int lowerBound(vector<int>& arr, int target) {
    int lo = 0, hi = (int)arr.size() - 1;
    int ans = arr.size();
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] >= target) {
            ans = mid;
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }
    return ans;
}`;
  const steps = [];
  let lo = 0, hi = arr.length - 1, ans = arr.length;
  steps.push({
    line: [2, 3], vars: { lo, hi, ans, target },
    desc: `Find first index with arr[i] >= ${target}. Initialize ans = n (${ans}).`,
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, hi }, window: [lo, hi] }] }
  });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const ok = arr[mid] >= target;
    if (ok) {
      ans = mid;
      steps.push({
        line: [6, 7, 8], vars: { lo, mid, hi, "arr[mid]": arr[mid], ans },
        cond: { expr: `arr[mid] >= ${target} (${arr[mid]} >= ${target})`, result: true },
        desc: `arr[${mid}]=${arr[mid]} >= ${target}: record candidate ans=${ans}, search left for earlier index (hi=${mid - 1}).`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, matched: [ans], window: [lo, hi] }] }
      });
      hi = mid - 1;
    } else {
      steps.push({
        line: [9, 10], vars: { lo, mid, hi, "arr[mid]": arr[mid], ans },
        cond: { expr: `arr[mid] >= ${target} (${arr[mid]} >= ${target})`, result: false },
        desc: `arr[${mid}]=${arr[mid]} < ${target}: too small, move right (lo=${mid + 1}).`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, active: [mid], matched: ans < arr.length ? [ans] : [], window: [lo, hi] }] }
      });
      lo = mid + 1;
    }
  }
  steps.push({
    line: 13, vars: { lo, hi, ans }, ret: `return ${ans}`,
    desc: `lo (${lo}) > hi (${hi}). First index >= ${target} is ans = ${ans}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], matched: [ans] }] }
  });
  return {
    title: "Lower / Upper Bound", topic: "Binary Search",
    complexity: { time: "O(log n)", space: "O(1)" },
    inputLabel: "arr = [1, 3, 5, 5, 5, 8, 10], target = 5",
    expectedOutput: "2 (first 5 is at index 2)",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Lower Bound",
      subtitle: "Never stop on first match; keep tightening hi = mid - 1",
      nodes: [
        { id: "init", title: "Init", subtitle: "lo=0, hi=n-1, ans=n", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "arr[mid] >= target?", subtitle: "Predicate check", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "save", title: "Save & Go Left", subtitle: "ans=mid; hi=mid-1", kind: "true", col: 2, row: 0, step: 1 },
        { id: "skip", title: "Go Right", subtitle: "lo = mid + 1", kind: "warn", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return ans", subtitle: "returns 2", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "lo <= hi" },
        { from: "chk", to: "save", label: "true", kind: "true" },
        { from: "chk", to: "skip", label: "false", kind: "false" },
        { from: "save", to: "chk", label: "next", kind: "loop" },
        { from: "skip", to: "chk", label: "next", kind: "loop" },
        { from: "save", to: "ret", label: "lo > hi", kind: "return" }
      ]
    }
  };
};

// 12. Binary Search::Rotated Array Search
window.PATTERN_DRYRUNS["Binary Search::Rotated Array Search"] = function () {
  const arr = [4, 5, 6, 7, 0, 1, 2], target = 0;
  const cpp = `int searchRotated(vector<int>& arr, int target) {
    int lo = 0, hi = (int)arr.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[lo] <= arr[mid]) {
            if (arr[lo] <= target && target < arr[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (arr[mid] < target && target <= arr[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`;
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  steps.push({
    line: 2, vars: { lo, hi, target },
    desc: `Rotated sorted array: at least one half around mid is guaranteed sorted.`,
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, hi }, window: [lo, hi] }] }
  });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] === target) {
      steps.push({
        line: 5, vars: { lo, mid, hi, "arr[mid]": arr[mid] }, ret: `return ${mid}`,
        cond: { expr: `arr[mid] == target (${arr[mid]} == ${target})`, result: true },
        desc: `arr[${mid}] == ${target}! Found target at index ${mid}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, matched: [mid] }] }
      });
      break;
    }
    if (arr[lo] <= arr[mid]) {
      const inLeft = arr[lo] <= target && target < arr[mid];
      steps.push({
        line: inLeft ? 7 : 8, vars: { lo, mid, hi, "arr[lo]": arr[lo], "arr[mid]": arr[mid], target },
        cond: { expr: `Left sorted & ${arr[lo]}<=${target}<${arr[mid]}`, result: inLeft },
        desc: `Left half [${lo}..${mid}]=[${arr.slice(lo, mid + 1)}] is sorted. ${target} is ${inLeft ? 'inside' : 'outside'} it → ${inLeft ? `hi=${mid - 1}` : `lo=${mid + 1}`}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, window: [lo, mid], active: [mid] }] }
      });
      if (inLeft) hi = mid - 1; else lo = mid + 1;
    } else {
      const inRight = arr[mid] < target && target <= arr[hi];
      steps.push({
        line: inRight ? 10 : 11, vars: { lo, mid, hi, "arr[mid]": arr[mid], "arr[hi]": arr[hi], target },
        cond: { expr: `Right sorted & ${arr[mid]}<${target}<=${arr[hi]}`, result: inRight },
        desc: `Right half [${mid}..${hi}]=[${arr.slice(mid, hi + 1)}] is sorted. ${target} is ${inRight ? 'inside' : 'outside'} it → ${inRight ? `lo=${mid + 1}` : `hi=${mid - 1}`}.`,
        state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, window: [mid, hi], active: [mid] }] }
      });
      if (inRight) lo = mid + 1; else hi = mid - 1;
    }
  }
  return {
    title: "Rotated Array Search", topic: "Binary Search",
    complexity: { time: "O(log n)", space: "O(1)" },
    inputLabel: "arr = [4, 5, 6, 7, 0, 1, 2], target = 0",
    expectedOutput: "4",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Rotated Array Binary Search",
      subtitle: "Identify sorted half first, then check if target lies inside it",
      nodes: [
        { id: "mid", title: "Check arr[mid]", subtitle: "== target -> return mid", kind: "start", col: 0, row: 0.5, step: 0 },
        { id: "half", title: "Which Half Sorted?", subtitle: "arr[lo] <= arr[mid]", kind: "decision", col: 1, row: 0.5, step: 1 },
        { id: "ls", title: "Left Sorted", subtitle: "target in [lo..mid)?", kind: "state", col: 2, row: 0, step: 1 },
        { id: "rs", title: "Right Sorted", subtitle: "target in (mid..hi]?", kind: "state", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return Index", subtitle: "returns 4", kind: "return", col: 3, row: 0.5, step: -1 }
      ],
      edges: [
        { from: "mid", to: "half", label: "!= target" },
        { from: "half", to: "ls", label: "true", kind: "true" },
        { from: "half", to: "rs", label: "false", kind: "false" },
        { from: "ls", to: "mid", label: "hi=mid-1 / lo=mid+1", kind: "loop" },
        { from: "rs", to: "mid", label: "lo=mid+1 / hi=mid-1", kind: "loop" },
        { from: "mid", to: "ret", label: "found", kind: "return" }
      ]
    }
  };
};

// 13. Binary Search::Binary Search on Answer
window.PATTERN_DRYRUNS["Binary Search::Binary Search on Answer"] = function () {
  const piles = [3, 6, 7, 11], h = 8;
  const cpp = `bool canFinish(vector<int>& piles, int k, int h) {
    long long hrs = 0;
    for (int p : piles) hrs += (p + k - 1) / k;
    return hrs <= h;
}
int minEatingSpeed(vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end()), ans = hi;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (canFinish(piles, mid, h)) {
            ans = mid;
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }
    return ans;
}`;
  const steps = [];
  const speeds = Array.from({ length: 11 }, (_, i) => i + 1);
  let lo = 1, hi = 11, ans = 11;
  steps.push({
    line: 7, vars: { lo, hi, ans, h },
    desc: `Answer space is speed k in [1..11]. Binary search for minimum feasible speed.`,
    state: { arrays: [{ name: "answer space k", cells: speeds, pointers: { lo: lo - 1, hi: hi - 1 }, window: [lo - 1, hi - 1] }] }
  });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const hrs = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
    const ok = hrs <= h;
    if (ok) {
      ans = mid;
      steps.push({
        line: [10, 11, 12], vars: { lo, mid, hi, hrs, h, ans },
        cond: { expr: `canFinish(k=${mid}) -> ${hrs} <= ${h}`, result: true },
        desc: `Speed k=${mid} takes ${hrs} <= ${h} hrs (feasible!). Save ans=${mid}, try slower hi=${mid - 1}.`,
        state: { arrays: [{ name: "answer space k", cells: speeds, pointers: { lo: lo - 1, mid: mid - 1, hi: hi - 1 }, matched: [mid - 1], window: [lo - 1, hi - 1] }] }
      });
      hi = mid - 1;
    } else {
      steps.push({
        line: [13, 14], vars: { lo, mid, hi, hrs, h, ans },
        cond: { expr: `canFinish(k=${mid}) -> ${hrs} <= ${h}`, result: false },
        desc: `Speed k=${mid} takes ${hrs} > ${h} hrs (too slow!). Increase lo=${mid + 1}.`,
        state: { arrays: [{ name: "answer space k", cells: speeds, pointers: { lo: lo - 1, mid: mid - 1, hi: hi - 1 }, active: [mid - 1], eliminated: speeds.filter(v => v <= mid).map(v => v - 1) }] }
      });
      lo = mid + 1;
    }
  }
  steps.push({
    line: 17, vars: { lo, hi, ans }, ret: `return ${ans}`,
    desc: `Minimum feasible eating speed is ans = ${ans} (takes 8 hours).`,
    state: { arrays: [{ name: "answer space k", cells: speeds, matched: [ans - 1] }] }
  });
  return {
    title: "Binary Search on Answer", topic: "Binary Search",
    complexity: { time: "O(n log M)", space: "O(1)" },
    inputLabel: "piles = [3, 6, 7, 11], h = 8 (Koko Eating Bananas)",
    expectedOutput: "4",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Monotonic Answer Space",
      subtitle: "False, False, ..., True, True -> find first True",
      nodes: [
        { id: "init", title: "Answer Range", subtitle: "lo=1, hi=max(piles)", kind: "start", col: 0, row: 0, step: 0 },
        { id: "pred", title: "canFinish(mid)?", subtitle: "sum(ceil(p/mid)) <= h", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "ok", title: "Feasible (True)", subtitle: "ans=mid; hi=mid-1", kind: "true", col: 2, row: 0, step: 2 },
        { id: "bad", title: "Infeasible (False)", subtitle: "lo = mid + 1", kind: "warn", col: 2, row: 1, step: 1 },
        { id: "ret", title: "Return Min Ans", subtitle: "returns 4", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "pred", label: "lo <= hi" },
        { from: "pred", to: "ok", label: "true", kind: "true" },
        { from: "pred", to: "bad", label: "false", kind: "false" },
        { from: "ok", to: "pred", label: "try smaller", kind: "loop" },
        { from: "bad", to: "pred", label: "need larger", kind: "loop" },
        { from: "ok", to: "ret", label: "lo > hi", kind: "return" }
      ]
    }
  };
};

// 14. Binary Search::Peak Finding
window.PATTERN_DRYRUNS["Binary Search::Peak Finding"] = function () {
  const arr = [1, 2, 1, 3, 5, 6, 4];
  const cpp = `int findPeakElement(vector<int>& arr) {
    int lo = 0, hi = (int)arr.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] < arr[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`;
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  steps.push({
    line: 2, vars: { lo, hi },
    desc: `Search [0..${hi}]. Invariant: a peak always lies in [lo..hi].`,
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, hi }, window: [lo, hi] }] }
  });
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const up = arr[mid] < arr[mid + 1];
    steps.push({
      line: up ? 5 : 6, vars: { lo, mid, hi, "arr[mid]": arr[mid], "arr[mid+1]": arr[mid + 1] },
      cond: { expr: `arr[mid] < arr[mid+1] (${arr[mid]} < ${arr[mid + 1]})`, result: up },
      desc: up
        ? `Rising slope (${arr[mid]} < ${arr[mid + 1]}): peak must exist right → lo = ${mid + 1}.`
        : `Falling slope (${arr[mid]} >= ${arr[mid + 1]}): peak is at mid or left → hi = ${mid}.`,
      state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo, mid, hi }, active: [mid, mid + 1], window: [lo, hi] }] }
    });
    if (up) lo = mid + 1; else hi = mid;
  }
  steps.push({
    line: 8, vars: { lo, hi, peakVal: arr[lo] }, ret: `return ${lo}`,
    desc: `lo == hi == ${lo}: converged on peak arr[${lo}] = ${arr[lo]}.`,
    state: { arrays: [{ name: "arr", cells: [...arr], pointers: { lo }, matched: [lo] }] }
  });
  return {
    title: "Peak Finding", topic: "Binary Search",
    complexity: { time: "O(log n)", space: "O(1)" },
    inputLabel: "arr = [1, 2, 1, 3, 5, 6, 4]",
    expectedOutput: "5 (arr[5] = 6)",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Peak Finding",
      subtitle: "Always step uphill; loop terminates when lo == hi",
      nodes: [
        { id: "init", title: "Init [lo..hi]", subtitle: "lo=0, hi=n-1", kind: "start", col: 0, row: 0, step: 0 },
        { id: "slope", title: "Compare Slope", subtitle: "arr[mid] < arr[mid+1]", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "up", title: "Go Uphill Right", subtitle: "lo = mid + 1", kind: "true", col: 2, row: 0, step: 1 },
        { id: "down", title: "Keep Mid & Left", subtitle: "hi = mid", kind: "state", col: 2, row: 1, step: 3 },
        { id: "ret", title: "Converged Peak", subtitle: "return lo (5)", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "slope", label: "lo < hi" },
        { from: "slope", to: "up", label: "rising", kind: "true" },
        { from: "slope", to: "down", label: "falling", kind: "false" },
        { from: "up", to: "slope", label: "next", kind: "loop" },
        { from: "down", to: "slope", label: "next", kind: "loop" },
        { from: "slope", to: "ret", label: "lo == hi", kind: "return" }
      ]
    }
  };
};

// 15. Binary Search::2D Matrix Search
window.PATTERN_DRYRUNS["Binary Search::2D Matrix Search"] = function () {
  const mat = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target = 16;
  const m = 3, n = 4;
  const cpp = `bool searchMatrix(vector<vector<int>>& mat, int target) {
    int m = mat.size(), n = mat[0].size();
    int lo = 0, hi = m * n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int val = mat[mid / n][mid % n];
        if (val == target) return true;
        else if (val < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`;
  const steps = [];
  let lo = 0, hi = m * n - 1;
  const flat = mat.flat();
  steps.push({
    line: 3, vars: { m, n, lo, hi, target },
    desc: `Flatten ${m}x${n} sorted matrix virtually into [0..${hi}]: idx -> mat[idx/${n}][idx%${n}].`,
    state: {
      tables: [{ name: "matrix (3x4)", rowHeaders: ["r0", "r1", "r2"], colHeaders: ["c0", "c1", "c2", "c3"], cells: mat.map(r => [...r]) }],
      formula: `lo=0, hi=${hi}`
    }
  });
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const r = Math.floor(mid / n), c = mid % n, val = mat[r][c];
    if (val === target) {
      steps.push({
        line: [6, 7], vars: { lo, mid, hi, r, c, val, target },
        cond: { expr: `val == target (${val} == ${target})`, result: true },
        ret: "return true",
        desc: `mid=${mid} → mat[${r}][${c}] = ${val} == ${target}! Return true.`,
        state: {
          tables: [{ name: "matrix (3x4)", rowHeaders: ["r0", "r1", "r2"], colHeaders: ["c0", "c1", "c2", "c3"], cells: mat.map(rw => [...rw]), updated: [r, c] }],
          formula: `mat[${mid}/${n}][${mid}%${n}] = mat[${r}][${c}] = ${val}`
        }
      });
      break;
    } else if (val < target) {
      steps.push({
        line: [6, 8], vars: { lo, mid, hi, r, c, val, target },
        cond: { expr: `val < target (${val} < ${target})`, result: true },
        desc: `mid=${mid} → mat[${r}][${c}]=${val} < ${target}: set lo = ${mid + 1}.`,
        state: {
          tables: [{ name: "matrix (3x4)", rowHeaders: ["r0", "r1", "r2"], colHeaders: ["c0", "c1", "c2", "c3"], cells: mat.map(rw => [...rw]), active: [r, c] }],
          formula: `mid=${mid} -> (${r},${c}), val=${val} < ${target}`
        }
      });
      lo = mid + 1;
    } else {
      steps.push({
        line: [6, 9], vars: { lo, mid, hi, r, c, val, target },
        cond: { expr: `val > target (${val} > ${target})`, result: true },
        desc: `mid=${mid} → mat[${r}][${c}]=${val} > ${target}: set hi = ${mid - 1}.`,
        state: {
          tables: [{ name: "matrix (3x4)", rowHeaders: ["r0", "r1", "r2"], colHeaders: ["c0", "c1", "c2", "c3"], cells: mat.map(rw => [...rw]), active: [r, c] }],
          formula: `mid=${mid} -> (${r},${c}), val=${val} > ${target}`
        }
      });
      hi = mid - 1;
    }
  }
  return {
    title: "2D Matrix Search", topic: "Binary Search",
    complexity: { time: "O(log(m*n))", space: "O(1)" },
    inputLabel: "mat = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 16",
    expectedOutput: "true",
    cpp, vizType: "dp", steps,
    diagram: {
      title: "States & Returns — 2D Flattened Binary Search",
      subtitle: "Index mapping: row = mid / n, col = mid % n",
      nodes: [
        { id: "init", title: "Virtual 1D Range", subtitle: "lo=0, hi=m*n-1", kind: "start", col: 0, row: 0, step: 0 },
        { id: "map", title: "Decode Coordinates", subtitle: "r=mid/n, c=mid%n", kind: "state", col: 1, row: 0, step: 1 },
        { id: "cmp", title: "mat[r][c] vs target", subtitle: "3-way compare", kind: "decision", col: 2, row: 0, step: 1 },
        { id: "retT", title: "Return true", subtitle: "found at (1, 2)", kind: "return", col: 3, row: 0, step: -1 },
        { id: "retF", title: "Return false", subtitle: "if lo > hi", kind: "base", col: 3, row: 1, step: 1 }
      ],
      edges: [
        { from: "init", to: "map", label: "lo <= hi" },
        { from: "map", to: "cmp", label: "" },
        { from: "cmp", to: "retT", label: "==", kind: "true" },
        { from: "cmp", to: "map", label: "lo=mid+1 / hi=mid-1", kind: "loop" },
        { from: "cmp", to: "retF", label: "lo > hi", kind: "false" }
      ]
    }
  };
};

// 16. Strings::Frequency Counting
window.PATTERN_DRYRUNS["Strings::Frequency Counting"] = function () {
  const s = "anagram", t = "nagaram";
  const cpp = `bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    int freq[26] = {0};
    for (int i = 0; i < (int)s.size(); i++) {
        freq[s[i] - 'a']++;
        freq[t[i] - 'a']--;
    }
    for (int c : freq) if (c != 0) return false;
    return true;
}`;
  const steps = [];
  const freq = {};
  const snap = (hi) => Object.entries(freq).sort().map(([k, v]) => [k, v, k === hi]);
  steps.push({
    line: [2, 3], vars: { "s.size": s.length, "t.size": t.length },
    desc: `Lengths match (${s.length} == ${t.length}). Initialize 26-bucket frequency array to 0.`,
    state: {
      arrays: [{ name: "s", cells: s.split('') }, { name: "t", cells: t.split('') }],
      aux: [{ type: "map", title: "non-zero freq", entries: [] }]
    }
  });
  for (let i = 0; i < s.length; i++) {
    freq[s[i]] = (freq[s[i]] || 0) + 1;
    freq[t[i]] = (freq[t[i]] || 0) - 1;
    steps.push({
      line: [5, 6], vars: { i, "s[i]": s[i], "t[i]": t[i] },
      desc: `i=${i}: +1 for '${s[i]}', -1 for '${t[i]}'.`,
      state: {
        arrays: [
          { name: "s", cells: s.split(''), pointers: { i }, active: [i] },
          { name: "t", cells: t.split(''), pointers: { i }, active: [i] }
        ],
        aux: [{ type: "map", title: "char net balance", entries: snap(s[i]) }]
      }
    });
  }
  steps.push({
    line: [8, 9], vars: { allZero: true }, ret: "return true",
    desc: `All 26 frequency counters are 0 → s and t are anagrams! Return true.`,
    state: {
      arrays: [{ name: "s", cells: s.split(''), matched: [0,1,2,3,4,5,6] }, { name: "t", cells: t.split(''), matched: [0,1,2,3,4,5,6] }],
      aux: [{ type: "map", title: "char net balance", entries: snap(null) }]
    }
  });
  return {
    title: "Frequency Counting", topic: "Strings",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: 's = "anagram", t = "nagaram"',
    expectedOutput: "true",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Frequency Balance",
      subtitle: "Increment for s[i], decrement for t[i]; valid iff all 0",
      nodes: [
        { id: "len", title: "Length Check", subtitle: "s.size() == t.size()", kind: "start", col: 0, row: 0, step: 0 },
        { id: "cnt", title: "Balance Counts", subtitle: "freq[s[i]]++; freq[t[i]]--", kind: "state", col: 1, row: 0, step: 1 },
        { id: "ver", title: "Any c != 0 ?", subtitle: "Scan 26 buckets", kind: "decision", col: 2, row: 0, step: -1 },
        { id: "retT", title: "Return true", subtitle: "All buckets == 0", kind: "return", col: 3, row: 0, step: -1 },
        { id: "retF", title: "Return false", subtitle: "Mismatch found", kind: "warn", col: 3, row: 1, step: 0 }
      ],
      edges: [
        { from: "len", to: "cnt", label: "equal", kind: "true" },
        { from: "len", to: "retF", label: "unequal", kind: "false" },
        { from: "cnt", to: "cnt", label: "next i", kind: "loop" },
        { from: "cnt", to: "ver", label: "done" },
        { from: "ver", to: "retT", label: "no", kind: "true" },
        { from: "ver", to: "retF", label: "yes", kind: "false" }
      ]
    }
  };
};

// 17. Strings::String Reversal / Rotation
window.PATTERN_DRYRUNS["Strings::String Reversal / Rotation"] = function () {
  const s = "abcde", t = "cdeab";
  const ss = s + s;
  const cpp = `bool rotateString(string s, string goal) {
    if (s.size() != goal.size()) return false;
    string doubled = s + s;
    return doubled.find(goal) != string::npos;
}`;
  const steps = [];
  steps.push({
    line: 2, vars: { "s.size": s.length, "goal.size": t.length },
    cond: { expr: "s.size() == goal.size()", result: true },
    desc: `Lengths match (${s.length}). Any rotation of s appears as a contiguous substring of s + s.`,
    state: { arrays: [{ name: "s", cells: s.split('') }, { name: "goal", cells: t.split('') }] }
  });
  steps.push({
    line: 3, vars: { doubled: ss },
    desc: `Construct doubled = s + s = "${ss}".`,
    state: { arrays: [{ name: "doubled = s + s", cells: ss.split('') }, { name: "goal", cells: t.split('') }] }
  });
  for (let start = 0; start <= s.length; start++) {
    const sub = ss.slice(start, start + t.length);
    const match = sub === t;
    steps.push({
      line: 4, vars: { start, window: `"${sub}"`, goal: `"${t}"` },
      cond: { expr: `"${sub}" == "${t}"`, result: match },
      ret: match ? "return true" : null,
      desc: match
        ? `Found match at offset ${start}: doubled[${start}..${start + t.length - 1}] == "${t}" → return true!`
        : `Offset ${start}: "${sub}" != "${t}", shift window.`,
      state: {
        arrays: [{
          name: "doubled = s + s", cells: ss.split(''),
          pointers: { start }, window: [start, start + t.length - 1],
          matched: match ? [start, start + 1, start + 2, start + 3, start + 4] : []
        }]
      }
    });
    if (match) break;
  }
  return {
    title: "String Reversal / Rotation", topic: "Strings",
    complexity: { time: "O(n)", space: "O(n)" },
    inputLabel: 's = "abcde", goal = "cdeab"',
    expectedOutput: "true",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Rotation via s + s",
      subtitle: "s + s embeds all cyclic shifts of s",
      nodes: [
        { id: "len", title: "Length Equal?", subtitle: "s.size() == goal.size()", kind: "decision", col: 0, row: 0, step: 0 },
        { id: "dbl", title: "Concatenate", subtitle: "doubled = s + s", kind: "state", col: 1, row: 0, step: 1 },
        { id: "fnd", title: "Substring Search", subtitle: "doubled.find(goal)", kind: "decision", col: 2, row: 0, step: 2 },
        { id: "retT", title: "Return true", subtitle: "found at offset 2", kind: "return", col: 3, row: 0, step: -1 },
        { id: "retF", title: "Return false", subtitle: "npos / len mismatch", kind: "warn", col: 2, row: 1, step: 0 }
      ],
      edges: [
        { from: "len", to: "dbl", label: "true", kind: "true" },
        { from: "len", to: "retF", label: "false", kind: "false" },
        { from: "dbl", to: "fnd", label: "" },
        { from: "fnd", to: "retT", label: "found", kind: "true" },
        { from: "fnd", to: "retF", label: "npos", kind: "false" }
      ]
    }
  };
};

// 18. Strings::HashMap on Strings
window.PATTERN_DRYRUNS["Strings::HashMap on Strings"] = function () {
  const s = "paper", t = "title";
  const cpp = `bool isIsomorphic(string s, string t) {
    unordered_map<char, char> m1, m2;
    for (int i = 0; i < (int)s.size(); i++) {
        if ((m1.count(s[i]) && m1[s[i]] != t[i]) ||
            (m2.count(t[i]) && m2[t[i]] != s[i])) {
            return false;
        }
        m1[s[i]] = t[i];
        m2[t[i]] = s[i];
    }
    return true;
}`;
  const steps = [];
  const m1 = new Map(), m2 = new Map();
  const snap = (m, hi) => Array.from(m.entries()).map(([k, v]) => [k, v, k === hi]);
  steps.push({
    line: 2, vars: { s, t },
    desc: "Maintain bijection maps m1 (s→t) and m2 (t→s) so mapping is 1-to-1.",
    state: { arrays: [{ name: "s", cells: s.split('') }, { name: "t", cells: t.split('') }] }
  });
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    const conflict = (m1.has(a) && m1.get(a) !== b) || (m2.has(b) && m2.get(b) !== a);
    m1.set(a, b); m2.set(b, a);
    steps.push({
      line: [4, 8, 9], vars: { i, "s[i]": a, "t[i]": b, conflict },
      cond: { expr: `consistent('${a}' <-> '${b}')`, result: !conflict },
      desc: `i=${i}: map '${a}' ↔ '${b}' (no conflict).`,
      state: {
        arrays: [
          { name: "s", cells: s.split(''), pointers: { i }, active: [i] },
          { name: "t", cells: t.split(''), pointers: { i }, active: [i] }
        ],
        aux: [
          { type: "map", title: "m1 (s -> t)", entries: snap(m1, a) },
          { type: "map", title: "m2 (t -> s)", entries: snap(m2, b) }
        ]
      }
    });
  }
  steps.push({
    line: 11, vars: { valid: true }, ret: "return true",
    desc: `Every character pair formed a consistent bijection → return true.`,
    state: {
      arrays: [{ name: "s", cells: s.split(''), matched: [0,1,2,3,4] }, { name: "t", cells: t.split(''), matched: [0,1,2,3,4] }],
      aux: [{ type: "map", title: "m1 (s -> t)", entries: snap(m1, null) }]
    }
  });
  return {
    title: "HashMap on Strings", topic: "Strings",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: 's = "paper", t = "title"',
    expectedOutput: "true",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Bijective Character Mapping",
      subtitle: "Both s->t and t->s must be consistent",
      nodes: [
        { id: "init", title: "Init 2 Maps", subtitle: "m1(s->t), m2(t->s)", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "Conflict Check", subtitle: "m1[a]!=b || m2[b]!=a", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "bind", title: "Bind Pair", subtitle: "m1[a]=b; m2[b]=a", kind: "state", col: 2, row: 0, step: 2 },
        { id: "retT", title: "Return true", subtitle: "Isomorphic", kind: "return", col: 3, row: 0, step: -1 },
        { id: "retF", title: "Return false", subtitle: "Conflict detected", kind: "warn", col: 2, row: 1, step: 1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "i=0..n-1" },
        { from: "chk", to: "bind", label: "ok", kind: "true" },
        { from: "chk", to: "retF", label: "conflict", kind: "false" },
        { from: "bind", to: "chk", label: "next i", kind: "loop" },
        { from: "bind", to: "retT", label: "done", kind: "return" }
      ]
    }
  };
};

// 19. Strings::Stack-Based Parsing
window.PATTERN_DRYRUNS["Strings::Stack-Based Parsing"] = function () {
  const s = "(1+(2*3)+((8)/4))+1";
  const cpp = `int maxDepth(string s) {
    int depth = 0, maxD = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') {
            depth++;
            maxD = max(maxD, depth);
        } else if (s[i] == ')') {
            depth--;
        }
    }
    return maxD;
}`;
  const steps = [];
  let depth = 0, maxD = 0;
  steps.push({
    line: 2, vars: { depth, maxD },
    desc: "Initialize current nesting depth = 0, maxD = 0.",
    state: { arrays: [{ name: "s", cells: s.split('') }] }
  });
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === ')') {
      if (c === '(') { depth++; maxD = Math.max(maxD, depth); }
      else depth--;
      steps.push({
        line: c === '(' ? [5, 6] : 8, vars: { i, c, depth, maxD },
        cond: { expr: `s[i] == '${c}'`, result: true },
        desc: c === '('
          ? `Found '(' at ${i}: depth++ → ${depth}, maxD = ${maxD}.`
          : `Found ')' at ${i}: close level, depth-- → ${depth}.`,
        state: {
          arrays: [{ name: "s", cells: s.split(''), pointers: { i }, active: [i] }],
          aux: [{ type: "stack", title: "simulated open '(' stack", items: Array(depth).fill('(') }]
        }
      });
    }
  }
  steps.push({
    line: 11, vars: { depth, maxD }, ret: `return ${maxD}`,
    desc: `Scan complete. Maximum parenthesis nesting depth is ${maxD}.`,
    state: { arrays: [{ name: "s", cells: s.split(''), matched: [9, 10] }] }
  });
  return {
    title: "Stack-Based Parsing", topic: "Strings",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: 's = "(1+(2*3)+((8)/4))+1"',
    expectedOutput: "3",
    cpp, vizType: "array", steps,
    diagram: {
      title: "States & Returns — Nesting Depth Counter",
      subtitle: "Tracks virtual open-bracket stack height in O(1) space",
      nodes: [
        { id: "init", title: "Init Counters", subtitle: "depth=0, maxD=0", kind: "start", col: 0, row: 0, step: 0 },
        { id: "sw", title: "Inspect s[i]", subtitle: "'(' vs ')' vs other", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "op", title: "Open '('", subtitle: "depth++; maxD=max(...)", kind: "true", col: 2, row: 0, step: 1 },
        { id: "cl", title: "Close ')'", subtitle: "depth--", kind: "warn", col: 2, row: 1, step: 3 },
        { id: "ret", title: "Return maxD", subtitle: "returns 3", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "sw", label: "for c in s" },
        { from: "sw", to: "op", label: "'('", kind: "true" },
        { from: "sw", to: "cl", label: "')'", kind: "false" },
        { from: "op", to: "sw", label: "next", kind: "loop" },
        { from: "cl", to: "sw", label: "next", kind: "loop" },
        { from: "sw", to: "ret", label: "end", kind: "return" }
      ]
    }
  };
};

// 20. Linked List::Two Pointer: Slow/Fast
window.PATTERN_DRYRUNS["Linked List::Two Pointer: Slow/Fast"] = function () {
  const vals = [1, 2, 3, 4, 5];
  const cpp = `ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}`;
  const mkNodes = (slowIdx, fastIdx, doneIdx = -1) => vals.map((v, i) => ({
    id: `n${i}`, val: v, next: i < vals.length - 1 ? `n${i + 1}` : null,
    state: i === doneIdx ? 'done' : (i === slowIdx || i === fastIdx) ? 'active' : 'normal'
  }));
  const steps = [];
  let s = 0, f = 0;
  steps.push({
    line: [2, 3], vars: { slow: vals[s], fast: vals[f] },
    desc: `Start both slow and fast at head (node ${vals[0]}).`,
    state: { lists: [{ name: "head", nodes: mkNodes(s, f), pointers: { slow: `n${s}`, fast: `n${f}` } }] }
  });
  while (f < vals.length - 1) {
    s += 1; f += 2;
    steps.push({
      line: [5, 6], vars: { slow: vals[s], fast: vals[f] },
      cond: { expr: "fast && fast->next", result: true },
      desc: `slow moves 1 step → ${vals[s]}; fast moves 2 steps → ${vals[f]}.`,
      state: { lists: [{ name: "head", nodes: mkNodes(s, f), pointers: { slow: `n${s}`, fast: `n${f}` } }] }
    });
  }
  steps.push({
    line: 8, vars: { slow: vals[s], fast: vals[f], "fast->next": "nullptr" },
    cond: { expr: "fast && fast->next", result: false },
    ret: `return Node(${vals[s]})`,
    desc: `fast->next is nullptr, loop terminates. slow points to middle node (${vals[s]}).`,
    state: { lists: [{ name: "head", nodes: mkNodes(s, f, s), pointers: { slow: `n${s}`, fast: `n${f}` } }] }
  });
  return {
    title: "Two Pointer: Slow/Fast", topic: "Linked List",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "head = 1 -> 2 -> 3 -> 4 -> 5 -> nullptr",
    expectedOutput: "Node(3)",
    cpp, vizType: "linkedlist", steps,
    diagram: {
      title: "States & Returns — Tortoise & Hare",
      subtitle: "fast travels 2x speed, so when fast ends, slow is at midpoint",
      nodes: [
        { id: "init", title: "Init Both at Head", subtitle: "slow=head, fast=head", kind: "start", col: 0, row: 0, step: 0 },
        { id: "cond", title: "fast && fast->next?", subtitle: "Can advance 2 steps?", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "step", title: "Advance 1x / 2x", subtitle: "slow=next; fast=next->next", kind: "state", col: 2, row: 0, step: 1 },
        { id: "ret", title: "Return slow", subtitle: "returns Node(3)", kind: "return", col: 2, row: 1, step: -1 }
      ],
      edges: [
        { from: "init", to: "cond", label: "" },
        { from: "cond", to: "step", label: "true", kind: "true" },
        { from: "step", to: "cond", label: "loop", kind: "loop" },
        { from: "cond", to: "ret", label: "false", kind: "return" }
      ]
    }
  };
};

// 21. Linked List::Reverse Linked List
window.PATTERN_DRYRUNS["Linked List::Reverse Linked List"] = function () {
  const vals = [1, 2, 3, 4];
  const cpp = `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`;
  const steps = [];
  let prev = -1, curr = 0;
  const buildNodes = (revUpTo, activeIdx) => vals.map((v, i) => ({
    id: `n${i}`, val: v,
    next: i <= revUpTo ? (i === 0 ? null : `n${i - 1}`) : (i < vals.length - 1 ? `n${i + 1}` : null),
    arrow: i <= revUpTo ? 'rev' : 'fwd',
    nextLabel: i <= revUpTo ? (i === 0 ? 'null' : `→${vals[i - 1]}`) : (i < vals.length - 1 ? `→${vals[i + 1]}` : 'null'),
    state: i === activeIdx ? 'active' : (i <= revUpTo ? 'done' : 'normal')
  }));
  steps.push({
    line: [2, 3], vars: { prev: "nullptr", curr: 1 },
    desc: "Initialize prev = nullptr, curr = head (1).",
    state: { lists: [{ name: "list", nodes: buildNodes(-1, 0), pointers: { prev: null, curr: "n0" } }] }
  });
  while (curr < vals.length) {
    const next = curr + 1 < vals.length ? curr + 1 : -1;
    steps.push({
      line: [5, 6], vars: { prev: prev === -1 ? "null" : vals[prev], curr: vals[curr], next: next === -1 ? "null" : vals[next] },
      desc: `Save next=${next === -1 ? "nullptr" : vals[next]}, then flip curr->next to ${prev === -1 ? "nullptr" : vals[prev]}.`,
      state: { lists: [{ name: "list", nodes: buildNodes(curr, curr), pointers: { prev: prev === -1 ? null : `n${prev}`, curr: `n${curr}`, next: next === -1 ? null : `n${next}` } }] }
    });
    prev = curr;
    curr = next === -1 ? vals.length : next;
    steps.push({
      line: [7, 8], vars: { prev: vals[prev], curr: curr < vals.length ? vals[curr] : "null" },
      desc: `Shift pointers forward: prev = ${vals[prev]}, curr = ${curr < vals.length ? vals[curr] : "nullptr"}.`,
      state: { lists: [{ name: "list", nodes: buildNodes(prev, curr), pointers: { prev: `n${prev}`, curr: curr < vals.length ? `n${curr}` : null } }] }
    });
  }
  steps.push({
    line: 10, vars: { prev: vals[prev], curr: "nullptr" }, ret: `return Node(${vals[prev]})`,
    desc: `curr is nullptr. Return prev = Node(${vals[prev]}) as new head: 4 → 3 → 2 → 1 → nullptr.`,
    state: { lists: [{ name: "reversed", nodes: buildNodes(vals.length - 1, -1), pointers: { newHead: `n${prev}` } }] }
  });
  return {
    title: "Reverse Linked List", topic: "Linked List",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "head = 1 -> 2 -> 3 -> 4 -> nullptr",
    expectedOutput: "4 -> 3 -> 2 -> 1 -> nullptr",
    cpp, vizType: "linkedlist", steps,
    diagram: {
      title: "States & Returns — Iterative Pointer Reversal",
      subtitle: "Save next before breaking curr->next",
      nodes: [
        { id: "init", title: "Init Pointers", subtitle: "prev=null, curr=head", kind: "start", col: 0, row: 0, step: 0 },
        { id: "flip", title: "Save & Flip", subtitle: "nxt=curr->next; flip", kind: "state", col: 1, row: 0, step: 1 },
        { id: "adv", title: "Advance", subtitle: "prev=curr; curr=next", kind: "state", col: 2, row: 0, step: 2 },
        { id: "ret", title: "Return prev", subtitle: "new head = Node(4)", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "flip", label: "curr != null" },
        { from: "flip", to: "adv", label: "" },
        { from: "adv", to: "flip", label: "curr != null", kind: "loop" },
        { from: "adv", to: "ret", label: "curr == null", kind: "return" }
      ]
    }
  };
};

// 22. Linked List::Merge Two Lists
window.PATTERN_DRYRUNS["Linked List::Merge Two Lists"] = function () {
  const a = [1, 3, 5], b = [2, 4, 6];
  const cpp = `ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (l1 && l2) {
        if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }
        else { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}`;
  const steps = [];
  let i = 0, j = 0;
  const merged = [];
  const mkState = (actFrom) => ({
    lists: [
      { name: "l1", nodes: a.slice(i).map((v, idx) => ({ id: `a${idx}`, val: v, next: idx + 1 < a.slice(i).length ? `a${idx + 1}` : null, state: actFrom === 'l1' && idx === 0 ? 'active' : 'normal' })), pointers: a.slice(i).length ? { l1: 'a0' } : { l1: null } },
      { name: "l2", nodes: b.slice(j).map((v, idx) => ({ id: `b${idx}`, val: v, next: idx + 1 < b.slice(j).length ? `b${idx + 1}` : null, state: actFrom === 'l2' && idx === 0 ? 'active' : 'normal' })), pointers: b.slice(j).length ? { l2: 'b0' } : { l2: null } },
      { name: "dummy -> merged", nodes: [0, ...merged].map((v, idx, arr2) => ({ id: `m${idx}`, val: idx === 0 ? 'D' : v, next: idx + 1 < arr2.length ? `m${idx + 1}` : null, state: idx === arr2.length - 1 && idx > 0 ? 'done' : 'normal' })), pointers: { tail: `m${merged.length}` } }
    ]
  });
  steps.push({
    line: [2, 3], vars: { l1: a[0], l2: b[0], merged: "[]" },
    desc: "Create sentinel dummy node; tail points to dummy.",
    state: mkState(null)
  });
  while (i < a.length && j < b.length) {
    const pickL1 = a[i] <= b[j];
    const picked = pickL1 ? a[i] : b[j];
    merged.push(picked);
    if (pickL1) i++; else j++;
    steps.push({
      line: pickL1 ? [5, 7] : [6, 7],
      vars: { picked, l1: i < a.length ? a[i] : "null", l2: j < b.length ? b[j] : "null" },
      cond: { expr: `l1->val <= l2->val`, result: pickL1 },
      desc: `Attach ${picked} from ${pickL1 ? 'l1' : 'l2'} to tail->next and advance pointers.`,
      state: mkState(pickL1 ? 'l1' : 'l2')
    });
  }
  while (i < a.length) merged.push(a[i++]);
  while (j < b.length) merged.push(b[j++]);
  steps.push({
    line: [9, 10], vars: { merged: `[${merged.join(',')}]` }, ret: `return dummy.next (${merged[0]})`,
    desc: `Attach remaining tail (${merged[merged.length - 1]}) and return dummy.next.`,
    state: mkState(null)
  });
  return {
    title: "Merge Two Lists", topic: "Linked List",
    complexity: { time: "O(n + m)", space: "O(1)" },
    inputLabel: "l1 = [1, 3, 5], l2 = [2, 4, 6]",
    expectedOutput: "1 -> 2 -> 3 -> 4 -> 5 -> 6",
    cpp, vizType: "linkedlist", steps,
    diagram: {
      title: "States & Returns — Dummy Sentinel Merge",
      subtitle: "Dummy node eliminates empty-head edge cases",
      nodes: [
        { id: "init", title: "Dummy Head", subtitle: "tail = &dummy", kind: "start", col: 0, row: 0, step: 0 },
        { id: "cmp", title: "l1->val <= l2->val?", subtitle: "while l1 && l2", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "p1", title: "Pick l1", subtitle: "tail->next=l1; l1=l1->next", kind: "true", col: 2, row: 0, step: 1 },
        { id: "p2", title: "Pick l2", subtitle: "tail->next=l2; l2=l2->next", kind: "state", col: 2, row: 1, step: 2 },
        { id: "rem", title: "Attach Remainder", subtitle: "tail->next = l1 ? l1 : l2", kind: "base", col: 3, row: 0, step: -1 },
        { id: "ret", title: "Return dummy.next", subtitle: "1->2->3->4->5->6", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "cmp", label: "" },
        { from: "cmp", to: "p1", label: "true", kind: "true" },
        { from: "cmp", to: "p2", label: "false", kind: "false" },
        { from: "p1", to: "cmp", label: "tail=tail->next", kind: "loop" },
        { from: "p2", to: "cmp", label: "tail=tail->next", kind: "loop" },
        { from: "cmp", to: "rem", label: "one null" },
        { from: "rem", to: "ret", label: "", kind: "return" }
      ]
    }
  };
};

// 23. Linked List::Remove / Delete Nodes
window.PATTERN_DRYRUNS["Linked List::Remove / Delete Nodes"] = function () {
  const vals = [6, 1, 6, 3], target = 6;
  const cpp = `ListNode* removeElements(ListNode* head, int target) {
    ListNode dummy(0, head);
    ListNode* prev = &dummy;
    while (prev->next != nullptr) {
        if (prev->next->val == target) {
            prev->next = prev->next->next;
        } else {
            prev = prev->next;
        }
    }
    return dummy.next;
}`;
  const steps = [];
  const list = vals.map((v, i) => ({ id: `n${i}`, val: v, deleted: false }));
  const mk = (prevId, inspectId) => ({
    lists: [{
      name: "dummy -> list",
      nodes: [
        { id: "d", val: "D", next: "n0", state: "normal" },
        ...list.map((nd, idx) => ({
          id: nd.id, val: nd.val,
          next: idx + 1 < list.length ? list[idx + 1].id : null,
          state: nd.deleted ? "removed" : (nd.id === inspectId ? "active" : "normal"),
          arrow: nd.deleted ? "none" : "fwd"
        }))
      ],
      pointers: { prev: prevId }
    }]
  });
  let prevId = "d";
  steps.push({
    line: [2, 3], vars: { prev: "dummy", target },
    desc: `Attach dummy(0) before head so deleting head (${vals[0]}) uses same logic.`,
    state: mk(prevId, null)
  });
  for (let i = 0; i < list.length; i++) {
    const nd = list[i];
    if (nd.val === target) {
      nd.deleted = true;
      steps.push({
        line: [5, 6], vars: { "prev->next": nd.val, target },
        cond: { expr: `prev->next->val == ${target}`, result: true },
        desc: `Found target ${target}: bypass node via prev->next = prev->next->next (keep prev at same node).`,
        state: mk(prevId, nd.id)
      });
    } else {
      steps.push({
        line: 8, vars: { "prev->next": nd.val, target },
        cond: { expr: `prev->next->val == ${target}`, result: false },
        desc: `${nd.val} != ${target}: advance prev → Node(${nd.val}).`,
        state: mk(nd.id, nd.id)
      });
      prevId = nd.id;
    }
  }
  steps.push({
    line: 11, vars: { result: "[1, 3]" }, ret: "return dummy.next (1 -> 3)",
    desc: `Traversal complete. Return dummy.next → [1, 3].`,
    state: {
      lists: [{
        name: "result",
        nodes: [{ id: "r1", val: 1, next: "r2", state: "done" }, { id: "r2", val: 3, next: null, state: "done" }],
        pointers: { head: "r1" }
      }]
    }
  });
  return {
    title: "Remove / Delete Nodes", topic: "Linked List",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "head = [6, 1, 6, 3], target = 6",
    expectedOutput: "1 -> 3 -> nullptr",
    cpp, vizType: "linkedlist", steps,
    diagram: {
      title: "States & Returns — Dummy Sentinel Deletion",
      subtitle: "Only advance prev when node is kept",
      nodes: [
        { id: "init", title: "Dummy Head", subtitle: "dummy->next=head; prev=&dummy", kind: "start", col: 0, row: 0, step: 0 },
        { id: "chk", title: "next->val == target?", subtitle: "while prev->next", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "del", title: "Bypass Node", subtitle: "prev->next = next->next", kind: "warn", col: 2, row: 0, step: 1 },
        { id: "keep", title: "Keep & Advance", subtitle: "prev = prev->next", kind: "true", col: 2, row: 1, step: 2 },
        { id: "ret", title: "Return dummy.next", subtitle: "1 -> 3", kind: "return", col: 3, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "chk", label: "" },
        { from: "chk", to: "del", label: "true", kind: "false" },
        { from: "chk", to: "keep", label: "false", kind: "true" },
        { from: "del", to: "chk", label: "stay", kind: "loop" },
        { from: "keep", to: "chk", label: "next", kind: "loop" },
        { from: "chk", to: "ret", label: "prev->next==null", kind: "return" }
      ]
    }
  };
};

// 24. Linked List::Flatten / Partition
window.PATTERN_DRYRUNS["Linked List::Flatten / Partition"] = function () {
  const vals = [1, 2, 3, 4, 5];
  const cpp = `ListNode* oddEvenList(ListNode* head) {
    ListNode oddD(0), evenD(0);
    ListNode *o = &oddD, *e = &evenD;
    int idx = 1;
    while (head != nullptr) {
        if (idx % 2 == 1) { o->next = head; o = o->next; }
        else { e->next = head; e = e->next; }
        head = head->next;
        idx++;
    }
    e->next = nullptr;
    o->next = evenD.next;
    return oddD.next;
}`;
  const steps = [];
  const odd = [], even = [];
  const mk = (currIdx) => ({
    lists: [
      { name: "odd bucket", nodes: odd.map((v, i) => ({ id: `o${i}`, val: v, next: i + 1 < odd.length ? `o${i + 1}` : null, state: 'active' })), pointers: odd.length ? { o: `o${odd.length - 1}` } : { o: null } },
      { name: "even bucket", nodes: even.map((v, i) => ({ id: `e${i}`, val: v, next: i + 1 < even.length ? `e${i + 1}` : null, state: 'done' })), pointers: even.length ? { e: `e${even.length - 1}` } : { e: null } }
    ]
  });
  steps.push({
    line: [2, 3, 4], vars: { idx: 1, odd: "[]", even: "[]" },
    desc: "Initialize two dummy chains oddD and evenD with tail pointers o and e.",
    state: mk(0)
  });
  for (let i = 0; i < vals.length; i++) {
    const idx = i + 1, isOdd = idx % 2 === 1;
    if (isOdd) odd.push(vals[i]); else even.push(vals[i]);
    steps.push({
      line: isOdd ? [6, 8, 9] : [7, 8, 9],
      vars: { idx, val: vals[i], isOdd, odd: `[${odd}]`, even: `[${even}]` },
      cond: { expr: `idx % 2 == 1 (${idx} % 2)`, result: isOdd },
      desc: `idx=${idx} (node ${vals[i]}): append to ${isOdd ? 'odd' : 'even'} chain.`,
      state: mk(i)
    });
  }
  const combined = [...odd, ...even];
  steps.push({
    line: [11, 12, 13], vars: { result: `[${combined.join(',')}]` }, ret: `return oddD.next (1->3->5->2->4)`,
    desc: `Terminate even tail (e->next=nullptr) to prevent cycles, stitch o->next = evenD.next, return oddD.next.`,
    state: {
      lists: [{
        name: "stitched odd -> even",
        nodes: combined.map((v, i) => ({ id: `c${i}`, val: v, next: i + 1 < combined.length ? `c${i + 1}` : null, state: 'done' })),
        pointers: { head: "c0" }
      }]
    }
  });
  return {
    title: "Flatten / Partition", topic: "Linked List",
    complexity: { time: "O(n)", space: "O(1)" },
    inputLabel: "head = 1 -> 2 -> 3 -> 4 -> 5",
    expectedOutput: "1 -> 3 -> 5 -> 2 -> 4 -> nullptr",
    cpp, vizType: "linkedlist", steps,
    diagram: {
      title: "States & Returns — Two-Chain Partition & Stitch",
      subtitle: "Always null-terminate second chain before stitching",
      nodes: [
        { id: "init", title: "2 Dummy Chains", subtitle: "oddD, evenD, idx=1", kind: "start", col: 0, row: 0, step: 0 },
        { id: "par", title: "idx % 2 == 1 ?", subtitle: "Route node", kind: "decision", col: 1, row: 0, step: 1 },
        { id: "o", title: "Append Odd", subtitle: "o->next=head; o=o->next", kind: "state", col: 2, row: 0, step: 1 },
        { id: "e", title: "Append Even", subtitle: "e->next=head; e=e->next", kind: "state", col: 2, row: 1, step: 2 },
        { id: "st", title: "Stitch Chains", subtitle: "e->next=0; o->next=even", kind: "base", col: 3, row: 0, step: -1 },
        { id: "ret", title: "Return oddD.next", subtitle: "1->3->5->2->4", kind: "return", col: 4, row: 0, step: -1 }
      ],
      edges: [
        { from: "init", to: "par", label: "while head" },
        { from: "par", to: "o", label: "odd", kind: "true" },
        { from: "par", to: "e", label: "even", kind: "false" },
        { from: "o", to: "par", label: "idx++", kind: "loop" },
        { from: "e", to: "par", label: "idx++", kind: "loop" },
        { from: "par", to: "st", label: "head==null" },
        { from: "st", to: "ret", label: "", kind: "return" }
      ]
    }
  };
};
