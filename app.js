
function safeLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch (e) {}
  return fallback;
}

function safeSave(key, value) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch (e) {}
}

function safeGetItem(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

function safeRemoveItem(key) {
  try { localStorage.removeItem(key); } catch (e) {}
}

function escJs(t) {
  return String(t ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

function enterDashboard() {
  safeSave('has_entered_dashboard', 'true');
  document.documentElement.classList.add('entered');
  const landing = document.getElementById('landing-page');
  const dashboard = document.getElementById('app-dashboard');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    landing.style.display = 'none';
    dashboard.style.display = 'block';
    dashboard.style.opacity = '1';
    return;
  }

  landing.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  landing.style.opacity = '0';
  landing.style.transform = 'scale(0.98)';

  setTimeout(() => {
    landing.style.display = 'none';
    dashboard.style.display = 'block';

    requestAnimationFrame(() => {
      dashboard.style.opacity = '1';
    });
  }, 400);
}

function exitDashboard() {
  safeSave('has_entered_dashboard', 'false');
  document.documentElement.classList.remove('entered');
  const landing = document.getElementById('landing-page');
  const dashboard = document.getElementById('app-dashboard');
  if (dashboard) {
    dashboard.style.display = 'none';
    dashboard.style.opacity = '0';
  }
  if (landing) {
    landing.style.display = 'flex';
    landing.style.opacity = '1';
    landing.style.transform = 'none';
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

const PATTERNS = {
  "Arrays": [
    { icon: "view-grid", name: "Sliding Window", desc: "Maintain a window of elements, expand/shrink to find optimal subarray.", template: "int left = 0;\nfor(int right = 0; right < n; right++) {\n    // expand window: add arr[right]\n    while(condition_violated) {\n        // shrink: remove arr[left]\n        left++;\n    }\n    // update answer\n}", problems: [11, 17], difficulty: "Medium" },
    { icon: "arrow-separate-vertical", name: "Two Pointers", desc: "Use two pointers moving towards each other or same direction for O(n) solutions.", template: "sort(arr); // if needed\nint i = 0, j = n-1;\nwhile(i < j) {\n    int sum = arr[i] + arr[j];\n    if(sum == target) return {i,j};\n    else if(sum < target) i++;\n    else j--;\n}", problems: [13, 28, 29], difficulty: "Medium" },
    { icon: "table", name: "Prefix Sum / XOR", desc: "Precompute cumulative sums or XOR for O(1) range queries. Combine with hashmaps.", template: "unordered_map<int,int> mp;\nint prefix = 0;\nfor(int i = 0; i < n; i++) {\n    prefix += arr[i];\n    if(prefix == k) ans++;\n    if(mp.count(prefix - k)) ans += mp[prefix-k];\n    mp[prefix]++;\n}", problems: [17, 30, 31, 38], difficulty: "Medium" },
    { icon: "flash", name: "Kadane's Algorithm", desc: "Find max subarray sum in O(n). Reset running sum when negative.", template: "int curr = 0, ans = INT_MIN;\nfor(int x : arr) {\n    curr += x;\n    ans = max(ans, curr);\n    if(curr < 0) curr = 0;\n}", problems: [16, 37], difficulty: "Easy" },
    { icon: "list-select", name: "Dutch National Flag", desc: "Three-way partitioning with three pointers. Sort 0s, 1s, 2s in one pass.", template: "int lo=0, mid=0, hi=n-1;\nwhile(mid <= hi) {\n    if(arr[mid]==0) swap(arr[lo++],arr[mid++]);\n    else if(arr[mid]==1) mid++;\n    else swap(arr[mid],arr[hi--]);\n}", problems: [14], difficulty: "Medium" },
    { icon: "check", name: "Boyer-Moore Voting", desc: "Find majority element in O(n) time, O(1) space. Majority survives cancellations.", template: "int candidate = 0, votes = 0;\nfor(int x : arr) {\n    if(votes == 0) candidate = x;\n    votes += (x == candidate) ? 1 : -1;\n}", problems: [15, 27], difficulty: "Easy" },
    { icon: "refresh", name: "Array Reversal / Rotation", desc: "Three reverses can rotate by k positions in O(n) without extra space.", template: "k %= n;\nreverse(arr, 0, n-k-1);\nreverse(arr, n-k, n-1);\nreverse(arr, 0, n-1);", problems: [4, 5, 24], difficulty: "Easy" },
    { icon: "cpu", name: "Bit Manipulation (XOR)", desc: "XOR cancels duplicates: find unique element among pairs, or missing numbers.", template: "int xr = 0;\nfor(int x : arr) xr ^= x;\n// xr = unique element", problems: [9, 12], difficulty: "Easy" },
    { icon: "sort-down", name: "Merge Sort Applications", desc: "Count inversions/reverse pairs during merge step of merge sort.", template: "// During merge:\nif(left[i] > right[j]) {\n    count += left.size() - i;\n    merged.push(right[j++]);\n} else merged.push(left[i++]);", problems: [35, 36], difficulty: "Hard" }
  ],
  "Binary Search": [
    { icon: "search", name: "Standard Binary Search", desc: "Search sorted array by halving search space. O(log n) time.", template: "int lo=0, hi=n-1;\nwhile(lo <= hi) {\n    int mid = lo+(hi-lo)/2;\n    if(arr[mid]==target) return mid;\n    else if(arr[mid]<target) lo=mid+1;\n    else hi=mid-1;\n}\nreturn -1;", problems: [39, 42], difficulty: "Easy" },
    { icon: "compass", name: "Lower / Upper Bound", desc: "Find first element ≥ target or last ≤ target. Foundation for BS variants.", template: "int lo=0, hi=n-1, ans=n;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]>=target) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}", problems: [40, 41, 43, 44, 45], difficulty: "Easy" },
    { icon: "refresh", name: "Rotated Array Search", desc: "One half is always sorted in a rotated array. Use that to decide direction.", template: "if(arr[lo]<=arr[mid]) {\n    if(arr[lo]<=target && target<=arr[mid]) hi=mid-1;\n    else lo=mid+1;\n} else { /* right half sorted */ }", problems: [47, 48, 49, 51], difficulty: "Medium" },
    { icon: "key", name: "Binary Search on Answer", desc: "When answer lies in range [lo,hi], binary search for min/max valid answer.", template: "int lo=min_ans, hi=max_ans, ans=-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(isPossible(mid)) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}", problems: [57, 58, 59, 60, 62, 63, 64, 65], difficulty: "Hard" },
    { icon: "flash", name: "Peak Finding", desc: "Move towards the increasing side: a peak must exist there.", template: "int lo=0, hi=n-1;\nwhile(lo<hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]<arr[mid+1]) lo=mid+1;\n    else hi=mid;\n}\nreturn lo;", problems: [46, 55], difficulty: "Medium" },
    { icon: "table", name: "2D Matrix Search", desc: "Flatten sorted 2D matrix or use staircase search from top-right corner.", template: "int lo=0, hi=n*m-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    int val=matrix[mid/m][mid%m];\n    // standard BS\n}", problems: [52, 53, 54, 56], difficulty: "Medium" }
  ],
  "Strings": [
    { icon: "list", name: "Frequency Counting", desc: "Count character frequencies using hashmaps or arrays [26].", template: "unordered_map<char,int> freq;\nfor(char c : s) freq[c]++;\n// or int arr[26] = {0};", problems: [76, 77], difficulty: "Easy" },
    { icon: "refresh", name: "String Reversal / Rotation", desc: "s+s contains all rotations. Reverse words by reversing each word then the whole string.", template: "if(s.size()==t.size() && (s+s).find(t)!=npos)\n    return true;", problems: [71, 75], difficulty: "Easy" },
    { icon: "code", name: "HashMap on Strings", desc: "Map characters between strings for isomorphic checks or sliding window on substrings.", template: "unordered_map<char,char> mp1, mp2;\nfor(int i=0; i<n; i++) {\n    if(mp1[s[i]]!=t[i]) return false;\n    mp1[s[i]]=t[i]; mp2[t[i]]=s[i];\n}", problems: [74, 81], difficulty: "Medium" },
    { icon: "terminal", name: "Stack-Based Parsing", desc: "Stack/counter for bracket matching, nesting depth, expression parsing.", template: "int depth=0, maxD=0;\nfor(char c:s) {\n    if(c=='(') {depth++; maxD=max(maxD,depth);}\n    else if(c==')') depth--;\n}", problems: [70, 78], difficulty: "Easy" }
  ],
  "Linked List": [
    { icon: "arrow-separate-vertical", name: "Two Pointer: Slow/Fast", desc: "Floyd's cycle detection. Slow moves 1 step, fast moves 2. Detect cycle, find middle, find nth from end.", template: "ListNode* slow = head;\nListNode* fast = head;\nwhile(fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n}\n// slow is at middle", problems: [85, 94, 95, 96, 97], difficulty: "Easy" },
    { icon: "refresh", name: "Reverse Linked List", desc: "Iteratively reverse by maintaining prev, curr, next pointers. Foundation for many LL problems.", template: "ListNode* prev = nullptr;\nListNode* curr = head;\nwhile(curr) {\n    ListNode* next = curr->next;\n    curr->next = prev;\n    prev = curr;\n    curr = next;\n}\nreturn prev;", problems: [86, 87, 105], difficulty: "Easy" },
    { icon: "git-fork", name: "Merge Two Lists", desc: "Merge two sorted linked lists using dummy node technique. Key building block.", template: "ListNode dummy(0);\nListNode* tail = &dummy;\nwhile(l1 && l2) {\n    if(l1->val <= l2->val) {\n        tail->next = l1; l1 = l1->next;\n    } else {\n        tail->next = l2; l2 = l2->next;\n    }\n    tail = tail->next;\n}\ntail->next = l1 ? l1 : l2;", problems: [88, 89], difficulty: "Easy" },
    { icon: "trash", name: "Remove / Delete Nodes", desc: "Use dummy head to handle edge cases. Skip nodes by adjusting next pointers.", template: "ListNode dummy(0, head);\nListNode* prev = &dummy;\nwhile(prev->next) {\n    if(prev->next->val == target)\n        prev->next = prev->next->next;\n    else prev = prev->next;\n}\nreturn dummy.next;", problems: [90, 91, 92, 93], difficulty: "Medium" },
    { icon: "view-grid", name: "Flatten / Partition", desc: "Rearrange list nodes: odd/even positions, partition around pivot, flatten multilevel.", template: "ListNode odd(0), even(0);\nListNode *o=&odd, *e=&even;\nint idx = 1;\nwhile(head) {\n    if(idx%2) { o->next=head; o=o->next; }\n    else { e->next=head; e=e->next; }\n    head=head->next; idx++;\n}\ne->next=nullptr; o->next=even.next;\nreturn odd.next;", problems: [100, 101, 102], difficulty: "Medium" }
  ],
  "Recursion": [
    { icon: "repeat", name: "Backtracking", desc: "Try all choices, undo (backtrack) if path doesn't lead to solution. Permutations, combinations, subsets.", template: "void backtrack(state, choices) {\n    if(isComplete(state)) {\n        results.push(state);\n        return;\n    }\n    for(choice : choices) {\n        make(choice);\n        backtrack(state, remaining);\n        undo(choice); // backtrack\n    }\n}", problems: [109, 110, 111, 112, 113], difficulty: "Medium" },
    { icon: "frame-simple", name: "Subset / Powerset", desc: "Generate all subsets: pick or skip each element. 2^n subsets total.", template: "void subsets(arr, idx, current, result) {\n    if(idx == n) {\n        result.push(current);\n        return;\n    }\n    subsets(arr, idx+1, current, result);\n    current.push(arr[idx]);\n    subsets(arr, idx+1, current, result);\n    current.pop();\n}", problems: [114, 115, 116, 117], difficulty: "Medium" },
    { icon: "list-select", name: "Permutations", desc: "Generate all orderings by swapping or choosing from remaining elements.", template: "void permute(arr, start) {\n    if(start == n) {\n        result.push(arr); return;\n    }\n    for(int i = start; i < n; i++) {\n        swap(arr[start], arr[i]);\n        permute(arr, start+1);\n        swap(arr[start], arr[i]);\n    }\n}", problems: [118, 119, 120], difficulty: "Medium" },
    { icon: "table", name: "Combination Sum", desc: "Find combinations that sum to target. Use index to avoid duplicates.", template: "void combo(arr, target, idx, curr, res) {\n    if(target == 0) { res.push(curr); return; }\n    if(target < 0 || idx == n) return;\n    for(int i = idx; i < n; i++) {\n        curr.push(arr[i]);\n        combo(arr, target-arr[i], i, curr, res);\n        curr.pop();\n    }\n}", problems: [121, 122, 123], difficulty: "Medium" },
    { icon: "table", name: "N-Queens / Constraint Satisfaction", desc: "Place items on board with constraints. Check validity, backtrack if invalid.", template: "void solve(board, row) {\n    if(row == n) { result.push(board); return; }\n    for(int col = 0; col < n; col++) {\n        if(isSafe(board, row, col)) {\n            board[row][col] = 'Q';\n            solve(board, row+1);\n            board[row][col] = '.';\n        }\n    }\n}", problems: [127, 128], difficulty: "Hard" }
  ],
  "Bit Manipulation": [
    { icon: "cpu", name: "XOR Properties", desc: "x^x=0, x^0=x. Find single number, missing number. XOR is associative & commutative.", template: "int xr = 0;\nfor(int x : arr) xr ^= x;\n// Single number: xr\n// Two unique: split using rightmost set bit\nint bit = xr & (-xr);", problems: [133, 134, 135, 136], difficulty: "Easy" },
    { icon: "code", name: "Bit Masking", desc: "Use AND, OR, shifts to check/set/clear bits. Count set bits with Brian Kernighan's.", template: "// Count set bits (Brian Kernighan)\nint count = 0;\nwhile(n) {\n    n = n & (n-1);\n    count++;\n}", problems: [137, 138, 139], difficulty: "Easy" },
    { icon: "flash", name: "Power of Two / Subset Enum", desc: "n & (n-1)==0 checks power of 2. Iterate bitmasks for subset enumeration.", template: "bool isPow2 = n > 0 && (n & (n-1)) == 0;\n// Enumerate subsets of mask\nfor(int sub = mask; sub > 0;\n    sub = (sub-1) & mask) {\n    // process subset\n}", problems: [140, 141, 142, 143], difficulty: "Medium" },
    { icon: "terminal", name: "Divide Without Division", desc: "Use bit shifts for division. Handle overflow and sign carefully.", template: "long long dividend = abs(a), divisor = abs(b);\nlong long ans = 0;\nfor(int i = 31; i >= 0; i--) {\n    if((dividend >> i) >= divisor) {\n        ans += (1LL << i);\n        dividend -= (divisor << i);\n    }\n}", problems: [144, 145], difficulty: "Medium" }
  ],
  "Stack & Queues": [
    { icon: "list", name: "Monotonic Stack", desc: "Maintain stack in increasing/decreasing order. Find next greater/smaller element in O(n).", template: "stack<int> st;\nfor(int i = n-1; i >= 0; i--) {\n    while(!st.empty() && st.top() <= arr[i])\n        st.pop();\n    nge[i] = st.empty() ? -1 : st.top();\n    st.push(arr[i]);\n}", problems: [146, 147, 148, 149, 150], difficulty: "Medium" },
    { icon: "check", name: "Balanced Parentheses", desc: "Use stack to match opening/closing brackets. Track minimum additions needed.", template: "stack<char> st;\nfor(char c : s) {\n    if(c=='(' || c=='{' || c=='[')\n        st.push(c);\n    else {\n        if(st.empty() || !match(st.top(),c))\n            return false;\n        st.pop();\n    }\n}\nreturn st.empty();", problems: [151, 152, 153], difficulty: "Easy" },
    { icon: "frame-simple", name: "Largest Rectangle / Histogram", desc: "Use monotonic stack to find boundaries where bar can extend left and right.", template: "stack<int> st;\nint maxArea = 0;\nfor(int i = 0; i <= n; i++) {\n    while(!st.empty() &&\n        (i==n || h[st.top()] >= h[i])) {\n        int height = h[st.top()]; st.pop();\n        int w = st.empty() ? i : i-st.top()-1;\n        maxArea = max(maxArea, height * w);\n    }\n    st.push(i);\n}", problems: [158, 159], difficulty: "Hard" },
    { icon: "view-grid", name: "Sliding Window Maximum (Deque)", desc: "Use deque to maintain max in current window. Remove stale and smaller elements.", template: "deque<int> dq;\nfor(int i = 0; i < n; i++) {\n    if(!dq.empty() && dq.front() <= i-k)\n        dq.pop_front();\n    while(!dq.empty() && arr[dq.back()]<=arr[i])\n        dq.pop_back();\n    dq.push_back(i);\n    if(i >= k-1) result.push(arr[dq.front()]);\n}", problems: [160], difficulty: "Hard" },
    { icon: "database", name: "LRU Cache Design", desc: "Combine hashmap with doubly linked list for O(1) get and put.", template: "class LRUCache {\n    list<pair<int,int>> dll;\n    unordered_map<int, list::iterator> mp;\n    int get(int key) {\n        if(!mp.count(key)) return -1;\n        dll.splice(dll.begin(), dll, mp[key]);\n        return mp[key]->second;\n    }\n};", problems: [161], difficulty: "Hard" }
  ],
  "Sliding Window": [
    { icon: "view-grid", name: "Variable-Size Window", desc: "Expand right, shrink left when constraint violated. Track best answer.", template: "int left = 0, maxLen = 0;\nmap<char,int> freq;\nfor(int right = 0; right < n; right++) {\n    freq[s[right]]++;\n    while(freq.size() > k) {\n        freq[s[left]]--;\n        if(freq[s[left]]==0) freq.erase(s[left]);\n        left++;\n    }\n    maxLen = max(maxLen, right-left+1);\n}", problems: [170, 171, 172, 173], difficulty: "Medium" },
    { icon: "frame-simple", name: "Fixed-Size Window", desc: "Maintain exactly k-size window. Add right, remove left as window slides.", template: "for(int i = 0; i < k; i++) sum += arr[i];\nint best = sum;\nfor(int i = k; i < n; i++) {\n    sum += arr[i] - arr[i-k];\n    best = max(best, sum);\n}", problems: [174, 175], difficulty: "Easy" },
    { icon: "list", name: "Window with HashMap", desc: "Track frequencies in window. Count valid subarrays meeting conditions.", template: "unordered_map<int,int> freq;\nint left = 0, count = 0;\nfor(int right = 0; right < n; right++) {\n    freq[arr[right]]++;\n    while(freq[arr[right]] > 1) {\n        freq[arr[left]]--; left++;\n    }\n    count += right - left + 1;\n}", problems: [176, 177, 178], difficulty: "Medium" },
    { icon: "search", name: "Minimum Window Substring", desc: "Find smallest window containing all target chars. Shrink after all found.", template: "int have=0, need=t.size(), left=0;\nfor(int right=0; right<n; right++) {\n    if(--required[s[right]] >= 0) have++;\n    while(have == need) {\n        // update min window\n        if(++required[s[left]] > 0) have--;\n        left++;\n    }\n}", problems: [179, 180], difficulty: "Hard" }
  ],
  "Heaps": [
    { icon: "star", name: "Top-K Elements", desc: "Use min-heap of size K for K largest. Max-heap for K smallest.", template: "priority_queue<int, vector<int>,\n    greater<int>> minHeap;\nfor(int x : arr) {\n    minHeap.push(x);\n    if(minHeap.size() > k) minHeap.pop();\n}\n// top = Kth largest", problems: [181, 182, 183, 184], difficulty: "Medium" },
    { icon: "sort-down", name: "Merge K Sorted Lists", desc: "Use min-heap to merge K sorted lists. Always extract minimum from K heads.", template: "priority_queue<pair<int,int>,\n    vector<pair<int,int>>, greater<>> pq;\nfor(int i=0; i<k; i++)\n    pq.push({lists[i][0], i});\nwhile(!pq.empty()) {\n    auto [val, idx] = pq.top(); pq.pop();\n    result.push(val);\n    // push next element from same list\n}", problems: [185, 186], difficulty: "Hard" },
    { icon: "arrow-separate-vertical", name: "Running Median", desc: "Two heaps: max-heap for lower half, min-heap for upper. Balance sizes.", template: "priority_queue<int> maxH;\npriority_queue<int,vector<int>,greater<>> minH;\nvoid add(int num) {\n    maxH.push(num);\n    minH.push(maxH.top()); maxH.pop();\n    if(minH.size() > maxH.size()) {\n        maxH.push(minH.top()); minH.pop();\n    }\n}", problems: [187, 188], difficulty: "Hard" },
    { icon: "calendar", name: "Heap-Based Scheduling", desc: "Use heaps for task scheduling, meeting rooms: sort and process greedily.", template: "sort(intervals);\npriority_queue<int,vector<int>,greater<>> pq;\nfor(auto& iv : intervals) {\n    if(!pq.empty() && pq.top()<=iv[0])\n        pq.pop();\n    pq.push(iv[1]);\n}\nreturn pq.size();", problems: [189, 190], difficulty: "Medium" }
  ],
  "Greedy": [
    { icon: "calendar", name: "Interval Scheduling", desc: "Sort intervals by end time. Greedily select non-overlapping intervals.", template: "sort(intervals, by end time);\nint count=1, end=intervals[0][1];\nfor(int i=1; i<n; i++) {\n    if(intervals[i][0] >= end) {\n        count++;\n        end = intervals[i][1];\n    }\n}", problems: [197, 198, 199], difficulty: "Medium" },
    { icon: "arrow-right", name: "Jump Game", desc: "Track farthest reachable index. If current > farthest, can't reach end.", template: "int farthest = 0;\nfor(int i = 0; i < n; i++) {\n    if(i > farthest) return false;\n    farthest = max(farthest, i + arr[i]);\n}", problems: [200, 201], difficulty: "Medium" },
    { icon: "list-select", name: "Assign / Matching", desc: "Sort both arrays. Greedily match smallest satisfying element.", template: "sort(children); sort(cookies);\nint i=0, j=0;\nwhile(i<m && j<n) {\n    if(cookies[j] >= children[i]) i++;\n    j++;\n}\nreturn i;", problems: [202, 203], difficulty: "Easy" },
    { icon: "flash", name: "Fractional Knapsack", desc: "Sort by value/weight ratio. Take highest ratio items first.", template: "sort(items, by val/wt desc);\ndouble rem = capacity;\nfor(auto& item : items) {\n    if(item.wt <= rem) {\n        total += item.val;\n        rem -= item.wt;\n    } else {\n        total += item.val*(rem/item.wt);\n        break;\n    }\n}", problems: [204, 205, 206], difficulty: "Medium" }
  ],
  "Binary Trees": [
    { icon: "git-fork", name: "DFS Traversals", desc: "Preorder (root-L-R), Inorder (L-root-R), Postorder (L-R-root). Recursive or iterative.", template: "void inorder(Node* root) {\n    if(!root) return;\n    inorder(root->left);\n    visit(root->val);\n    inorder(root->right);\n}", problems: [209, 210, 211, 212, 213], difficulty: "Easy" },
    { icon: "list", name: "BFS / Level Order", desc: "Use queue for level-by-level traversal. Process all nodes at current level before next.", template: "queue<Node*> q;\nq.push(root);\nwhile(!q.empty()) {\n    int sz = q.size();\n    for(int i=0; i<sz; i++) {\n        auto node = q.front(); q.pop();\n        if(node->left) q.push(node->left);\n        if(node->right) q.push(node->right);\n    }\n}", problems: [214, 215], difficulty: "Medium" },
    { icon: "compass", name: "Height & Diameter", desc: "Height = 1 + max(left, right). Diameter = max path = leftH + rightH at any node.", template: "int diameter = 0;\nint height(Node* root) {\n    if(!root) return 0;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    diameter = max(diameter, lh+rh);\n    return 1 + max(lh, rh);\n}", problems: [216, 217, 218], difficulty: "Easy" },
    { icon: "arrow-separate-vertical", name: "Symmetric / Mirror Check", desc: "Two trees are mirrors if roots match and left mirrors right subtree.", template: "bool isMirror(Node* a, Node* b) {\n    if(!a && !b) return true;\n    if(!a || !b) return false;\n    return a->val==b->val\n        && isMirror(a->left, b->right)\n        && isMirror(a->right, b->left);\n}", problems: [219, 220], difficulty: "Easy" },
    { icon: "share-android", name: "Lowest Common Ancestor", desc: "If node matches p or q, return it. Check left & right subtrees.", template: "Node* lca(Node* root, Node* p, Node* q) {\n    if(!root || root==p || root==q)\n        return root;\n    auto L = lca(root->left, p, q);\n    auto R = lca(root->right, p, q);\n    if(L && R) return root;\n    return L ? L : R;\n}", problems: [230, 231, 232], difficulty: "Medium" },
    { icon: "bookmark", name: "Path Sum / Root-to-Leaf", desc: "Track sum along path. At leaf, check if target reached.", template: "void pathSum(Node* root, int target,\n    vector<int>& path, vector<vector<int>>& res) {\n    if(!root) return;\n    path.push_back(root->val);\n    if(!root->left && !root->right\n        && target==root->val)\n        res.push_back(path);\n    pathSum(root->left, target-root->val,\n        path, res);\n    pathSum(root->right, target-root->val,\n        path, res);\n    path.pop_back();\n}", problems: [221, 222, 223], difficulty: "Medium" },
    { icon: "code", name: "Serialize / Deserialize", desc: "Convert tree to string and reconstruct. Use preorder + null markers.", template: "string serialize(Node* root) {\n    if(!root) return \"N\";\n    return to_string(root->val) + \",\"\n        + serialize(root->left) + \",\"\n        + serialize(root->right);\n}", problems: [237, 238], difficulty: "Hard" }
  ],
  "BST": [
    { icon: "search", name: "BST Search & Insert", desc: "Go left if target < node, right if >. O(h) time.", template: "Node* search(Node* root, int val) {\n    if(!root || root->val==val) return root;\n    if(val < root->val)\n        return search(root->left, val);\n    return search(root->right, val);\n}", problems: [244, 245, 246], difficulty: "Easy" },
    { icon: "sort-down", name: "Inorder = Sorted Order", desc: "Inorder traversal of BST gives sorted sequence. Use for validation or Kth element.", template: "int kthSmallest(Node* root, int k) {\n    stack<Node*> st;\n    while(true) {\n        while(root) { st.push(root); root=root->left; }\n        root = st.top(); st.pop();\n        if(--k == 0) return root->val;\n        root = root->right;\n    }\n}", problems: [247, 248, 249], difficulty: "Medium" },
    { icon: "check", name: "Validate BST", desc: "Each node must be in valid range (min, max). Update bounds recursively.", template: "bool isValid(Node* root,\n    long lo=LONG_MIN, long hi=LONG_MAX) {\n    if(!root) return true;\n    if(root->val<=lo || root->val>=hi)\n        return false;\n    return isValid(root->left, lo, root->val)\n        && isValid(root->right, root->val, hi);\n}", problems: [250, 251], difficulty: "Medium" },
    { icon: "git-fork", name: "BST LCA", desc: "If both < node go left; both > go right; otherwise current is LCA.", template: "Node* lcaBST(Node* root, int p, int q) {\n    if(p<root->val && q<root->val)\n        return lcaBST(root->left, p, q);\n    if(p>root->val && q>root->val)\n        return lcaBST(root->right, p, q);\n    return root;\n}", problems: [252, 253], difficulty: "Medium" },
    { icon: "cube", name: "Construct BST", desc: "Build from preorder using range bounds, or from sorted array picking mid.", template: "Node* build(vector<int>& arr, int lo, int hi) {\n    if(lo > hi) return nullptr;\n    int mid = (lo+hi)/2;\n    auto node = new Node(arr[mid]);\n    node->left = build(arr, lo, mid-1);\n    node->right = build(arr, mid+1, hi);\n    return node;\n}", problems: [254, 255, 256], difficulty: "Medium" }
  ],
  "Graphs": [
    { icon: "share-android", name: "BFS: Breadth-First Search", desc: "Explore level by level using queue. Shortest path in unweighted graph.", template: "queue<int> q;\nvector<bool> vis(n, false);\nq.push(start); vis[start]=true;\nwhile(!q.empty()) {\n    int u = q.front(); q.pop();\n    for(int v : adj[u]) {\n        if(!vis[v]) {\n            vis[v]=true; q.push(v);\n        }\n    }\n}", problems: [259, 260, 261, 262], difficulty: "Medium" },
    { icon: "git-fork", name: "DFS: Depth-First Search", desc: "Explore deep, then backtrack. Detect cycles, find components.", template: "vector<bool> vis(n, false);\nvoid dfs(int u) {\n    vis[u] = true;\n    for(int v : adj[u])\n        if(!vis[v]) dfs(v);\n}", problems: [263, 264, 265, 266], difficulty: "Medium" },
    { icon: "repeat", name: "Cycle Detection", desc: "Directed: 3-color DFS. Undirected: parent tracking.", template: "// Directed (3 colors)\nbool hasCycle(int u, vector<int>& color) {\n    color[u]=1; // gray\n    for(int v : adj[u]) {\n        if(color[v]==1) return true;\n        if(color[v]==0 && hasCycle(v,color))\n            return true;\n    }\n    color[u]=2; return false;\n}", problems: [267, 268, 269], difficulty: "Medium" },
    { icon: "list-select", name: "Topological Sort", desc: "Order vertices so every u to v has u before v. Kahn's BFS or DFS post-order.", template: "// Kahn's (BFS)\nvector<int> indeg(n, 0);\nfor edges: indeg[v]++;\nqueue<int> q;\nfor(int i=0;i<n;i++)\n    if(indeg[i]==0) q.push(i);\nwhile(!q.empty()) {\n    int u=q.front(); q.pop();\n    order.push(u);\n    for(int v:adj[u])\n        if(--indeg[v]==0) q.push(v);\n}", problems: [270, 271, 272], difficulty: "Medium" },
    { icon: "compass", name: "Dijkstra: Shortest Path", desc: "Greedy BFS with min-heap. Non-negative weighted graphs.", template: "vector<int> dist(n, INT_MAX);\npriority_queue<pair<int,int>,\n    vector<pair<int,int>>, greater<>> pq;\ndist[src]=0; pq.push({0,src});\nwhile(!pq.empty()) {\n    auto [d,u]=pq.top(); pq.pop();\n    if(d>dist[u]) continue;\n    for(auto [v,w]:adj[u])\n        if(dist[u]+w < dist[v]) {\n            dist[v]=dist[u]+w;\n            pq.push({dist[v],v});\n        }\n}", problems: [284, 285, 286], difficulty: "Hard" },
    { icon: "database", name: "Union-Find / DSU", desc: "Track connected components. Union by rank + path compression ~ O(1).", template: "int find(int x) {\n    if(par[x]!=x) par[x]=find(par[x]);\n    return par[x];\n}\nvoid unite(int a, int b) {\n    a=find(a); b=find(b);\n    if(a==b) return;\n    if(rnk[a]<rnk[b]) swap(a,b);\n    par[b]=a;\n    if(rnk[a]==rnk[b]) rnk[a]++;\n}", problems: [287, 288, 289], difficulty: "Medium" },
    { icon: "table", name: "Grid BFS/DFS", desc: "Treat 2D grid as graph. 4-directional neighbors. Count islands, shortest path.", template: "int dx[]={0,0,1,-1}, dy[]={1,-1,0,0};\nvoid bfs(grid, sr, sc) {\n    queue<pair<int,int>> q;\n    q.push({sr,sc}); grid[sr][sc]='0';\n    while(!q.empty()) {\n        auto [r,c]=q.front(); q.pop();\n        for(int d=0;d<4;d++) {\n            int nr=r+dx[d], nc=c+dy[d];\n            if(valid && grid[nr][nc]=='1') {\n                grid[nr][nc]='0';\n                q.push({nr,nc});\n            }\n        }\n    }\n}", problems: [273, 274, 275, 276], difficulty: "Medium" }
  ],
  "Dynamic Programming": [
    { icon: "brain", name: "1D DP: Linear", desc: "dp[i] depends on previous states. Fibonacci, stairs, house robber.", template: "dp[0]=base0; dp[1]=base1;\nfor(int i=2; i<=n; i++)\n    dp[i] = dp[i-1] + dp[i-2];", problems: [301, 302, 303, 304], difficulty: "Easy" },
    { icon: "view-grid", name: "Knapsack Variants", desc: "0/1: pick or skip. Unbounded: can reuse. Track by weight capacity.", template: "for(int i=1; i<=n; i++)\n    for(int w=0; w<=W; w++) {\n        dp[i][w] = dp[i-1][w];\n        if(wt[i-1] <= w)\n            dp[i][w] = max(dp[i][w],\n                dp[i-1][w-wt[i-1]] + val[i-1]);\n    }", problems: [305, 306, 307, 308], difficulty: "Medium" },
    { icon: "table", name: "Grid DP", desc: "Count paths or min cost in grid. dp[i][j] from top and left.", template: "for(int i=0; i<m; i++)\n    for(int j=0; j<n; j++) {\n        int top = i>0 ? dp[i-1][j] : INT_MAX;\n        int left = j>0 ? dp[i][j-1] : INT_MAX;\n        dp[i][j] = grid[i][j] + min(top,left);\n    }", problems: [309, 310, 311], difficulty: "Medium" },
    { icon: "notes", name: "String DP: LCS / Edit Dist", desc: "Compare two strings. dp[i][j] = answer for s[0..i], t[0..j].", template: "for(int i=1; i<=m; i++)\n    for(int j=1; j<=n; j++) {\n        if(s[i-1]==t[j-1])\n            dp[i][j] = dp[i-1][j-1]+1;\n        else\n            dp[i][j] = max(dp[i-1][j],dp[i][j-1]);\n    }", problems: [312, 313, 314, 315], difficulty: "Medium" },
    { icon: "flash", name: "Longest Increasing Subsequence", desc: "dp[i] = LIS ending at i. O(n²) DP or O(n log n) with binary search.", template: "vector<int> tails;\nfor(int x : arr) {\n    auto it = lower_bound(tails.begin(),\n        tails.end(), x);\n    if(it==tails.end()) tails.push_back(x);\n    else *it = x;\n}\nreturn tails.size();", problems: [316, 317], difficulty: "Medium" },
    { icon: "frame-simple", name: "Partition / Subset Sum", desc: "Can array be split into subsets with equal sum? Target = sum/2.", template: "int target = sum/2;\nvector<bool> dp(target+1, false);\ndp[0] = true;\nfor(int num : arr)\n    for(int j=target; j>=num; j--)\n        dp[j] = dp[j] || dp[j-num];", problems: [318, 319, 320], difficulty: "Medium" },
    { icon: "cube", name: "MCM: Matrix Chain", desc: "Split range [i..j] at every k. Try all partitions for optimal cost.", template: "for(int len=2; len<=n; len++)\n    for(int i=0; i+len-1<n; i++) {\n        int j=i+len-1;\n        dp[i][j] = INT_MAX;\n        for(int k=i; k<j; k++)\n            dp[i][j] = min(dp[i][j],\n                dp[i][k]+dp[k+1][j]+cost);\n    }", problems: [321, 322, 323], difficulty: "Hard" },
    { icon: "star", name: "DP on Stocks", desc: "Track states: buy/sell/cooldown. Transition between states across days.", template: "int buy=-prices[0], sell=0, cool=0;\nfor(int i=1; i<n; i++) {\n    int nb = max(buy, cool-prices[i]);\n    int ns = buy + prices[i];\n    cool = max(cool, sell);\n    buy=nb; sell=ns;\n}", problems: [324, 325, 326, 327], difficulty: "Medium" }
  ],
  "Tries": [
    { icon: "git-fork", name: "Trie Insert & Search", desc: "Character-by-character tree. Insert/search in O(L). Prefix matching.", template: "struct TrieNode {\n    TrieNode* ch[26] = {};\n    bool isEnd = false;\n};\nvoid insert(string& word) {\n    TrieNode* node = root;\n    for(char c : word) {\n        if(!node->ch[c-'a'])\n            node->ch[c-'a'] = new TrieNode();\n        node = node->ch[c-'a'];\n    }\n    node->isEnd = true;\n}", problems: [351, 352, 353], difficulty: "Medium" },
    { icon: "cpu", name: "XOR Trie: Maximum XOR", desc: "Insert numbers as 32-bit paths. Choose opposite bit for max XOR.", template: "void insert(int num) {\n    TrieNode* node = root;\n    for(int i=31; i>=0; i--) {\n        int bit = (num>>i)&1;\n        if(!node->ch[bit])\n            node->ch[bit] = new TrieNode();\n        node = node->ch[bit];\n    }\n}", problems: [354, 355, 356], difficulty: "Hard" }
  ],
  "Strings Hard": [
    { icon: "search", name: "KMP: Pattern Matching", desc: "Build LPS array. Match pattern in O(n+m) without backtracking text pointer.", template: "vector<int> buildLPS(string& pat) {\n    int n=pat.size();\n    vector<int> lps(n, 0);\n    int len=0, i=1;\n    while(i < n) {\n        if(pat[i]==pat[len]) lps[i++]=++len;\n        else {\n            if(len) len=lps[len-1];\n            else lps[i++]=0;\n        }\n    }\n    return lps;\n}", problems: [359, 360, 361], difficulty: "Hard" },
    { icon: "code", name: "Z Algorithm", desc: "z[i] = longest substring from i matching prefix. O(n) pattern search.", template: "vector<int> zFunc(string& s) {\n    int n=s.size();\n    vector<int> z(n, 0);\n    int l=0, r=0;\n    for(int i=1; i<n; i++) {\n        if(i<r) z[i]=min(r-i, z[i-l]);\n        while(i+z[i]<n && s[z[i]]==s[i+z[i]])\n            z[i]++;\n        if(i+z[i]>r) { l=i; r=i+z[i]; }\n    }\n    return z;\n}", problems: [359], difficulty: "Hard" },
    { icon: "refresh", name: "Palindrome Construction", desc: "Find longest palindromic prefix via KMP. Add minimum chars to make palindrome.", template: "string rev = s;\nreverse(rev.begin(), rev.end());\nstring temp = s + '$' + rev;\nvector<int> lps = buildLPS(temp);\nstring toAdd = s.substr(lps.back());\nreverse(toAdd.begin(), toAdd.end());\nreturn toAdd + s;", problems: [360, 361], difficulty: "Hard" }
  ]
};



const SUBJECTS = [
  {
    id: 'os', icon: 'OS', name: 'Operating Systems',
    noteFile: 'os_linux_16_interactive_excalidraw_whiteboards (1).html',
    nodes: [
      { title: 'Process Management', noteTopic: 'OS-02', desc: 'Processes, threads, PCB, context switching, IPC.', topics: ['Process vs Thread','PCB','Process States','Context Switching','IPC'],
        topicNotes: { 'Process vs Thread': 'OS-02', 'PCB': 'OS-02', 'Process States': 'OS-02', 'Context Switching': 'OS-02', 'IPC': 'OS-06' },
        concepts: ['Process = program in execution; Thread = lightweight unit within a process sharing the same address space','PCB stores: PID, PC, registers, memory maps, open files, scheduling info','5 states: New, Ready, Running, Waiting, Terminated. Zombie = terminated but not reaped by parent','Context switch: save current PCB, load next PCB — pure overhead, no useful work','IPC mechanisms: Pipes (half-duplex), Shared Memory (fastest), Message Queues, Sockets, Signals','User threads mapped to kernel threads: Many-to-One, One-to-One, Many-to-Many','Race condition: outcome depends on execution order. Mutex vs Semaphore vs Spinlock','Critical section: only one process at a time; requires mutual exclusion + progress + bounded waiting'],
        questions: ['What is the difference between a process and a thread?','What are the five process states and transitions between them?','What is a zombie process and how is it handled?','Explain context switching: what gets saved/restored?','What is a PCB and what does it contain?','What are the different IPC mechanisms (pipes, shared memory, message queues, sockets)?','What is the difference between user-level and kernel-level threads?','What is a race condition? How do semaphores prevent it?','Explain Mutex vs Semaphore vs Spinlock.','What is a critical section and how is it protected?']
      },
      { title: 'CPU Scheduling', noteTopic: 'OS-03', desc: 'FCFS, SJF, SRTF, Round Robin, Priority, MLFQ.', topics: ['FCFS','SJF/SRTF','Round Robin','Priority','MLFQ'],
        topicNotes: { 'FCFS': 'OS-03', 'SJF/SRTF': 'OS-03', 'Round Robin': 'OS-04', 'Priority': 'OS-04', 'MLFQ': 'OS-04' },
        concepts: ['Non-preemptive: process runs until it voluntarily relinquishes CPU (FCFS, non-preemptive SJF)','Preemptive: OS can forcibly take CPU (SRTF, RR, Preemptive Priority)','FCFS: simple, convoy effect. SJF: optimal average wait, needs burst time prediction','Round Robin: time quantum q; if q large = FCFS; if q small = high context-switch overhead','Starvation in Priority scheduling; solved by Aging (gradually increase priority of waiting processes)','MLFQ: multiple queues with decreasing priority; new jobs start at top, drop down if they run too long','Dispatcher: gives control of CPU to selected process; dispatch latency = time to stop one and start another'],
        questions: ['What is preemptive vs non-preemptive scheduling?','Explain FCFS: what is the convoy effect?','How does SJF work? What is the problem with it?','What is Round Robin? How does time quantum affect performance?','What is starvation and how does aging solve it?','Calculate average waiting time for P1(6ms), P2(3ms), P3(8ms) with RR quantum=2.','What is the difference between SRTF and SJF?','Explain MLFQ scheduling.','Why is MLFQ considered close to optimal?','What is the dispatcher and dispatch latency?']
      },
      { title: 'Deadlocks', noteTopic: 'OS-07', desc: 'Four conditions, prevention, avoidance (Banker\'s), detection.', topics: ['4 Conditions','Prevention','Banker\'s Algo','Detection','Recovery'],
        concepts: ['4 necessary conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait (all must hold simultaneously)','Resource Allocation Graph (RAG): cycle = possible deadlock in multi-instance, definite deadlock in single-instance','Banker\'s Algorithm: check if granting request keeps system in "safe state" (a sequence exists where all finish)','Prevention: negate one of the 4 conditions. Avoidance: Banker\'s. Detection: run detection algo + rollback','Safe state does NOT mean no deadlock now; it means deadlock is avoidable','Deadlock vs Starvation: deadlock = circular hold; starvation = perpetual waiting without hold'],
        questions: ['What are the four necessary conditions for a deadlock?','Explain the Resource Allocation Graph. How do you detect deadlock in it?','What is Banker\'s algorithm? Walk through an example.','What is the difference between deadlock prevention and avoidance?','What is deadlock detection vs recovery?','How does deadlock differ from starvation?','What is a safe state in deadlock avoidance?','Can a single-instance resource system have a deadlock cycle?','What is the difference between mutual exclusion and hold-and-wait?','Explain pre-emption as a deadlock prevention strategy.']
      },
      { title: 'Memory Management', noteTopic: 'OS-08', desc: 'Paging, segmentation, page tables, TLB, fragmentation.', topics: ['Paging','Segmentation','Page Tables','TLB','Fragmentation'],
        concepts: ['Paging: fixed-size frames (physical) and pages (logical). No external fragmentation, has internal fragmentation','Segmentation: variable-size logical units (code, stack, heap). Has external fragmentation','TLB (Translation Lookaside Buffer): cache for page table entries. EAT = h(tm) + (1-h)(tm + tm) where h=hit ratio','Multi-level page table: reduces page table size by only allocating tables for pages in use','Base and Limit registers: OS protection mechanism for contiguous allocation','Logical address = page number + offset; Physical address = frame number + offset','Internal fragmentation: wasted space inside allocated block. External: free space too scattered to use'],
        questions: ['What is internal vs external fragmentation? Which does paging cause?','How does paging work? What is a page table entry?','What is TLB? What is the effective access time formula?','What is a multi-level page table and why is it used?','What is the difference between paging and segmentation?','What is a logical vs physical address?','What is base and limit register protection?','What is compaction and when is it used?','Explain the inverted page table.','What is memory-mapped I/O?']
      },
      { title: 'Virtual Memory', noteTopic: 'OS-09', desc: 'Demand paging, page faults, replacement algorithms, thrashing.', topics: ['Demand Paging','Page Fault','LRU','FIFO','Thrashing'],
        concepts: ['Demand paging: load page only when needed. Page fault: page not in memory, OS loads it from disk','FIFO: replace oldest page. Simple but suffers Belady\'s anomaly (more frames => more faults)','Optimal: replace page used furthest in future. Theoretical best, requires future knowledge','LRU: replace least recently used. Good approximation of Optimal. Clock algorithm approximates LRU','Thrashing: process spends more time paging than executing. Working set model prevents it','Working set: set of pages actively used in a time window. If sum of working sets > RAM, swap some processes out'],
        questions: ['What is demand paging? What happens on a page fault?','Compare FIFO, LRU, and Optimal page replacement.','What is Belady\'s anomaly? Which algorithm suffers from it?','What is thrashing? How does the working set model prevent it?','What is the working set of a process?','What is the difference between swapping and paging?','How does the clock (second-chance) algorithm approximate LRU?','What is a dirty page and why does it matter during replacement?','What is prepaging vs pure demand paging?','Calculate page faults for 1,2,3,4,1,2,5,1,2,3,4,5 with 3 frames using FIFO.']
      },
      { title: 'File Systems', noteTopic: 'OS-10', desc: 'File allocation methods, directory structures, inodes, disk scheduling.', topics: ['Contiguous','Linked','Indexed','Inodes','Disk Scheduling'],
        concepts: ['Contiguous allocation: simple, fast sequential access, external fragmentation, size must be known upfront','Linked allocation: no fragmentation, no random access, pointer overhead per block','Indexed allocation: index block holds all pointers, supports random access, no external fragmentation','Inode: contains file metadata (size, owner, permissions, timestamps) + pointers to data blocks. NOT the filename','Hard link: directory entry pointing to same inode. Soft link: path-based pointer, breaks if target deleted','RAID 0: striping (speed, no redundancy). RAID 1: mirroring. RAID 5: striping+parity. RAID 10: 1+0','Disk scheduling: FCFS (simple), SSTF (greedy, starvation), SCAN/C-SCAN (elevator, fair)'],
        questions: ['Compare contiguous, linked, and indexed file allocation methods.','What is an inode? What does it contain?','What is a hard link vs soft (symbolic) link?','Explain RAID 0, 1, 5, and 10.','What is a journaling file system?','What is a directory and how are hierarchical directories implemented?','What are file access methods (sequential, direct, indexed)?','What is disk scheduling? Compare FCFS, SSTF, SCAN, C-SCAN.','What is the difference between internal and external fragmentation in file systems?','What is a superblock in a Unix file system?']
      }
    ]
  },
  {
    id: 'dbms', icon: 'DB', name: 'DBMS',
    noteFile: 'complete_dbms_sql_excalidraw_whiteboard_12_modules.html',
    nodes: [
      { title: 'ER Model and Relational Model', noteTopic: 'DBMS-2', desc: 'ER diagrams, entities, relationships, keys, relational algebra.', topics: ['Entities','Relationships','PK/FK','ER Diagrams','Relational Algebra'],
        topicNotes: { 'Entities': 'DBMS-2', 'Relationships': 'DBMS-2', 'PK/FK': 'DBMS-3', 'ER Diagrams': 'DBMS-2', 'Relational Algebra': 'DBMS-3' },
        concepts: ['Entity: real-world object. Attribute: property of entity. Relationship: association between entities','Superkey: any set that uniquely identifies a tuple. Candidate key: minimal superkey. Primary key: chosen candidate key','Strong entity: has own PK. Weak entity: depends on owner entity, identified by partial key + owner PK','Cardinalities: one-to-one, one-to-many, many-to-many (requires junction table in relational model)','Total participation: every instance must participate. Partial: some may not','Foreign key: attribute in one table that references PK of another. Referential integrity = FK must match existing PK or be NULL','Relational algebra: Selection (rows), Projection (cols), Join (combine), Union, Difference, Cartesian Product'],
        questions: ['What is the difference between a superkey, candidate key, and primary key?','What are the types of relationships in ER?','How do you convert an ER diagram to relational tables?','What is referential integrity and how is it enforced?','Explain relational algebra operations.','What is a weak entity?','What is participation constraint?','What is the difference between INNER JOIN and NATURAL JOIN?','What is a self-join?','What is the difference between DDL and DML?']
      },
      { title: 'SQL', noteTopic: 'SQL-1', desc: 'DDL, DML, joins, subqueries, aggregation, window functions.', topics: ['DDL/DML','JOIN types','Subqueries','Aggregation','Window Functions'],
        topicNotes: { 'DDL/DML': 'SQL-1', 'JOIN types': 'SQL-3', 'Subqueries': 'SQL-5', 'Aggregation': 'SQL-4', 'Window Functions': 'SQL-5' },
        concepts: ['INNER JOIN: matching rows only. LEFT JOIN: all left + matching right. FULL OUTER JOIN: all rows from both','WHERE: filters rows before grouping. HAVING: filters after GROUP BY. ORDER of execution: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY','NULL handling: NULL != NULL. Use IS NULL, IS NOT NULL. AVG/SUM ignore NULLs','Correlated subquery: references outer query, runs once per outer row. Non-correlated: runs once independently','UNION removes duplicates. UNION ALL keeps all. INTERSECT = common rows. EXCEPT = left minus right','Window functions: RANK(), ROW_NUMBER(), DENSE_RANK(), LAG(), LEAD(), SUM() OVER (PARTITION BY ...)','Indexes speed up reads but slow writes. B+ tree index for range queries; hash index for equality'],
        questions: ['What is the difference between INNER, LEFT, RIGHT, and FULL OUTER JOIN?','What is the difference between WHERE and HAVING?','Write SQL to find the 2nd highest salary.','What is the difference between a correlated and non-correlated subquery?','What is UNION vs UNION ALL?','What are window functions? Give an example using RANK().','What is the difference between DELETE, TRUNCATE, and DROP?','What is a stored procedure vs a function?','Explain GROUP BY with an example.','What are SQL indexes and how do they speed up queries?']
      },
      { title: 'Normalization', noteTopic: 'DBMS-4', desc: '1NF through BCNF, functional dependencies, anomalies.', topics: ['1NF','2NF','3NF','BCNF','Functional Dependencies'],
        concepts: ['Anomalies: Insertion (can\'t add data without other data), Deletion (removing data loses other data), Update (same data updated in multiple places)','1NF: no multi-valued attributes, atomic values only. 2NF: 1NF + no partial dependencies (non-key depends on part of composite PK)','3NF: 2NF + no transitive dependencies (non-key depending on another non-key). BCNF: every determinant is a candidate key','Functional dependency X -> Y: for each X value there is exactly one Y value','Lossless decomposition: natural join of decomposed tables = original. Must preserve FDs too (not guaranteed in BCNF)','Denormalization: intentionally introduce redundancy for read performance (e.g., pre-computing aggregates)'],
        questions: ['What are insertion, deletion, and update anomalies?','Define 1NF, 2NF, 3NF, and BCNF with examples.','What is a functional dependency? What is a partial vs transitive dependency?','What is lossless decomposition?','What is dependency preservation?','When should you denormalize?','What is the difference between 3NF and BCNF?','Find candidate keys for R(A,B,C,D) with FDs A->B, BC->D.','What is a closure of a set of attributes?','What is 4NF?']
      },
      { title: 'Transactions and Concurrency', noteTopic: 'DBMS-5', desc: 'ACID, serializability, locking protocols, isolation levels.', topics: ['ACID','Serializability','2PL','Isolation Levels','Deadlock'],
        concepts: ['ACID: Atomicity (all or nothing), Consistency (DB stays valid), Isolation (transactions don\'t interfere), Durability (committed = permanent)','Serializability: concurrent schedule equivalent to some serial schedule. Conflict serializability = no conflict cycles','Two-Phase Locking (2PL): growing phase (acquire locks only), shrinking phase (release locks only). Guarantees conflict-serializability','Strict 2PL: hold exclusive locks until commit. Prevents cascading rollbacks','Isolation levels (weakest to strongest): Read Uncommitted, Read Committed, Repeatable Read, Serializable','Dirty read: read uncommitted data. Non-repeatable read: re-reading gives different value. Phantom read: re-querying gives different rows','MVCC: each write creates a new version; readers see a snapshot. Used by PostgreSQL, MySQL InnoDB'],
        questions: ['Explain the four ACID properties.','What is serializability? Conflict vs view serializability?','Explain Two-Phase Locking (2PL).','What is strict 2PL?','What are the four transaction isolation levels?','What is a dirty read, non-repeatable read, and phantom read?','What is optimistic vs pessimistic concurrency control?','How does timestamp ordering work?','What is cascading rollback?','Explain MVCC.']
      },
      { title: 'Indexing and Query Optimization', noteTopic: 'DBMS-6', desc: 'B-trees, B+ trees, hashing, execution plans, query optimizer.', topics: ['B-Tree','B+ Tree','Clustered Index','Hash Index','Execution Plans'],
        topicNotes: { 'B-Tree': 'DBMS-6', 'B+ Tree': 'DBMS-6', 'Clustered Index': 'DBMS-6', 'Hash Index': 'DBMS-6', 'Execution Plans': 'SQL-5' },
        concepts: ['B+ Tree: all data in leaves (linked list), internal nodes are keys only. Supports range queries efficiently','Clustered index: data rows stored in index order. Only one per table. Non-clustered: separate structure, pointer to data row','Dense index: entry for every search key. Sparse index: entry for some keys (requires data to be sorted)','Hash index: O(1) equality lookup, cannot support range queries. Good for equality-heavy workloads','Covering index: index contains all columns needed by query (no need to access table). Very fast reads','Composite index: multi-column index. Column order matters: index on (A,B) supports A queries and (A,B) queries but NOT B alone','EXPLAIN/EXPLAIN ANALYZE: shows query plan (seq scan vs index scan, join type, estimated vs actual rows)'],
        questions: ['What is the difference between B-Tree and B+ Tree?','What is the difference between a clustered and non-clustered index?','What is a dense vs sparse index?','When should you NOT add an index?','What is a covering index?','How does hashing work as an index?','What is a composite index?','Explain a query execution plan.','What is a hash join vs merge join vs nested loop join?','What does the query optimizer do?']
      }
    ]
  },
  {
    id: 'cn', icon: 'CN', name: 'Computer Networks',
    noteFile: 'chai_aur_computer_network_excalidraw_whiteboard_49_videos.html',
    nodes: [
      { title: 'OSI and TCP/IP Model', noteTopic: '2', desc: 'Layered architecture, PDUs, encapsulation, protocols at each layer.', topics: ['7 OSI Layers','TCP/IP Model','Encapsulation','PDUs','Protocols'],
        concepts: ['OSI: Physical, Data Link, Network, Transport, Session, Presentation, Application (mnemonic: Please Do Not Throw Sausage Pizza Away)','TCP/IP: 4 layers: Link, Internet, Transport, Application. Simpler, what the internet actually uses','PDUs per layer: bit (Physical), frame (Data Link), packet (Network), segment (Transport), data/message (Application)','Encapsulation: each layer adds its header (and footer at DL). Decapsulation: stripping headers at receiver','Devices by layer: Hub (L1), Switch (L2, uses MAC), Router (L3, uses IP), Firewall (L3/L4), Load Balancer (L4/L7)','Socket: endpoint of communication. Identified by (IP address, port number, protocol). Lives at Transport layer'],
        questions: ['Name all 7 OSI layers and the function of each.','What is the difference between OSI and TCP/IP models?','What happens at each layer when you type a URL?','What is encapsulation vs decapsulation?','What is a PDU at each layer?','Why do we need layers?','What devices operate at which OSI layers?','What is the difference between peer-to-peer and client-server?','What is a socket?','What layer does TLS operate at?']
      },
      { title: 'Application Layer', noteTopic: '5', desc: 'HTTP, HTTPS, DNS, SMTP, FTP, REST.', topics: ['HTTP/HTTPS','DNS','SMTP','FTP','REST'],
        topicNotes: { 'HTTP/HTTPS': '5', 'DNS': '4', 'SMTP': '5', 'FTP': '5', 'REST': '5' },
        concepts: ['DNS resolution: browser cache -> OS cache -> resolver -> root nameserver -> TLD -> authoritative. Returns IP.','HTTP/1.0: new connection per request. HTTP/1.1: persistent connections + pipelining. HTTP/2: multiplexing + header compression','Common status codes: 200 OK, 301 Moved, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error','HTTPS = HTTP + TLS. TLS handles encryption, authentication, integrity. Port 443.','Cookie: small data sent by server, stored in browser, sent back with each request. Session: server-side storage referenced by cookie','CORS: browser security policy. Server opts in via Access-Control-Allow-Origin header. Does NOT apply to server-to-server calls','REST principles: stateless, uniform interface, resource-based URLs, standard HTTP verbs, cacheable, layered system'],
        questions: ['How does DNS work? Explain the resolution process.','What is the difference between HTTP/1.1 and HTTP/2?','What are common HTTP status codes?','What is the difference between GET, POST, PUT, DELETE?','What is HTTPS and how does it work with TLS?','What is a cookie vs a session?','What is CORS and why is it needed?','Explain SMTP email delivery.','What is the difference between FTP and SFTP?','What are REST principles?']
      },
      { title: 'Transport Layer', noteTopic: '3', desc: 'TCP vs UDP, 3-way handshake, flow control, congestion control.', topics: ['TCP vs UDP','3-Way Handshake','Flow Control','Congestion Control','Ports'],
        concepts: ['TCP: reliable, ordered, connection-oriented, flow control, congestion control. UDP: fast, unreliable, no connection, no ordering','TCP 3-way handshake: SYN -> SYN-ACK -> ACK. Establishes connection. TCP termination: FIN -> FIN-ACK -> FIN -> FIN-ACK (4-way)','Flow control: prevents sender from overwhelming receiver. Uses sliding window / receiver advertises window size','Congestion control: prevents sender from overwhelming network. Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery','Well-known ports: HTTP=80, HTTPS=443, FTP=21, SSH=22, SMTP=25, DNS=53, DHCP=67/68','SACK (Selective ACK): tells sender exactly which segments arrived, avoids re-sending all after loss','UDP use cases: DNS, streaming, gaming, VoIP — where low latency > reliability'],
        questions: ['What is the difference between TCP and UDP?','Explain the TCP 3-way handshake.','What is the TCP 4-way termination?','What is flow control? Explain sliding window.','What is congestion control? Explain Slow Start.','What is the difference between flow control and congestion control?','What is a port number? What are well-known ports?','What is a socket pair?','What is SACK in TCP?','Why is UDP still useful despite being unreliable?']
      },
      { title: 'Network Layer', noteTopic: '1', desc: 'IP addressing, subnetting, CIDR, routing protocols, NAT.', topics: ['IPv4/IPv6','Subnetting','CIDR','Routing Protocols','NAT'],
        topicNotes: { 'IPv4/IPv6': '7', 'Subnetting': '1', 'CIDR': '1', 'Routing Protocols': '2', 'NAT': '7' },
        concepts: ['IPv4: 32-bit, 4.3 billion addresses, exhausted. IPv6: 128-bit, solves exhaustion, no NAT needed','CIDR notation: IP/prefix-length. /24 = 256 addresses, /25 = 128. Subnet mask: /24 = 255.255.255.0','Subnetting: divide network into smaller networks. Hosts per subnet = 2^(host bits) - 2 (network + broadcast reserved)','ARP: maps IP -> MAC address within a subnet. RARP: MAC -> IP (obsolete, replaced by DHCP)','Distance-vector (RIP): count hops, shares routing table with neighbors. Link-state (OSPF): shares topology with all, Dijkstra locally','BGP: path-vector protocol, used between autonomous systems on the internet','NAT: maps private IPs to one public IP. Solves IPv4 exhaustion but breaks end-to-end connectivity','DHCP: automatically assigns IP, subnet mask, default gateway, DNS server to clients'],
        questions: ['What is classful vs classless IP addressing?','Subnet a /24 network into 4 equal subnets.','What is the difference between distance-vector and link-state routing?','Explain OSPF vs RIP vs BGP.','What is NAT and why was it invented?','What is the difference between IPv4 and IPv6?','What is ARP?','What is ICMP? What is it used for?','What is a default gateway?','How does DHCP work?']
      },
      { title: 'Data Link and Physical Layer', noteTopic: '1', desc: 'MAC addressing, ARP, Ethernet, error detection, switching.', topics: ['MAC Address','ARP','CRC','Ethernet','Switching'],
        concepts: ['MAC address: 48-bit hardware address, globally unique (first 24 bits = OUI/manufacturer). Unlike IP, does not change','Ethernet frame: Preamble | Dest MAC | Src MAC | EtherType | Payload | FCS (CRC-32 for error detection)','CSMA/CD: used by wired Ethernet. Detect collision, back off randomly. Half-duplex. Full-duplex Ethernet uses switches, no CSMA/CD needed','CSMA/CA: used by Wi-Fi. Avoid collision (cannot detect). Uses RTS/CTS in some modes','Switch: learns MAC-to-port mapping (CAM table) by inspecting incoming frames source MAC. Forwards only to correct port','Collision domain: set of devices that could collide. Broadcast domain: set that receives broadcasts. Router separates both; Switch separates collision but not broadcast','CRC (Cyclic Redundancy Check): polynomial division-based error detection. Not error correction — if error found, discard and retransmit'],
        questions: ['What is a MAC address and how is it different from IP?','How does ARP work? What is ARP spoofing?','What is the difference between CSMA/CD and CSMA/CA?','What is a collision domain vs a broadcast domain?','How does Ethernet framing work?','What is the difference between a hub, switch, and router?','How does a switch learn MAC addresses?','What is CRC?','What is half-duplex vs full-duplex?','What is a VLAN?']
      },
      { title: 'Network Security', noteTopic: '6', desc: 'TLS/SSL, encryption, firewalls, VPN, common attacks.', topics: ['Symmetric/Asymmetric','TLS Handshake','Firewalls','VPN','Attacks'],
        concepts: ['Symmetric encryption: same key for encrypt/decrypt (AES). Fast. Key distribution problem. Asymmetric: public/private key pair (RSA). Slower.','TLS handshake: Client Hello -> Server Hello + Certificate -> Client verifies cert, sends pre-master secret (encrypted with server public key) -> Both derive session keys -> Finished','Digital certificate: binds public key to identity. Issued by Certificate Authority (CA). Browser trusts known CAs','Firewall: stateless (filter by header only) vs stateful (track connection state, smarter). Can operate at L3/L4 or L7','VPN: tunnels traffic through encrypted connection. IPSec (L3) or TLS (L4) based. Hides traffic from ISP/network','Common attacks: MITM (intercept comms), DDoS (overwhelm with traffic), ARP spoofing (poison ARP table), DNS spoofing','HTTPS prevents MITM IF the certificate is properly validated. Certificate pinning adds extra protection'],
        questions: ['What is the difference between symmetric and asymmetric encryption?','Explain the TLS handshake step by step.','What is a digital certificate? Who issues them?','What is a firewall? Stateful vs stateless?','How does a VPN work?','What are common network attacks?','What is the difference between authentication and authorization?','What is a replay attack?','What is a digital signature?','What is OAuth?']
      }
    ]
  },
  {
    id: 'oops', icon: 'OO', name: 'OOPs',
    noteFile: 'c_oop_internals_solid_excalidraw_concept_whiteboard.html',
    nodes: [
      { title: 'Classes and Objects', noteTopic: 'Z1', desc: 'Blueprint vs instance, constructors, destructors, access modifiers, static members.', topics: ['Class vs Object','Constructors','Destructors','this pointer','Static'],
        topicNotes: { 'Class vs Object': 'z1-classes-dot', 'Constructors': 'z1-ctors', 'Destructors': 'z1-lifecycle', 'this pointer': 'z1-this', 'Static': 'z7-static' },
        concepts: ['Class: blueprint/template. Object: instance of class with its own state. new creates object on heap.','Constructor types: default (no args), parameterized, copy (takes same class reference). Called at object creation.','Destructor: called at object destruction. In C++ must be virtual in base class to avoid partial destruction.','this pointer: implicit pointer to the current object inside non-static member functions.','Static members: shared across all instances. Static methods: can be called without object; cannot access instance members.','Object slicing: when derived object assigned to base type variable, derived-specific data is lost.','Shallow copy (default): copies pointer values. Deep copy: allocates new memory and copies contents. Required when class has raw pointers.'],
        questions: ['What is the difference between a class and an object?','What is the need for OOP vs procedural?','What are the types of constructors?','What is a destructor? When is it called?','What is the purpose of the this pointer?','What is the difference between static and instance members?','What is object slicing?','What is an abstract class vs a concrete class?','What is a constructor initializer list?','What is shallow copy vs deep copy?']
      },
      { title: 'Encapsulation and Abstraction', noteTopic: 'Z3', desc: 'Data hiding, access modifiers, abstract classes, interfaces.', topics: ['Data Hiding','Access Modifiers','Abstract Classes','Interfaces','Getters/Setters'],
        topicNotes: { 'Data Hiding': 'z3-data-hiding', 'Access Modifiers': 'z3-access-mod', 'Abstract Classes': 'z6-pure-virtual', 'Interfaces': 'z6-interface-impl', 'Getters/Setters': 'z3-perfect-encap' },
        concepts: ['Encapsulation: bundling data + methods and restricting direct access to internal state (via access modifiers).','Abstraction: hiding implementation complexity, exposing only what is necessary (via interfaces/abstract classes).','Access: public (everyone), private (only class), protected (class + subclasses), package-private (Java: same package).','Abstract class: cannot be instantiated, may have abstract + concrete methods, can have state.','Interface: defines contract (method signatures). Java 8+: can have default/static methods. No state (fields are implicitly static final).','Principle of least privilege: expose only what is needed. Getters/setters allow controlled access and validation.'],
        questions: ['What is the difference between encapsulation and abstraction?','What are the four access modifiers?','What is an abstract class vs an interface?','Why should member variables be private?','What is the benefit of getters and setters?','Can an abstract class have a constructor?','What is an interface? Can it have state?','What is the difference between abstract class and interface in Java 8+?','What is data hiding?','Give a real-world example of abstraction.']
      },
      { title: 'Inheritance', noteTopic: 'Z4', desc: 'IS-A relationship, types, method overriding, diamond problem.', topics: ['Single','Multiple','Multilevel','Diamond Problem','Method Overriding'],
        topicNotes: { 'Single': 'z4-types', 'Multiple': 'z4-types', 'Multilevel': 'z4-types', 'Diamond Problem': 'z4-types', 'Method Overriding': 'z5-runtime-poly' },
        concepts: ['Single inheritance: one parent. Multiple: multiple parents (C++ supports, Java does not for classes). Multilevel: chain of inheritance.','Diamond problem: D inherits from B and C which both inherit from A. Ambiguity in A\'s methods. C++ solves with virtual inheritance.','Method overriding: subclass provides different implementation of inherited method. Same signature, different body.','Method hiding (Java): static method in subclass hides parent\'s static method. Not polymorphism.','IS-A (inheritance) vs HAS-A (composition). Prefer composition over inheritance when relationship is not truly IS-A.','Constructor chaining: child constructor calls parent constructor (super() in Java / parent() in Python).','Liskov Substitution Principle: subclass must be substitutable for its parent without breaking the program.'],
        questions: ['What are the different types of inheritance?','What is the diamond problem? How does C++ handle it?','What is the difference between method overriding and method hiding?','What is the difference between extends and implements?','What is constructor chaining?','Does the base class constructor get called when derived object is created?','What is IS-A vs HAS-A?','Can a subclass override a private method?','What is the Liskov Substitution Principle?','What is method overriding vs method hiding?']
      },
      { title: 'Polymorphism', noteTopic: 'Z5', desc: 'Compile-time (overloading) and runtime (overriding), virtual functions, vTable.', topics: ['Compile-time','Runtime','Overloading','Virtual Functions','vTable'],
        topicNotes: { 'Compile-time': 'z5-compile-poly', 'Runtime': 'z5-runtime-poly', 'Overloading': 'z5-compile-poly', 'Virtual Functions': 'z5-virt-ctor-dtor', 'vTable': 'z5-vtable' },
        concepts: ['Compile-time polymorphism: resolved at compile time. Function overloading, operator overloading, templates.','Runtime polymorphism: resolved at runtime. Method overriding via virtual functions. Requires pointer/reference to base class.','vTable (virtual dispatch table): per-class table of function pointers. Each object has a hidden vptr pointing to its class\'s vTable.','Virtual function: override in derived class, called through base pointer. Pure virtual: =0, makes class abstract.','Overloading: same name, different parameters. Cannot differ only by return type.','Operator overloading: define custom behavior for operators (+, ==, <<). In C++; limited in Java.','Virtual destructor: essential in base class. Without it, deleting derived object via base pointer causes memory leak.','Early binding (static dispatch): compiler resolves. Late binding (dynamic dispatch): resolved at runtime via vTable.'],
        questions: ['What is the difference between compile-time and runtime polymorphism?','What is a virtual function?','What is a pure virtual function?','What is a vTable and how does it work?','What is function overloading?','What is operator overloading?','What is early binding vs late binding?','What is a virtual destructor?','Can constructors be virtual?','What is dynamic dispatch?']
      },
      { title: 'SOLID Principles', noteTopic: 'Z8', desc: 'Five design principles for clean, maintainable OOP code.', topics: ['SRP','OCP','LSP','ISP','DIP'],
        topicNotes: { 'SRP': 'z8-srp', 'OCP': 'z8-ocp', 'LSP': 'z8-lsp', 'ISP': 'z8-isp', 'DIP': 'z8-dip' },
        concepts: ['S: Single Responsibility Principle. A class should have only one reason to change. One responsibility per class.','O: Open/Closed Principle. Open for extension, closed for modification. Add behavior via inheritance/composition, not by editing existing code.','L: Liskov Substitution Principle. Subtypes must be substitutable for their base types without breaking correctness.','I: Interface Segregation Principle. No client should be forced to depend on interfaces it does not use. Split fat interfaces.','D: Dependency Inversion Principle. High-level modules should not depend on low-level modules. Both should depend on abstractions.','Dependency Injection: providing dependencies from outside rather than creating inside. Enables testability and loose coupling.','Coupling: degree of dependence between modules (low = good). Cohesion: degree to which a module does one thing (high = good).'],
        questions: ['What does each SOLID principle stand for?','Give an example violating the Single Responsibility Principle.','What does the Open/Closed Principle mean?','What is the Liskov Substitution Principle? Give a counterexample.','What is the Interface Segregation Principle?','What is the Dependency Inversion Principle?','How does SOLID relate to design patterns?','What is the difference between coupling and cohesion?','What is a God Object anti-pattern?','How do you refactor a class violating SRP?']
      }
    ]
  },
  {
    id: 'sd', icon: 'SD', name: 'System Design',
    noteFile: 'system_design_hld_studio_12_module_interactive_whiteboard.html',
    nodes: [
      { title: 'Estimation and Requirements', noteTopic: 'M01', desc: 'Capacity estimation, back-of-envelope math, clarifying requirements.', topics: ['Latency Numbers','QPS','Storage Estimation','Bandwidth','SLOs'],
        concepts: ['Key latency numbers: L1 cache 1ns, RAM 100ns, SSD 100us, disk 10ms, round-trip LAN 500us, cross-datacenter 50ms','1M requests/day = ~12 req/sec. 1B/day = 12,000 req/sec. DAU x actions/user = daily requests.','Storage: 1 byte text, 300KB image, 30MB video/min. 1B users x 1 photo/day = 300TB/day.','99.9% availability = 8.7h downtime/year. 99.99% = 52 min/year. 99.999% = 5 min/year.','SLI: metric measured. SLO: target for metric. SLA: contractual commitment with penalty.','Idempotency: performing same operation multiple times has same effect as once. Critical for retries.'],
        questions: ['How do you approach a system design question?','What are key latency numbers every engineer should know?','How do you estimate QPS for a system like Twitter?','What is SLO vs SLA vs SLI?','How do you estimate storage for 1 billion users?','What is back-of-envelope estimation?','What is the difference between availability and reliability?','What is a monolith vs microservices?','What does 99.9% availability mean in terms of downtime?','What is idempotency?']
      },
      { title: 'Load Balancing and Caching', noteTopic: 'M02', desc: 'Distribute traffic, reduce latency, cache invalidation.', topics: ['Round Robin','L4 vs L7','Cache-aside','Write-through','CDN'],
        topicNotes: { 'Round Robin': 'M02', 'L4 vs L7': 'M02', 'Cache-aside': 'M04', 'Write-through': 'M04', 'CDN': 'M04' },
        concepts: ['Load balancer distributes incoming requests across multiple servers. Prevents any single server from being overwhelmed.','L4 LB: routes based on IP/TCP. L7 LB: routes based on HTTP content (URL, headers, cookies). L7 more flexible, more compute.','Algorithms: Round Robin (equal turn), Least Connections (send to least busy), IP Hash (same client = same server for sticky sessions).','Cache-aside (lazy loading): app checks cache, if miss fetches from DB and populates cache. Cache-through/write-through: write to cache and DB simultaneously.','Cache invalidation strategies: TTL (expire after time), write-through, event-driven invalidation. Getting this right is hard.','CDN: caches static assets at edge nodes geographically close to users. Reduces latency for images, JS, CSS, video.','Thundering herd: cache expires, many requests hit DB simultaneously. Solutions: cache locks, staggered TTLs, request coalescing.'],
        questions: ['What is a load balancer?','What is the difference between L4 and L7 load balancing?','What are common load balancing algorithms?','What is cache-aside vs write-through vs write-back?','What is cache invalidation?','What is a CDN?','What is sticky session?','What is the difference between a reverse proxy and a forward proxy?','How do you handle the thundering herd problem?','When does caching hurt more than it helps?']
      },
      { title: 'Database Design', noteTopic: 'M05', desc: 'SQL vs NoSQL, sharding, replication, CAP theorem, consistent hashing.', topics: ['SQL vs NoSQL','Sharding','Replication','CAP Theorem','Consistent Hashing'],
        topicNotes: { 'SQL vs NoSQL': 'M05', 'Sharding': 'M05', 'Replication': 'M05', 'CAP Theorem': 'M08', 'Consistent Hashing': 'M03' },
        concepts: ['SQL: ACID, joins, structured schema, vertical scaling. NoSQL: flexible schema, horizontal scaling, eventual consistency.','CAP theorem: Consistency, Availability, Partition Tolerance. Can only guarantee 2 of 3 when partition occurs. CP (HBase, Zookeeper), AP (Cassandra, DynamoDB), CA (single-node SQL).','Sharding: split data across multiple nodes by shard key. Range-based, hash-based, or directory-based. Downside: cross-shard joins, rebalancing.','Consistent hashing: arrange nodes on a ring. Data maps to next node clockwise. Only K/N keys remapped when node added/removed.','Replication: leader-follower (writes to leader, reads from followers), multi-master (writes to any, conflicts resolved). Read replicas reduce read load.','Eventual consistency: replicas converge given enough time without new writes. Strong consistency: all reads see latest write.'],
        questions: ['When would you choose SQL over NoSQL?','What is the CAP theorem?','What is horizontal vs vertical scaling?','How does database sharding work?','What is consistent hashing?','What is leader-follower vs multi-master replication?','What is eventual consistency vs strong consistency?','What is a read replica?','What is the N+1 query problem?','What is a distributed transaction?']
      },
      { title: 'Message Queues and Event-Driven', noteTopic: 'M06', desc: 'Async communication, Kafka, decoupling services.', topics: ['Pub/Sub','Kafka','Delivery Guarantees','Dead Letter Queue','Backpressure'],
        concepts: ['Message queue: decouples producer and consumer, enables async processing, absorbs traffic spikes, allows retry.','Pub/Sub: one producer, many consumers receive copies. Point-to-point: one producer, one consumer receives.','Kafka: distributed commit log. High throughput, durable, replicated. Topics -> Partitions -> Offsets. Consumer groups share load.','Delivery guarantees: at-most-once (possible loss), at-least-once (possible duplicates, handle with idempotency), exactly-once (hard, Kafka supports via transactions).','Dead letter queue (DLQ): messages that fail processing repeatedly are moved here for inspection.','Backpressure: upstream slows down when downstream is overwhelmed. Prevents OOM crashes.','Saga pattern: distributed transaction via sequence of local transactions + compensating transactions on failure.'],
        questions: ['Why use a message queue?','What is the difference between pub/sub and point-to-point messaging?','What is Kafka and how does it differ from RabbitMQ?','What is at-most-once, at-least-once, and exactly-once delivery?','What is a dead letter queue?','What is backpressure?','What is an event-driven architecture?','What is the outbox pattern?','What is a saga pattern?','How do you handle out-of-order events?']
      },
      { title: 'Microservices and API Design', noteTopic: 'M07', desc: 'Service decomposition, API gateway, service discovery, circuit breaker.', topics: ['Monolith vs Micro','API Gateway','Service Discovery','Circuit Breaker','Rate Limiting'],
        concepts: ['Microservices: small, independently deployable services. Each owns its data. Trade-offs: network calls, distributed transactions, operational complexity.','API gateway: single entry point. Handles auth, rate limiting, routing, SSL termination, request aggregation.','Service discovery: how services find each other. Client-side (service queries registry directly, e.g., Eureka) vs server-side (load balancer queries registry).','Circuit breaker: after N failures, short-circuit requests (fail fast) and retry after a cooldown. Prevents cascading failures.','Rate limiting: token bucket (refill at constant rate), leaky bucket (constant drain), sliding window log, fixed window counter.','gRPC: binary protocol (protobuf), strongly typed, high performance. Good for internal services. REST: JSON, widely understood, good for public APIs.'],
        questions: ['What are the trade-offs of microservices vs monolith?','What is an API gateway?','What is service discovery?','What is a circuit breaker pattern?','What is rate limiting? How do you implement a token bucket?','What is the difference between REST, GraphQL, and gRPC?','How do you handle authentication across microservices?','What is a sidecar pattern?','What is the strangler fig pattern?','How do you handle distributed logging and tracing?']
      },
      { title: 'Design Case Studies', noteTopic: 'M09', desc: 'Structured approach to common system design interview problems.', topics: ['URL Shortener','News Feed','Chat System','Video Streaming','Ride Matching'],
        topicNotes: { 'URL Shortener': 'M09', 'News Feed': 'M11', 'Chat System': 'M10', 'Video Streaming': 'M12', 'Ride Matching': 'M11' },
        concepts: ['URL Shortener: Base62 encode an auto-increment ID. Store in DB with original URL. Cache hot URLs. Handle 301 vs 302 redirect.','Twitter feed: Fan-out on write (push to followers\' feeds at write time, fast reads) vs fan-out on read (pull at read time, fresh but slow). Hybrid for celebrities.','Chat (WhatsApp): WebSocket for real-time. Message store: one row per message with sender/receiver/timestamp. Delivery receipts via ACK.','Video streaming (Netflix): encode in multiple bitrates/resolutions. CDN for distribution. Adaptive bitrate streaming (ABR) chooses quality based on bandwidth.','Ride matching (Uber): geohash to index driver locations. Match by proximity + rating. Surge pricing based on supply/demand ratio.','Rate limiter: use Redis with sliding window counter. Atomic increment with INCR + EXPIRE. Reject if over limit.'],
        questions: ['Design a URL shortener. Walk through requirements, estimates, API, DB, and scaling.','Design Twitter news feed: fan-out on write vs read.','Design a chat system like WhatsApp.','How would you design a video streaming system like Netflix?','How would you design Uber\'s ride-matching system?','Design a rate limiter.','How would you design a distributed cache like Redis?','Design a notification system for millions of users.','How would you design Google Drive?','How would you design a search autocomplete system?']
      }
    ]
  }
];

const DEV_SUBJECTS = [
  {
    id: 'webd', icon: 'WEB', name: 'Web Development Bootcamp', nodes: [
      { title: 'HTML & CSS Foundations', desc: 'Semantic HTML5 tags, CSS3 selectors, Box Model, Typography.', topics: ['HTML5', 'CSS3', 'Attributes', 'Forms', 'Box Model'], questions: ['What are semantic tags?', 'Explain the CSS Box Model.', 'How do block and inline elements differ?', 'What is specificity?', 'How to create a multi-page site?'] },
      { title: 'Modern Layouts & Frameworks', desc: 'Flexbox, CSS Grid, Responsive Design, and Bootstrap.', topics: ['Flexbox', 'CSS Grid', 'Media Queries', 'Mobile-First', 'Bootstrap'], questions: ['Flexbox vs Grid?', 'How do media queries work?', 'What is mobile-first design?', 'How to use a CSS framework?', 'Explain the 12-column grid system.'] },
      { title: 'JavaScript Core Language', desc: 'Variables, Control Flow, Functions, Arrays, Objects, and DOM.', topics: ['Variables', 'Functions', 'Arrays', 'Objects', 'DOM Manipulation'], questions: ['let vs var vs const?', 'How do arrays and objects differ?', 'Explain DOM manipulation.', 'What are event listeners?', 'How to handle form submission?'] },
      { title: 'Advanced JavaScript', desc: 'Async JS, Promises, APIs, fetch, and ES6+ features.', topics: ['Async/Await', 'Promises', 'AJAX/Fetch', 'APIs', 'ES6+'], questions: ['What is a Promise?', 'How does async/await work?', 'Explain the event loop.', 'What is JSON?', 'How to make an API request?'] },
      { title: 'Backend with NodeJS & Express', desc: 'Servers, HTTP request/response, routing, and middleware.', topics: ['NodeJS', 'NPM', 'Express', 'Routing', 'Middleware'], questions: ['What is NodeJS?', 'How does HTTP work?', 'What is middleware in Express?', 'RESTful routing?', 'Templates with EJS?'] },
      { title: 'Databases & MongoDB', desc: 'NoSQL databases, Mongoose ODM, CRUD operations.', topics: ['MongoDB', 'Mongoose ODM', 'NoSQL', 'Schemas', 'CRUD'], questions: ['SQL vs NoSQL?', 'What is an ODM (Mongoose)?', 'How to perform a find query?', 'Updating documents in MongoDB?', 'Data associations?'] },
      { title: 'Authentication & Deployment', desc: 'Sessions, Cookies, User Auth (Passport), and deploying apps.', topics: ['Cookies', 'Sessions', 'Bcrypt', 'Auth', 'Deployment'], questions: ['What is a cookie vs session?', 'How does password hashing work?', 'What is Passport.js?', 'Securing routes?', 'Deploying to Render or Heroku?'] },
      { title: 'React & Modern Frontend', desc: 'Component-based UI, hooks, state management, React Router.', topics: ['JSX', 'useState', 'useEffect', 'Props', 'React Router'], questions: ['What is the Virtual DOM?', 'useState vs useReducer?', 'When to use useEffect?', 'What is prop drilling?', 'How does React Router work?'] },
      { title: 'SQL & PostgreSQL', desc: 'Relational databases, joins, indexes, transactions with PostgreSQL.', topics: ['SELECT', 'JOIN', 'Indexes', 'Transactions', 'PostgreSQL'], questions: ['INNER vs LEFT JOIN?', 'What is an index?', 'ACID properties?', 'How to prevent SQL injection?', 'ORM vs raw SQL?'] },
      { title: 'TypeScript & Testing', desc: 'Type safety, interfaces, generics, Jest unit testing.', topics: ['Types', 'Interfaces', 'Generics', 'Jest', 'Test-Driven Dev'], questions: ['Why use TypeScript?', 'Interface vs Type?', 'What are generics?', 'Unit vs integration tests?', 'How to mock functions in Jest?'] },
      { title: 'System Design & Professional Projects', desc: 'REST vs GraphQL, caching, CI/CD, scalable architecture.', topics: ['REST', 'GraphQL', 'Redis', 'CI/CD', 'Docker'], questions: ['REST vs GraphQL?', 'What is caching and why?', 'What is CI/CD?', 'Monolith vs microservices?', 'How to scale a web app?'], projects: ['Full-stack e-commerce with Stripe payments', 'Real-time chat app with WebSockets', 'SaaS dashboard with OAuth login', 'URL shortener with analytics', 'Portfolio site with CMS backend'] }
    ]
  },
  {
    id: 'ai', icon: 'AI', name: 'Full Stack AI & GenAI', nodes: [
      { title: 'Python Fundamentals', desc: 'Python syntax, Dictionaries, Functions, and OOPs for AI.', topics: ['Syntax', 'Data Structures', 'Functions', 'OOPs', 'Modules'], questions: ['List vs Tuple?', 'How to write a Python function?', 'What is a class in Python?', 'Difference between break and continue?', 'Importing external packages?'] },
      { title: 'Version Control & Environment', desc: 'Git, GitHub, requirement.txt, and setup for ML projects.', topics: ['Git', 'GitHub', 'Virtual Env', 'pip', 'Requirements'], questions: ['Why use a virtual environment?', 'Git commit vs push?', 'How to install packages via pip?', 'Managing requirements.txt?', 'Forking a repo?'] },
      { title: 'Understanding LLMs', desc: 'Transformers, Embeddings, Attention mechanism, and Prompts.', topics: ['Transformers', 'Tokenization', 'Embeddings', 'Attention', 'Context Window'], questions: ['What is an embedding?', 'How do transformers work?', 'What is tokenization?', 'What is a context window?', 'API keys and billing?'] },
      { title: 'Prompt Engineering', desc: 'Zero-shot, Few-shot, Chain-of-thought, Persona-based prompting.', topics: ['Zero-shot', 'Few-shot', 'CoT', 'Persona', 'System Prompts'], questions: ['What is Chain-of-Thought?', 'Few-shot vs Zero-shot?', 'Role of a system prompt?', 'Formatting outputs (JSON)?', 'Mitigating hallucinations?'] },
      { title: 'RAG (Retrieval-Augmented Generation)', desc: 'Vector databases, indexing, and LangChain integration.', topics: ['RAG', 'Vector DBs', 'Pinecone/Chroma', 'LangChain', 'Retrieval'], questions: ['What is RAG?', 'Why use a Vector DB?', 'How does LangChain orchestrate?', 'Chunking strategies?', 'Similarity search?'] },
      { title: 'Agentic AI & LangGraph', desc: 'Creating stateful AI agents, nodes, edges, checkpointing.', topics: ['Agents', 'LangGraph', 'Stateful AI', 'Tools', 'ReAct Pattern'], questions: ['What makes an AI "agentic"?', 'How does LangGraph track state?', 'Nodes vs Edges?', 'What is the ReAct pattern?', 'Giving tools to LLMs?'] },
      { title: 'Deployment & Advanced Systems', desc: 'Docker, APIs (FastAPI), Model Context Protocol (MCP).', topics: ['Docker', 'FastAPI', 'MCP Server', 'Pydantic', 'Cloud Deploy'], questions: ['Why containerize with Docker?', 'How to create an API with FastAPI?', 'What is MCP?', 'Validating data with Pydantic?', 'Scaling AI backends?'] },
      { title: 'Fine-Tuning & Advanced LLMs', desc: 'LoRA, QLoRA, instruction tuning, RLHF, and open-source models.', topics: ['LoRA', 'QLoRA', 'RLHF', 'Hugging Face', 'PEFT'], questions: ['What is fine-tuning?', 'LoRA vs full fine-tuning?', 'What is RLHF?', 'How to use Hugging Face?', 'When NOT to fine-tune?'] },
      { title: 'Evaluation & Safety', desc: 'LLM benchmarks, hallucination detection, guardrails, red-teaming.', topics: ['Benchmarks', 'RAGAS', 'Guardrails', 'Red-Teaming', 'Bias'], questions: ['How to evaluate RAG quality?', 'What is RAGAS?', 'What are AI guardrails?', 'How to detect hallucinations?', 'What is AI red-teaming?'] },
      { title: 'Professional AI Projects', desc: 'End-to-end GenAI systems for portfolio and production.', topics: ['System Design', 'Production', 'Monitoring', 'Cost Optimization', 'Portfolio'], questions: ['How to reduce LLM API costs?', 'How to monitor AI apps in production?', 'When to use GPT-4 vs smaller models?', 'How to structure an AI project?', 'Open-source vs proprietary models?'], projects: ['AI coding assistant with codebase RAG', 'Multi-agent research paper summarizer', 'Voice-to-action AI with function calling', 'Customer support bot with human handoff', 'Personalized AI tutor with memory'] }
    ]
  },
  {
    id: 'ml', icon: 'ML', name: 'ML to MLOps Professional', nodes: [
      { title: 'Math & Statistics for ML', desc: 'Linear algebra, probability, calculus: the foundations behind every ML algorithm.', topics: ['Linear Algebra', 'Probability', 'Statistics', 'Calculus', 'Distributions'], questions: ['What is a matrix multiplication?', 'Explain Bayes theorem.', 'What is gradient descent?', 'Mean vs Median vs Mode?', 'What is a probability distribution?'] },
      { title: 'Python for Data Science', desc: 'NumPy, Pandas, Matplotlib: manipulate and visualize data.', topics: ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'EDA'], questions: ['NumPy array vs Python list?', 'How to handle missing values in Pandas?', 'What is EDA?', 'Explain groupby().', 'How to plot a confusion matrix?'] },
      { title: 'Classical Machine Learning', desc: 'Supervised & unsupervised learning: regression, classification, clustering.', topics: ['Linear Regression', 'Logistic Regression', 'SVM', 'KMeans', 'Decision Trees'], questions: ['Bias-variance tradeoff?', 'Overfitting vs underfitting?', 'How does SVM work?', 'What is K-Means?', 'When to use Random Forest?'] },
      { title: 'Advanced ML & Ensemble Methods', desc: 'Boosting, bagging, feature engineering, cross-validation, hyperparameter tuning.', topics: ['XGBoost', 'Random Forest', 'Cross-Validation', 'Feature Engineering', 'GridSearchCV'], questions: ['Gradient boosting vs AdaBoost?', 'What is k-fold cross-validation?', 'How to do feature selection?', 'What is regularization?', 'L1 vs L2 regularization?'] },
      { title: 'Deep Learning Fundamentals', desc: 'Neural networks, backpropagation, CNNs, RNNs with PyTorch.', topics: ['Neural Networks', 'Backprop', 'CNN', 'RNN', 'PyTorch'], questions: ['How does backpropagation work?', 'What is a convolution?', 'RNN vs LSTM?', 'What is dropout?', 'Batch normalization?'] },
      { title: 'Computer Vision & NLP', desc: 'Image classification, object detection, text classification, transformers.', topics: ['ResNet', 'YOLO', 'BERT', 'Transformers', 'Transfer Learning'], questions: ['What is transfer learning?', 'How does BERT work?', 'Object detection vs classification?', 'What is attention in transformers?', 'Fine-tune a pre-trained model?'] },
      { title: 'MLOps Foundations', desc: 'Experiment tracking, model versioning, data pipelines with MLflow & DVC.', topics: ['MLflow', 'DVC', 'Experiment Tracking', 'Model Registry', 'Data Versioning'], questions: ['What is MLflow?', 'Why version data with DVC?', 'What is a model registry?', 'How to log experiments?', 'Reproducibility in ML?'] },
      { title: 'Model Deployment & Serving', desc: 'FastAPI, Docker, Kubernetes, cloud platforms: ship ML models to production.', topics: ['FastAPI', 'Docker', 'Kubernetes', 'AWS SageMaker', 'Model Serving'], questions: ['REST API for ML models?', 'Docker vs VM for ML?', 'What is Kubernetes?', 'Batch vs real-time inference?', 'How to handle model versioning in prod?'] },
      { title: 'Monitoring & Retraining Pipelines', desc: 'Data drift, model decay, automated retraining, CI/CD for ML.', topics: ['Data Drift', 'Model Monitoring', 'Evidently AI', 'Automated Retraining', 'CI/CD ML'], questions: ['What is data drift?', 'How to detect model degradation?', 'What is Evidently AI?', 'How to trigger retraining?', 'CI/CD for ML pipelines?'] },
      { title: 'Professional MLOps Projects', desc: 'End-to-end ML systems from training to production monitoring.', topics: ['End-to-End ML', 'Feature Store', 'A/B Testing', 'Shadow Deployment', 'Portfolio'], questions: ['What is a feature store?', 'A/B testing for ML models?', 'What is shadow deployment?', 'How to do canary releases?', 'ML system design interview?'], projects: ['End-to-end churn prediction pipeline with retraining', 'Real-time fraud detection with drift monitoring', 'Image classifier served via FastAPI + Docker', 'NLP sentiment API with MLflow tracking', 'Recommendation system with feature store'] }
    ]
  }
];


const TAG_TYPES = [
  { key: 'revisit', ico: 'repeat', label: 'Revisit', title: 'Revisit' },
  { key: 'tricky', ico: 'warning-triangle', label: 'Tricky', title: 'Tricky' },
  { key: 'key', ico: 'key', label: 'Key', title: 'Key Concept' },
  { key: 'important', ico: 'star', label: 'Important', title: 'Important' }
];


let solved = safeLoad('a2z_solved', {});
let notes = safeLoad('a2z_notes', {});
let tags = safeLoad('cv_tags', {});
let currentFilter = 'all';
let currentSearch = '';
let currentTagFilter = null;

let streakData = safeLoad('cv_streak', {});
if (!streakData.log || typeof streakData.log !== 'object') streakData.log = {};
if (!streakData.goal) streakData.goal = 3;
function saveStreak() { safeSave('cv_streak', streakData); }

let subjectProgress = safeLoad('cv_subjects', {});
function saveSubjectProgress() { safeSave('cv_subjects', subjectProgress); }

let devSubjectProgress = safeLoad('cv_dev_subjects', {});
function saveDevSubjectProgress() { safeSave('cv_dev_subjects', devSubjectProgress); }


function toggleMobileNavMenu() {
  const menu = document.getElementById('navRailMenu');
  const toggle = document.getElementById('mobileNavToggle');
  if (!menu) return;
  const opening = !menu.classList.contains('mobile-open');
  menu.classList.toggle('mobile-open', opening);
  if (toggle) toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
  if (opening) {
    document.body.style.overflow = 'hidden';
    const act = menu.querySelector('.nav-tab.active') || menu.querySelector('.nav-tab');
    if (act) act.focus();
  } else {
    closeMobileNavMenu(false);
  }
}

function closeMobileNavMenu(restoreFocus) {
  const menu = document.getElementById('navRailMenu');
  const toggle = document.getElementById('mobileNavToggle');
  if (!menu || !menu.classList.contains('mobile-open')) return;
  menu.classList.remove('mobile-open');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
  if (!document.getElementById('modalOverlay')?.classList.contains('open')) {
    document.body.style.overflow = '';
  }
  if (restoreFocus && toggle) toggle.focus();
}

function activateNavTab(btn, shouldFocus = false) {
  const tabs = [...document.querySelectorAll('.nav-tab')];
  tabs.forEach(b => {
    const isAct = b === btn;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    b.setAttribute('tabindex', isAct ? '0' : '-1');
  });
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + btn.dataset.tab)?.classList.add('active');
  if (btn.dataset.tab !== 'revision' && typeof stopPatternPlayback === 'function') stopPatternPlayback();
  if (btn.dataset.tab === 'revision') renderRevisionTab();
  if (btn.dataset.tab === 'companies') renderCompaniesTab();
  if (btn.dataset.tab === 'subjects') renderSubjectsTab();
  if (btn.dataset.tab === 'streak') renderStreakTab();
  if (btn.dataset.tab === 'planner') renderPlannerTab();
  if (btn.dataset.tab === 'notespace') renderNoteSpaceTab();
  if (btn.dataset.tab === 'devplanner') renderDevPlannerTab();
  if (btn.dataset.tab === 'cp') renderCPTab();
  closeMobileNavMenu(false);
  if (shouldFocus) btn.focus();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof btn.scrollIntoView === 'function') {
    btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }
}

document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => activateNavTab(btn, false));
});

const navTabList = document.querySelector('.nav-tabs[role="tablist"]');
if (navTabList) {
  navTabList.addEventListener('keydown', e => {
    const tabs = [...navTabList.querySelectorAll('.nav-tab')];
    const cur = tabs.indexOf(document.activeElement);
    if (cur === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      activateNavTab(tabs[next], true);
    }
  });
}


const SECTION_ICONS = {};

function groupProblems() {
  const grouped = {};
  PROBLEMS.forEach(p => {
    if (!grouped[p.section]) grouped[p.section] = {};
    if (!grouped[p.section][p.subsection]) grouped[p.section][p.subsection] = [];
    grouped[p.section][p.subsection].push(p);
  });
  return grouped;
}

function renderSidebar(grouped) {
  const sb = document.getElementById('sidebar');
  let html = `<div class="sidebar-drawer-head"><span>Topics</span><button type="button" class="modal-close" onclick="closeSidebarDrawer()" aria-label="Close"><i class="ico ico-xmark" aria-hidden="true"></i></button></div>`;
  Object.keys(grouped).forEach((sec, i) => {
    const problems = Object.values(grouped[sec]).flat();
    const total = problems.length;
    const done = problems.filter(p => solved[p.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    html += `<button type="button" class="section-nav-item${i === 0 ? ' active' : ''}" onclick="scrollToSection('sec-${i}',this)">
      <div><div class="section-nav-left">${escapeHtml(sec)}</div>
      <div class="section-progress-bar"><div class="section-progress-fill" style="width:${pct}%"></div></div></div>
      <span class="section-progress-mini">${done}/${total}</span></button>`;
  });
  sb.innerHTML = html;
}

function openSidebarDrawer() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebarBackdrop');
  const btn = document.getElementById('mobileTopicsBtn');
  if (!sb) return;
  sb.classList.add('drawer-open');
  if (bd) bd.classList.add('open');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  const closeBtn = sb.querySelector('.modal-close') || sb.querySelector('.section-nav-item');
  if (closeBtn) closeBtn.focus();
}

function closeSidebarDrawer() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebarBackdrop');
  const btn = document.getElementById('mobileTopicsBtn');
  const wasOpen = sb && sb.classList.contains('drawer-open');
  if (sb) sb.classList.remove('drawer-open');
  if (bd) bd.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (wasOpen) {
    if (!document.getElementById('modalOverlay')?.classList.contains('open')) {
      document.body.style.overflow = '';
    }
    if (btn && window.innerWidth <= 900) btn.focus();
  }
}

function renderContent(grouped) {
  const ct = document.getElementById('content');
  const legendHtml = TAG_TYPES.map(t => `<span class="tl-item"><i class="ico ico-${t.ico}" aria-hidden="true"></i> ${t.title}</span>`).join('');
  let html = `<div class="tag-legend" aria-label="Tag legend">${legendHtml}</div>`;
  let idx = 1;
  Object.keys(grouped).forEach((sec, si) => {
    const problems = Object.values(grouped[sec]).flat();
    const total = problems.length;
    const done = problems.filter(p => solved[p.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    html += `<div class="section-block" id="sec-${si}">
      <button type="button" class="section-header" aria-expanded="true" onclick="toggleSection(this)">
        <span class="section-title">${escapeHtml(sec)}</span>
        <div class="section-meta"><span class="section-count">${total} problems</span>
        <span class="section-prog">${pct}%</span><i class="ico ico-nav-arrow-down collapse-arrow" aria-hidden="true"></i></div></button>`;
    Object.keys(grouped[sec]).forEach(sub => {
      html += `<div class="subsection-block"><div class="subsection-header">${escapeHtml(sub)}</div>`;
      grouped[sec][sub].forEach(p => {
        const isSolved = !!solved[p.id];
        const hasNote = !!(notes[p.id] || '').trim();
        const pTags = tags[p.id] || [];
        let links = '';
        if (p.lc) links += `<a href="${escapeHtml(p.lc)}" target="_blank" rel="noopener noreferrer" class="link-btn link-lc" title="LeetCode" aria-label="Open on LeetCode"><i class="ico ico-leetcode" aria-hidden="true"></i></a>`;
        if (p.gfg) links += `<a href="${escapeHtml(p.gfg)}" target="_blank" rel="noopener noreferrer" class="link-btn link-gfg" title="GeeksforGeeks" aria-label="Open on GeeksforGeeks"><i class="ico ico-geeksforgeeks" aria-hidden="true"></i></a>`;
        if (p.cf) links += `<a href="${escapeHtml(p.cf)}" target="_blank" rel="noopener noreferrer" class="link-btn link-cf" title="Codeforces" aria-label="Open on Codeforces"><i class="ico ico-codeforces" aria-hidden="true"></i></a>`;
        const tagBtns = TAG_TYPES.map(t => {
          const isAct = pTags.includes(t.key);
          return `<button type="button" class="tag-btn${isAct ? ' active' : ''}" data-tag="${t.key}" data-tooltip="${t.title}" title="${t.title}" aria-label="Mark as ${t.title}" aria-pressed="${isAct ? 'true' : 'false'}" onclick="event.stopPropagation();toggleTag(${p.id},'${t.key}',this)"><i class="ico ico-${t.ico}" aria-hidden="true"></i></button>`;
        }).join('');
        const safeName = escapeHtml(p.name);
        html += `<div class="problem-row${isSolved ? ' solved' : ''}${hasNote ? ' has-note' : ''}" data-id="${p.id}" data-diff="${escapeHtml(p.difficulty.toLowerCase())}" data-name="${escapeHtml(p.name.toLowerCase())}" data-tags="${escapeHtml(pTags.join(','))}">
          <div class="pr-main">
            <button type="button" class="check-btn" role="checkbox" aria-checked="${isSolved ? 'true' : 'false'}" aria-label="Mark ${safeName} solved" onclick="toggleSolved(${p.id},this)"></button>
            <span class="problem-num">${idx}</span>
            <button type="button" class="problem-name" onclick="openModal(${p.id})">${safeName}</button>
            <span class="diff-badge diff-${escapeHtml(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
          </div>
          <div class="pr-actions">
            <div class="links">${links}</div>
            ${tagBtns}
            <button type="button" class="code-btn" aria-label="View solution for ${safeName}" title="Solution" onclick="openModal(${p.id})"><i class="ico ico-code" aria-hidden="true"></i></button>
            <button type="button" class="note-btn" aria-label="Toggle notes for ${safeName}" title="Notes" aria-expanded="false" onclick="toggleNote(${p.id},this)"><i class="ico ico-notes" aria-hidden="true"></i></button>
          </div>
        </div>
        <div class="note-panel" id="note-${p.id}"><textarea class="note-area" aria-label="Notes for ${safeName}" placeholder="Your notes..." oninput="saveNote(${p.id},this.value)">${escapeHtml(notes[p.id] || '')}</textarea></div>`;
        idx++;
      });
      html += '</div>';
    });
    html += '</div>';
  });
  html += `<div id="trackerEmptyState" class="tracker-empty" style="display:none"><p>No problems match your filters.</p><button type="button" class="pln-btn pln-btn-secondary" onclick="clearTrackerFilters()">Clear filters</button></div>`;
  ct.innerHTML = html;
}

function scrollToSection(id, el) {
  document.querySelectorAll('.section-nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  closeSidebarDrawer();
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

function toggleSection(header) {
  const block = header.parentElement;
  const collapsed = block.classList.toggle('collapsed');
  header.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
}

function toggleSolved(id, el) {
  const probRow = el.closest('.problem-row');
  const ptRow = el.closest('.pt-item');

  if (solved[id]) {
    delete solved[id];
    if (probRow) probRow.classList.remove('solved');
    if (ptRow) ptRow.classList.remove('done', 'solved');
  } else {
    solved[id] = new Date().getTime();
    if (probRow) probRow.classList.add('solved');
    if (ptRow) ptRow.classList.add('done', 'solved');
  }
  const nowSolved = !!solved[id];
  if (el && el.hasAttribute('aria-checked')) el.setAttribute('aria-checked', nowSolved ? 'true' : 'false');
  document.querySelectorAll(`.problem-row[data-id="${id}"] .check-btn`).forEach(cb => {
    cb.setAttribute('aria-checked', nowSolved ? 'true' : 'false');
  });

  safeSave('a2z_solved', solved);
  updateStats();
  logStreak();

  // Keep Planner and NoteSpace views synchronized if active
  if (document.getElementById('tab-planner')?.classList.contains('active')) {
    renderPlannerTab();
  } else if (typeof plannerData !== 'undefined' && plannerData.totalQ) {
    renderPlannerProgress(true);
  }
  if (document.getElementById('tab-notespace')?.classList.contains('active')) {
    renderNoteSpaceTab();
  }
}

function toggleTag(id, tagKey, el) {
  if (!tags[id]) tags[id] = [];
  const idx = tags[id].indexOf(tagKey);
  if (idx >= 0) { tags[id].splice(idx, 1); if (el) { el.classList.remove('active'); el.setAttribute('aria-pressed', 'false'); } }
  else { tags[id].push(tagKey); if (el) { el.classList.add('active'); el.setAttribute('aria-pressed', 'true'); } }
  if (tags[id].length === 0) delete tags[id];
  safeSave('cv_tags', tags);

  const row = el ? el.closest('.problem-row') : document.querySelector(`.problem-row[data-id="${id}"]`);
  if (row) row.dataset.tags = (tags[id] || []).join(',');
  // Sync DSA row tag buttons if toggled from NoteSpace/Planner
  document.querySelectorAll(`.problem-row[data-id="${id}"] .tag-btn`).forEach(btn => {
    const on = (tags[id] || []).includes(btn.dataset.tag);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (typeof plannerData !== 'undefined') {
    delete plannerData.dailyPlan;
    savePlanner();
  }
}

function toggleNote(id, btn) {
  const panel = document.getElementById('note-' + id);
  if (!panel) return;
  const open = panel.classList.toggle('open');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function saveNote(id, val) {
  const row = document.querySelector(`.problem-row[data-id="${id}"]`);
  if (val.trim()) { notes[id] = val; if (row) row.classList.add('has-note'); }
  else { delete notes[id]; if (row) row.classList.remove('has-note'); }
  safeSave('a2z_notes', notes);
  // Sync textarea in DSA sheet if edited from NoteSpace/Planner
  const sheetTa = document.querySelector(`#note-${id} textarea`);
  if (sheetTa && sheetTa.value !== val) sheetTa.value = val;
}

function updateStats() {
  const total = PROBLEMS.length;
  const sCnt = Object.keys(solved).length;
  const eSolved = PROBLEMS.filter(p => solved[p.id] && p.difficulty === 'Easy').length;
  const mSolved = PROBLEMS.filter(p => solved[p.id] && p.difficulty === 'Medium').length;
  const hSolved = PROBLEMS.filter(p => solved[p.id] && p.difficulty === 'Hard').length;
  const pct = total ? Math.round(sCnt / total * 100) : 0;
  document.getElementById('solvedCount').textContent = sCnt;
  document.getElementById('totalCount').textContent = total;
  document.getElementById('easyCount').textContent = eSolved;
  document.getElementById('medCount').textContent = mSolved;
  document.getElementById('hardCount').textContent = hSolved;
  document.getElementById('ringPct').textContent = pct + '%';
  const circ = 2 * Math.PI * 26;
  const ringCircle = document.getElementById('ringCircle');
  if (ringCircle) ringCircle.style.strokeDashoffset = circ - (circ * pct / 100);
  const progressRuleFill = document.getElementById('progressRuleFill');
  if (progressRuleFill) {
    progressRuleFill.style.width = pct + '%';
    progressRuleFill.classList.toggle('is-complete', pct >= 100);
  }
  document.getElementById('topProgress').style.width = pct + '%';
  renderSidebar(groupProblems());
}

function syncFilterPressed() {
  document.querySelectorAll('.controls .filter-btn[data-filter], .controls .filter-btn.tag-filter').forEach(b => {
    b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
  });
}

function setFilter(f, btn) {
  currentFilter = f;
  currentTagFilter = null;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  syncFilterPressed();
  applyFilters();
}

function setTagFilter(tagKey, btn) {
  if (currentTagFilter === tagKey) {
    currentTagFilter = null;
    btn.classList.remove('active');
  } else {
    currentTagFilter = tagKey;
    document.querySelectorAll('.filter-btn.tag-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  currentFilter = 'all';
  document.querySelectorAll('.filter-btn:not(.tag-filter)').forEach(b => b.classList.remove('active'));
  document.querySelector('.filter-btn[data-filter="all"]')?.classList.add('active');
  syncFilterPressed();
  applyFilters();
}

function clearTrackerFilters() {
  currentFilter = 'all';
  currentTagFilter = null;
  currentSearch = '';
  const si = document.getElementById('searchInput');
  if (si) si.value = '';
  document.querySelectorAll('.controls .filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.controls .filter-btn[data-filter="all"]')?.classList.add('active');
  syncFilterPressed();
  applyFilters();
}

function applyFilters() {
  let visibleCount = 0;
  document.querySelectorAll('.problem-row').forEach(row => {
    const id = Number(row.dataset.id);
    const diff = row.dataset.diff;
    const name = row.dataset.name;
    const rowTags = row.dataset.tags;
    let show = true;
    if (currentSearch && !name.includes(currentSearch.toLowerCase())) show = false;
    if (currentFilter === 'solved' && !solved[id]) show = false;
    if (currentFilter === 'unsolved' && solved[id]) show = false;
    if (currentFilter === 'easy' && diff !== 'easy') show = false;
    if (currentFilter === 'medium' && diff !== 'medium') show = false;
    if (currentFilter === 'hard' && diff !== 'hard') show = false;
    if (currentTagFilter && (!rowTags || !rowTags.includes(currentTagFilter))) show = false;
    row.classList.toggle('hidden', !show);
    if (show) visibleCount++;
    const notePanel = document.getElementById('note-' + id);
    if (notePanel) notePanel.style.display = show ? '' : 'none';
  });
  document.querySelectorAll('.section-block').forEach(sec => {
    const anyVisible = sec.querySelector('.problem-row:not(.hidden)') !== null;
    sec.style.display = anyVisible ? '' : 'none';
  });
  const emptyEl = document.getElementById('trackerEmptyState');
  if (emptyEl) emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
}

document.getElementById('searchInput').addEventListener('input', function () {
  currentSearch = this.value;
  applyFilters();
});


const problemsById = {};
PROBLEMS.forEach(p => problemsById[p.id] = p);

let _modalReturnFocus = null;
let _notesReturnFocus = null;

function _getFocusable(container) {
  if (!container) return [];
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.offsetParent !== null || getComputedStyle(el).position === 'fixed');
}

function _trapFocusIn(container, e) {
  if (e.key !== 'Tab') return;
  const focusable = _getFocusable(container);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function openModal(id) {
  const p = problemsById[id];
  if (!p) return;
  _modalReturnFocus = document.activeElement;
  document.getElementById('modalTitle').textContent = p.name;
  document.getElementById('modalSection').innerHTML = `${escapeHtml(p.section)} <i class="ico ico-nav-arrow-right ico-sep" aria-hidden="true"></i> ${escapeHtml(p.subsection)}`;
  const diffEl = document.getElementById('modalDiff');
  diffEl.textContent = p.difficulty;
  diffEl.className = 'diff-badge diff-' + p.difficulty;
  let linksHTML = '';
  if (p.lc) linksHTML += `<a href="${escapeHtml(p.lc)}" target="_blank" rel="noopener noreferrer" class="link-btn link-lc">LeetCode</a>`;
  if (p.gfg) linksHTML += `<a href="${escapeHtml(p.gfg)}" target="_blank" rel="noopener noreferrer" class="link-btn link-gfg">GFG</a>`;
  if (p.cf) linksHTML += `<a href="${escapeHtml(p.cf)}" target="_blank" rel="noopener noreferrer" class="link-btn link-cf">Codeforces</a>`;
  document.getElementById('modalLinks').innerHTML = linksHTML || '<span style="color:var(--muted);font-size:12px">No external links</span>';
  document.getElementById('modalCode').textContent = p.code || '// No solution available.';
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  const focusables = _getFocusable(overlay.querySelector('.modal'));
  if (focusables.length) focusables[0].focus();
}
function closeModal(e) { if (e.target.id === 'modalOverlay') closeModalDirect(); }
function closeModalDirect() {
  const overlay = document.getElementById('modalOverlay');
  const wasOpen = overlay?.classList.contains('open');
  overlay?.classList.remove('open');
  document.body.style.overflow = '';
  if (wasOpen && _modalReturnFocus && typeof _modalReturnFocus.focus === 'function') {
    _modalReturnFocus.focus();
    _modalReturnFocus = null;
  }
}
document.addEventListener('keydown', e => {
  const modalOverlay = document.getElementById('modalOverlay');
  const modalOpen = modalOverlay && modalOverlay.classList.contains('open');
  const drawerOpen = document.getElementById('sidebar')?.classList.contains('drawer-open');
  const mobileNavOpen = document.getElementById('navRailMenu')?.classList.contains('mobile-open');
  const notesOpen = document.getElementById('subjectsWorkspace')?.classList.contains('notes-open');
  const profileOpen = document.getElementById('profileDropdown')?.classList.contains('open');
  if (e.key === 'Escape') {
    if (profileOpen) { closeProfileMenu(true); return; }
    if (mobileNavOpen) { closeMobileNavMenu(true); return; }
    if (modalOpen) { closeModalDirect(); return; }
    if (drawerOpen) { closeSidebarDrawer(); return; }
    if (notesOpen) { closeSubjectNotes(); return; }
  }
  if (profileOpen && !modalOpen && !drawerOpen) {
    _handleProfileMenuKeydown(e);
  }
  if (modalOpen) {
    _trapFocusIn(modalOverlay.querySelector('.modal'), e);
  } else if (drawerOpen) {
    _trapFocusIn(document.getElementById('sidebar'), e);
  } else if (mobileNavOpen) {
    _trapFocusIn(document.getElementById('navRailMenu'), e);
  } else if (notesOpen && document.getElementById('subjectNotesPane')?.contains(document.activeElement)) {
    _trapFocusIn(document.getElementById('subjectNotesPane'), e);
  }
});

// Delegated Enter/Space activation for any remaining role="button" / role="checkbox" elements
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target;
  if (!t || t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return;
  const role = t.getAttribute('role');
  if (role === 'button' || role === 'checkbox') {
    e.preventDefault();
    t.click();
  }
});

function resetAll() {
  if (confirm('Reset ALL progress? This cannot be undone.')) {
    solved = {}; tags = {};
    safeSave('a2z_solved', {});
    safeSave('cv_tags', {});
    updateStats();
    location.reload();
  }
}

function getToday() { return new Date().toISOString().split('T')[0]; }

function logStreak() {
  const today = getToday();
  streakData.log[today] = Object.keys(solved).length;
  saveStreak();
  updateStreakBadge();
}

function calculateStreak() {
  const allDays = Object.keys(streakData.log).sort();
  if (allDays.length === 0) return { current: 0, longest: 0, activeDays: 0 };
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  // Current streak
  let current = 0;
  let checkDate;
  if (streakData.log[today] !== undefined) { current = 1; checkDate = new Date(Date.now() - 86400000); }
  else if (streakData.log[yesterday] !== undefined) { current = 1; checkDate = new Date(new Date(yesterday).getTime() - 86400000); }
  if (current > 0) {
    while (true) {
      const d = checkDate.toISOString().split('T')[0];
      if (streakData.log[d] !== undefined) { current++; checkDate = new Date(checkDate.getTime() - 86400000); }
      else break;
    }
  }
  // Longest streak
  let tempStreak = 1, longest = 1;
  for (let i = 1; i < allDays.length; i++) {
    const diff = (new Date(allDays[i]) - new Date(allDays[i - 1])) / 86400000;
    if (diff === 1) { tempStreak++; longest = Math.max(longest, tempStreak); }
    else tempStreak = 1;
  }
  if (allDays.length <= 1) longest = allDays.length;
  return { current, longest, activeDays: allDays.length };
}

function getTodaySolvedCount() {
  const today = getToday();
  const todayTotal = streakData.log[today] || 0;
  const sortedDays = Object.keys(streakData.log).sort();
  let prevTotal = 0;
  for (let i = sortedDays.length - 1; i >= 0; i--) {
    if (sortedDays[i] < today) { prevTotal = streakData.log[sortedDays[i]]; break; }
  }
  return Math.max(0, todayTotal - prevTotal);
}

function updateStreakBadge() {
  const { current } = calculateStreak();
  const countEl = document.getElementById('navStreakCount');
  if (countEl) countEl.textContent = current;
  const badge = document.getElementById('navStreakBadge');
  if (badge) {
    const label = `Current streak: ${current} ${current === 1 ? 'day' : 'days'}`;
    badge.setAttribute('aria-label', label);
    badge.setAttribute('title', label);
  }
}

function renderStreakTab() {
  const { current, longest, activeDays } = calculateStreak();
  document.getElementById('bigStreakCount').textContent = current;
  document.getElementById('currentStreak').textContent = current;
  document.getElementById('longestStreak').textContent = longest;
  document.getElementById('totalSolvedStat').textContent = Object.keys(solved).length;
  document.getElementById('activeDays').textContent = activeDays;
  const todaySolved = getTodaySolvedCount();
  const goal = streakData.goal || 3;
  const gPct = Math.min(100, Math.round(todaySolved / goal * 100));
  const goalFillEl = document.getElementById('goalFill');
  if (goalFillEl) {
    goalFillEl.style.width = gPct + '%';
    goalFillEl.classList.toggle('is-complete', gPct >= 100);
  }
  document.getElementById('goalText').textContent = todaySolved + ' / ' + goal;
  document.getElementById('goalInput').value = goal;
  renderCalendar();
  renderMilestones(current);
}

function renderCalendar() {
  const grid = document.getElementById('calGrid');
  let html = '';
  const today = new Date();
  const sortedDays = Object.keys(streakData.log || {}).sort();
  for (let week = 12; week >= 0; week--) {
    for (let day = 0; day < 7; day++) {
      const d = new Date(today);
      d.setDate(d.getDate() - (week * 7 + (6 - day)));
      const dateStr = d.toISOString().split('T')[0];
      const isToday = dateStr === getToday();
      const val = streakData.log[dateStr];
      let daySolved = 0;
      let level = '';
      if (val !== undefined) {
        const idx = sortedDays.indexOf(dateStr);
        const prevVal = idx > 0 ? streakData.log[sortedDays[idx - 1]] : 0;
        daySolved = Math.max(0, val - prevVal);
        if (daySolved >= 10) level = 'level-4';
        else if (daySolved >= 5) level = 'level-3';
        else if (daySolved >= 2) level = 'level-2';
        else if (daySolved >= 1) level = 'level-1';
      }
      const label = `${dateStr} · ${daySolved} solved`;
      html += `<div class="cal-day ${level} ${isToday ? 'today' : ''}" title="${label}" aria-label="${label}"><span class="cal-tooltip">${label}</span></div>`;
    }
  }
  grid.innerHTML = html;
}

function renderMilestones(cs) {
  const ms = [{ d: 7, i: '7', l: '1 Week' }, { d: 14, i: '14', l: '2 Weeks' }, { d: 30, i: '30', l: '1 Month' }, { d: 60, i: '60', l: '2 Months' }, { d: 100, i: '100', l: '100 Days' }, { d: 200, i: '200', l: '200 Days' }, { d: 365, i: '365', l: '1 Year' }];
  document.getElementById('milestonesGrid').innerHTML = ms.map(m =>
    `<div class="milestone ${cs >= m.d ? 'achieved' : ''}"><div class="ms-icon">${m.i}</div><div class="ms-days">${m.d}d</div><div class="ms-label">${m.l}</div></div>`
  ).join('');
}

document.getElementById('goalInput').addEventListener('change', function () {
  streakData.goal = Math.max(1, Math.min(50, parseInt(this.value) || 3));
  saveStreak();
  renderStreakTab();
});


let currentRevisionTopic = 'All';
let revisionDetailOpen = false;

function renderRevisionTab() {
  if (revisionDetailOpen) return;
  const topics = ['All', ...Object.keys(PATTERNS)];
  document.getElementById('topicSelector').innerHTML = topics.map(t =>
    `<button class="topic-chip ${t === currentRevisionTopic ? 'active' : ''}" onclick="selectRevisionTopic('${t}')">${t}</button>`
  ).join('');
  const grid = document.getElementById('patternsGrid');
  grid.style.display = 'grid';
  document.getElementById('patternDetail').classList.remove('active');
  let patterns = [];
  if (currentRevisionTopic === 'All') {
    Object.entries(PATTERNS).forEach(([topic, pats]) => pats.forEach(p => patterns.push({ ...p, topic })));
  } else {
    patterns = (PATTERNS[currentRevisionTopic] || []).map(p => ({ ...p, topic: currentRevisionTopic }));
  }
  grid.innerHTML = patterns.map((p, pi) =>
    `<div class="pattern-card" role="button" tabindex="0" data-topic="${escapeHtml(p.topic)}" data-name="${escapeHtml(p.name)}" onclick="openPatternDetailFromEl(this)">
      <div class="p-card-head"><span class="p-idx">${String(pi + 1).padStart(2, '0')}</span><div class="p-icon" aria-hidden="true"><i class="ico ico-${escapeHtml(p.icon)}"></i></div></div>
      <div class="p-name">${escapeHtml(p.name)}</div>
      <div class="p-desc">${escapeHtml(p.desc)}</div>
      <div class="p-tags"><span class="p-tag ${p.difficulty === 'Easy' ? 'easy' : p.difficulty === 'Medium' ? 'med' : 'hard'}">${escapeHtml(p.difficulty)}</span>
      <span class="p-tag p-tag-topic">${escapeHtml(p.topic)}</span></div>
      <div class="p-problems">${p.problems.length} related problem${p.problems.length !== 1 ? 's' : ''}</div></div>`
  ).join('');
}

function selectRevisionTopic(topic) { currentRevisionTopic = topic; revisionDetailOpen = false; renderRevisionTab(); }

function openPatternDetailFromEl(el) {
  openPatternDetail(el.dataset.topic, el.dataset.name);
}

function openPatternDetail(topic, name) {
  const pattern = PATTERNS[topic]?.find(p => p.name === name);
  if (!pattern) return;
  revisionDetailOpen = true;
  document.getElementById('patternsGrid').style.display = 'none';
  document.getElementById('topicSelector').style.display = 'none';
  const detail = document.getElementById('patternDetail');
  detail.classList.add('active');
  const rp = pattern.problems.map(id => problemsById[id]).filter(Boolean);
  const dryRun = typeof getPatternDryRun === 'function' ? getPatternDryRun(topic, name) : null;
  const cxHtml = dryRun?.complexity
    ? `<div class="pd-meta-pills">
        <span class="pd-meta-pill">${escapeHtml(topic)}</span>
        <span class="pd-meta-pill">${escapeHtml(pattern.difficulty)}</span>
        <span class="pd-meta-pill">Time: ${escapeHtml(dryRun.complexity.time)}</span>
        <span class="pd-meta-pill">Space: ${escapeHtml(dryRun.complexity.space)}</span>
      </div>`
    : '';
  const studioHtml = typeof renderPatternStudio === 'function'
    ? renderPatternStudio(topic, name)
    : `<div class="pd-template"><h4>Template / Pseudocode</h4><pre>${escapeHtml(pattern.template)}</pre></div>`;
  detail.innerHTML = `
    <button type="button" class="pattern-back" onclick="closePatternDetail()"><i class="ico ico-arrow-left" aria-hidden="true"></i> Back to Patterns</button>
    <div class="pd-header"><div class="pd-icon" aria-hidden="true"><i class="ico ico-${escapeHtml(pattern.icon)}"></i></div>
    <div class="pd-info"><h3>${pattern.name}</h3><p>${pattern.desc}</p>${cxHtml}</div></div>
    ${studioHtml}
    <div class="pd-problems-list"><h4>Related Problems (${rp.length})</h4>
    ${rp.map(p => `<div class="pd-problem-item" role="button" tabindex="0" onclick="openModal(${p.id})">
      <span class="diff-badge diff-${escapeHtml(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
      <span class="name">${escapeHtml(p.name)}</span>
      <span class="pd-problem-sec">${escapeHtml(p.section)}</span></div>`).join('')}</div>`;
  if (typeof initPatternStudioStep === 'function') initPatternStudioStep();
}

function closePatternDetail() {
  if (typeof stopPatternPlayback === 'function') stopPatternPlayback();
  revisionDetailOpen = false;
  document.getElementById('topicSelector').style.display = '';
  document.getElementById('patternDetail').classList.remove('active');
  renderRevisionTab();
}

function escapeHtml(t) {
  return String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


let currentSubject = 'os';

function renderSubjectsTab() {
  document.getElementById('subjectTabs').innerHTML = SUBJECTS.map(s => {
    const pct = getSubjectProgress(s.id);
    const qDone = getSubjectQProgress(s.id);
    const qTotal = s.nodes.reduce((a, n) => a + n.questions.length, 0);
    return `<div class="subject-tab ${s.id === currentSubject ? 'active' : ''}" role="button" tabindex="0" onclick="selectSubject('${s.id}')">
      <div class="st-icon">${s.icon}</div>
      <div class="st-name">${s.name}</div>
      <div class="st-prog-row">
        <div class="st-prog-bar"><div class="st-prog-fill" style="width:${pct}%"></div></div>
        <span class="st-prog-label">${qDone}/${qTotal}</span>
      </div></div>`;
  }).join('');
  renderRoadmap();
}

function selectSubject(id) {
  currentSubject = id;
  closeSubjectNotes();
  renderSubjectsTab();
}

function getSubjectProgress(sid) {
  const s = SUBJECTS.find(s => s.id === sid);
  if (!s) return 0;
  const done = s.nodes.filter((_, i) => subjectProgress[sid + '-' + i]).length;
  return s.nodes.length ? Math.round(done / s.nodes.length * 100) : 0;
}

function getSubjectQProgress(sid) {
  const s = SUBJECTS.find(s => s.id === sid);
  if (!s) return 0;
  let done = 0;
  s.nodes.forEach((node, i) => {
    const qData = subjectProgress[sid + '-q-' + i] || {};
    done += Object.values(qData).filter(Boolean).length;
  });
  return done;
}

function renderRoadmap() {
  const subject = SUBJECTS.find(s => s.id === currentSubject);
  if (!subject) return;

  const notesHtml = (subject.notes || []).map(n => `<div class="rm-subject-note">${n}</div>`).join('');
  const hasNoteFile = !!subject.noteFile;
  const notesBanner = hasNoteFile ? `
    <div class="rm-notes-banner">
      <div class="rm-notes-banner-info">
        <span class="rm-notes-banner-title">Interactive Whiteboard Notes</span>
        <span class="rm-notes-banner-sub">Click any topic's <strong>Open Notes</strong> button or topic chip to jump directly to its diagram</span>
      </div>
      <button type="button" class="rm-notes-banner-btn" onclick="openSubjectNotes('${currentSubject}')">Open ${subject.name} Notes <i class="ico ico-arrow-up-right" aria-hidden="true"></i></button>
    </div>` : '';

  document.getElementById('roadmapContainer').innerHTML =
    `${notesBanner}${notesHtml}
     <div class="roadmap-flow">${subject.nodes.map((node, i) => {
    const key = currentSubject + '-' + i;
    const completed = !!subjectProgress[key];
    const qKey = currentSubject + '-q-' + i;
    const qData = subjectProgress[qKey] || {};
    const isLast = i === subject.nodes.length - 1;
    const qDoneCount = Object.values(qData).filter(Boolean).length;
    return `<div class="roadmap-node">
      <div class="rm-marker">
        <div class="rm-dot ${completed ? 'completed' : ''}" role="checkbox" aria-checked="${completed ? 'true' : 'false'}" aria-label="Mark ${escapeHtml(node.title)} done" tabindex="0" onclick="toggleSubjectNode('${key}', event)" title="Mark topic done"></div>
        ${!isLast ? `<div class="rm-line ${completed ? 'completed' : ''}"></div>` : ''}
      </div>
      <div class="rm-card ${completed ? 'completed' : ''}">
        <div class="rm-card-top" role="button" tabindex="0" onclick="toggleRoadmapQuestions(this.closest('.rm-card'))">
          <div class="rm-card-header-row">
            <h4>${node.title}${completed ? ' <span class="rm-done-tick">done</span>' : ''}</h4>
            ${hasNoteFile ? `<button type="button" class="rm-notes-btn" onclick="event.stopPropagation();openSubjectNotes('${currentSubject}', ${i})" title="Open interactive whiteboard notes for ${node.title}">Open Notes <i class="ico ico-arrow-up-right" aria-hidden="true"></i></button>` : ''}
          </div>
          <p>${node.desc}</p>
          <div class="rm-topics">${node.topics.map((t, ti) => {
            const isChipActive = activeNotesState && activeNotesState.sid === currentSubject && activeNotesState.nodeIdx === i && activeNotesState.topicIdx === ti;
            return hasNoteFile
              ? `<span class="rm-topic has-notes ${isChipActive ? 'active' : ''}" role="button" tabindex="0" onclick="event.stopPropagation();openSubjectNotes('${currentSubject}', ${i}, ${ti})" title="Open notes for ${t}">${t}</span>`
              : `<span class="rm-topic">${t}</span>`;
          }).join('')}</div>
          <div class="rm-q-toggle">${qDoneCount}/${node.questions.length} questions <i class="ico ico-nav-arrow-down" aria-hidden="true"></i></div>
        </div>
        <div class="rm-questions">
          ${node.concepts && node.concepts.length ? `<div class="rm-concepts">
            <div class="rm-concepts-label">Key Concepts</div>
            <ul class="rm-concepts-list">${node.concepts.map(c => `<li>${c}</li>`).join('')}</ul>
          </div>` : ''}
          <div class="rm-q-section-label">Interview Questions</div>
          ${node.questions.map((q, qi) => `<div class="rm-q-item">
            <div class="rm-q-check ${qData[qi] ? 'done' : ''}" role="checkbox" aria-checked="${qData[qi] ? 'true' : 'false'}" aria-label="Mark question solved" tabindex="0" onclick="event.stopPropagation();toggleSubjectQ('${currentSubject}',${i},${qi},this)"></div>
            <span>${q}</span>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function toggleRoadmapQuestions(card) {
  card.querySelector('.rm-questions')?.classList.toggle('open');
}

function toggleSubjectNode(key, e) {
  if (e && e.stopPropagation) e.stopPropagation();
  else if (typeof event !== 'undefined' && event.stopPropagation) event.stopPropagation();
  subjectProgress[key] = !subjectProgress[key];
  saveSubjectProgress();
  renderSubjectsTab();
}

function toggleSubjectQ(sid, ni, qi, el) {
  const qKey = sid + '-q-' + ni;
  if (!subjectProgress[qKey]) subjectProgress[qKey] = {};
  subjectProgress[qKey][qi] = !subjectProgress[qKey][qi];
  el.classList.toggle('done');
  el.setAttribute('aria-checked', subjectProgress[qKey][qi] ? 'true' : 'false');
  saveSubjectProgress();
}

let activeNotesState = null;
let snShowDiagram = false;

function buildSubjectNotesUrl(subject, topicId) {
  const base = encodeURI(subject.noteFile);
  return topicId ? `${base}#topic=${encodeURIComponent(topicId)}` : base;
}

function getFocusedNoteContent(sid, node, subtopicName, topicId) {
  const db = (typeof SUBJECT_NOTES !== 'undefined' && SUBJECT_NOTES[sid]) ? SUBJECT_NOTES[sid] : {};
  const entry = topicId ? db[topicId] : null;
  const subLower = (subtopicName || '').toLowerCase();

  if (entry && sid === 'oops') {
    return entry;
  }

  // Filter node concepts relevant to the clicked subtopic when available
  const matchingConcepts = (node && node.concepts) ? node.concepts.filter(c => {
    if (!subLower) return true;
    const words = subLower.split(/[\s\/-]+/).filter(w => w.length > 2);
    return words.some(w => c.toLowerCase().includes(w));
  }) : [];

  if (entry && sid === 'sd') {
    const firstConcept = (entry.concepts && entry.concepts[0]) || {};
    return {
      title: subtopicName || entry.title,
      summary: firstConcept.summary || entry.summary || (node ? node.desc : ''),
      bullets: matchingConcepts.length ? matchingConcepts : (node ? node.concepts : []),
      code: firstConcept.code || '',
      tradeoffs: firstConcept.tradeoffs || '',
      gotchas: firstConcept.gotchas || [],
      tableTitle: entry.tableTitle,
      tableHeaders: entry.tableHeaders,
      tableRows: entry.tableRows
    };
  }

  if (entry) {
    const filteredBullets = (entry.bullets || []).filter(b => {
      if (!subLower) return true;
      const words = subLower.split(/[\s\/-]+/).filter(w => w.length > 2);
      return words.some(w => b.toLowerCase().includes(w));
    });
    return {
      title: subtopicName || entry.title,
      summary: entry.summary || (node ? node.desc : ''),
      bullets: matchingConcepts.length
        ? matchingConcepts
        : (filteredBullets.length ? filteredBullets : (entry.bullets && entry.bullets.length ? entry.bullets : (node ? node.concepts : []))),
      code: entry.code || '',
      gotchas: entry.gotchas || []
    };
  }

  return {
    title: subtopicName || (node ? node.title : ''),
    summary: node ? node.desc : '',
    bullets: matchingConcepts.length ? matchingConcepts : (node ? (node.concepts || []) : []),
    code: '',
    gotchas: []
  };
}

function renderSubjectNotesBody(note) {
  const parts = [];
  if (note.summary) {
    parts.push(`<div class="snp-section"><div class="snp-label">Overview &amp; Intuition</div><div class="snp-summary">${escapeHtml(note.summary)}</div></div>`);
  }
  if (note.bullets && note.bullets.length) {
    parts.push(`<div class="snp-section"><div class="snp-label">Key Points &amp; Rules</div><ul class="snp-list">${note.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul></div>`);
  }
  if (note.code) {
    parts.push(`<div class="snp-section"><div class="snp-label">Code / Reference</div><pre class="snp-code"><code>${escapeHtml(note.code)}</code></pre></div>`);
  }
  if (note.tradeoffs) {
    parts.push(`<div class="snp-section"><div class="snp-label">Trade-Offs</div><div class="snp-summary">${escapeHtml(note.tradeoffs)}</div></div>`);
  }
  if (note.tableRows && note.tableRows.length) {
    parts.push(`<div class="snp-section"><div class="snp-label">${escapeHtml(note.tableTitle || 'Comparison')}</div><div class="snp-table-wrap"><table class="snp-table"><thead><tr>${(note.tableHeaders || []).map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${note.tableRows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`);
  }
  if (note.gotchas && note.gotchas.length) {
    parts.push(`<div class="snp-section snp-gotchas"><div class="snp-label">Interview Traps &amp; Gotchas</div><ul class="snp-list">${note.gotchas.map(g => `<li>${escapeHtml(g)}</li>`).join('')}</ul></div>`);
  }
  return parts.join('');
}

function openSubjectNotes(sid, nodeIdx = null, topicIdx = null) {
  const subject = SUBJECTS.find(s => s.id === sid);
  if (!subject || !subject.noteFile) return;

  // Clicking the already-active subtopic chip toggles the pane closed
  if (activeNotesState && activeNotesState.sid === sid && activeNotesState.nodeIdx === nodeIdx && activeNotesState.topicIdx === topicIdx && topicIdx !== null) {
    closeSubjectNotes();
    return;
  }

  _notesReturnFocus = document.activeElement;
  const node = (nodeIdx !== null && nodeIdx !== undefined) ? subject.nodes[nodeIdx] : null;
  const subtopicName = (node && topicIdx !== null && topicIdx !== undefined) ? node.topics[topicIdx] : null;
  const baseTopicId = (subtopicName && node.topicNotes && node.topicNotes[subtopicName])
    ? node.topicNotes[subtopicName]
    : (node?.noteTopic || '');
  const whiteboardTopicId = (subtopicName && sid !== 'oops' && baseTopicId)
    ? `${baseTopicId}@${subtopicName}`
    : baseTopicId;
  const url = buildSubjectNotesUrl(subject, whiteboardTopicId);

  document.getElementById('snSubjectBadge').textContent = subject.icon;
  document.getElementById('snModalTitle').textContent = subtopicName || (node ? node.title : `${subject.name} Notes`);
  document.getElementById('snModalSubtitle').textContent = subtopicName && node
    ? `${subject.name} · ${node.title}`
    : subject.name;
  document.getElementById('snExternalLink').href = url;

  const note = getFocusedNoteContent(sid, node, subtopicName, baseTopicId);
  document.getElementById('snPaneBody').innerHTML = renderSubjectNotesBody(note);

  activeNotesState = { sid, nodeIdx, topicIdx, url };

  if (snShowDiagram) {
    document.getElementById('snFrame').src = url;
  }

  document.getElementById('subjectsWorkspace').classList.add('notes-open');
  renderRoadmap();
  const pane = document.getElementById('subjectNotesPane');
  const closeBtn = pane?.querySelector('.modal-close');
  if (closeBtn) closeBtn.focus();
}

function toggleSubjectNotesDiagram() {
  snShowDiagram = !snShowDiagram;
  const btn = document.getElementById('snDiagramToggleBtn');
  const body = document.getElementById('snPaneBody');
  const wrap = document.getElementById('snDiagramWrap');
  btn.classList.toggle('active', snShowDiagram);
  body.style.display = snShowDiagram ? 'none' : 'flex';
  wrap.style.display = snShowDiagram ? 'block' : 'none';
  if (snShowDiagram && activeNotesState) {
    document.getElementById('snFrame').src = activeNotesState.url;
  }
}

function closeSubjectNotes() {
  const ws = document.getElementById('subjectsWorkspace');
  if (!ws || !ws.classList.contains('notes-open')) return;
  ws.classList.remove('notes-open');
  activeNotesState = null;
  snShowDiagram = false;
  const btn = document.getElementById('snDiagramToggleBtn');
  if (btn) btn.classList.remove('active');
  const body = document.getElementById('snPaneBody');
  const wrap = document.getElementById('snDiagramWrap');
  if (body) body.style.display = 'flex';
  if (wrap) wrap.style.display = 'none';
  renderRoadmap();
  if (_notesReturnFocus && typeof _notesReturnFocus.focus === 'function') {
    _notesReturnFocus.focus();
    _notesReturnFocus = null;
  }
}


let currentDevSubject = 'webd';

function renderDevPlannerTab() {
  document.getElementById('devSubjectTabs').innerHTML = DEV_SUBJECTS.map(s =>
    `<div class="subject-tab ${s.id === currentDevSubject ? 'active' : ''}" role="button" tabindex="0" onclick="selectDevSubject('${s.id}')">
      <div class="st-icon">${s.icon}</div><div class="st-name">${s.name}</div>
      <div class="st-prog">${getDevSubjectProgress(s.id)}%</div></div>`
  ).join('');
  renderDevRoadmap();
}

function selectDevSubject(id) { currentDevSubject = id; renderDevPlannerTab(); }

function getDevSubjectProgress(sid) {
  const s = DEV_SUBJECTS.find(s => s.id === sid);
  if (!s) return 0;
  const done = s.nodes.filter((_, i) => devSubjectProgress[sid + '-' + i]).length;
  return s.nodes.length ? Math.round(done / s.nodes.length * 100) : 0;
}

function renderDevRoadmap() {
  const subject = DEV_SUBJECTS.find(s => s.id === currentDevSubject);
  if (!subject) return;
  document.getElementById('devRoadmapContainer').innerHTML = `<div class="roadmap-flow">${subject.nodes.map((node, i) => {
    const key = currentDevSubject + '-' + i;
    const completed = !!devSubjectProgress[key];
    const qKey = currentDevSubject + '-q-' + i;
    const qData = devSubjectProgress[qKey] || {};
    const isLast = i === subject.nodes.length - 1;
    return `<div class="roadmap-node">
      <div class="rm-marker"><div class="rm-dot ${completed ? 'completed' : ''}" role="checkbox" aria-checked="${completed ? 'true' : 'false'}" aria-label="Mark ${escapeHtml(node.title)} complete" tabindex="0" onclick="toggleDevSubjectNode('${key}', event)" title="Mark complete"></div>
      ${!isLast ? `<div class="rm-line ${completed ? 'completed' : ''}"></div>` : ''}</div>
      <div class="rm-card ${completed ? 'completed' : ''}" role="button" tabindex="0" onclick="toggleDevRoadmapQuestions(this)">
        <h4>${node.title} ${completed ? '<span class="rm-done-check" aria-hidden="true"><i class="ico ico-check"></i></span>' : ''}</h4>
        <p>${node.desc}</p>
        <div class="rm-topics">${node.topics.map(t => `<span class="rm-topic">${t}</span>`).join('')}</div>
        <div class="rm-questions">
          <h5>Key Interview Questions</h5>
          ${node.questions.map((q, qi) => {
      const dqKey = qKey + '-' + qi;
      const qDone = !!qData[dqKey];
      return `<div class="rm-q-item">
              <div class="rm-q-check ${qDone ? 'done' : ''}" role="checkbox" aria-checked="${qDone ? 'true' : 'false'}" aria-label="Mark question solved" tabindex="0" onclick="event.stopPropagation(); toggleDevSubjectQuestion('${qKey}', '${dqKey}', this)"></div>${escapeHtml(q)}
            </div>`;
    }).join('')}
        </div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

function toggleDevRoadmapQuestions(el) {
  const qSection = el.querySelector('.rm-questions');
  if (qSection) qSection.classList.toggle('open');
}

function toggleDevSubjectNode(key, e) {
  if (e && e.stopPropagation) e.stopPropagation();
  else if (typeof event !== 'undefined' && event.stopPropagation) event.stopPropagation();
  devSubjectProgress[key] = !devSubjectProgress[key];
  saveDevSubjectProgress();
  renderDevRoadmap();
  renderDevPlannerTab();
}

function toggleDevSubjectQuestion(groupKey, qKey, el) {
  if (!devSubjectProgress[groupKey]) devSubjectProgress[groupKey] = {};
  devSubjectProgress[groupKey][qKey] = !devSubjectProgress[groupKey][qKey];
  el.classList.toggle('done');
  el.setAttribute('aria-checked', devSubjectProgress[groupKey][qKey] ? 'true' : 'false');
  saveDevSubjectProgress();
}

let currentCompanyGroup = 'All';
let currentCompany = null;
let companySearchTerm = '';

function renderCompaniesTab() {
  if (currentCompany) return;

  const groups = ['All', ...Object.keys(COMPANY_GROUPS)];
  document.getElementById('companyGroupTabs').innerHTML = groups.map(g =>
    `<button class="company-group-tab ${g === currentCompanyGroup ? 'active' : ''}" onclick="selectCompanyGroup('${g}')">${g}</button>`
  ).join('');

  let companies;
  if (currentCompanyGroup === 'All') {
    companies = Object.keys(COMPANY_PROBLEMS).sort();
  } else {
    companies = (COMPANY_GROUPS[currentCompanyGroup] || []).filter(c => COMPANY_PROBLEMS[c]);
  }

  const search = companySearchTerm.toLowerCase();
  const filtered = search ? companies.filter(c => c.toLowerCase().includes(search)) : companies;

  document.getElementById('companyCards').style.display = 'grid';
  document.getElementById('companyDetail').classList.remove('active');
  document.getElementById('companyCards').innerHTML = filtered.map(company => {
    const probs = COMPANY_PROBLEMS[company] || [];
    const eC = probs.filter(p => p.d === 'Easy').length;
    const mC = probs.filter(p => p.d === 'Medium').length;
    const hC = probs.filter(p => p.d === 'Hard').length;
    return `<div class="company-card" role="button" tabindex="0" onclick="openCompanyDetail('${escapeHtml(escJs(company))}')">
      <div class="cc-name">${escapeHtml(company)}</div>
      <div class="cc-count">${probs.length} problems</div>
      <div class="cc-diff">
        <span class="cc-d e">${eC}E</span>
        <span class="cc-d m">${mC}M</span>
        <span class="cc-d h">${hC}H</span>
      </div>
    </div>`;
  }).join('');
}

function selectCompanyGroup(group) {
  currentCompanyGroup = group;
  currentCompany = null;
  renderCompaniesTab();
}

document.getElementById('companySearchInput').addEventListener('input', function () {
  companySearchTerm = this.value;
  if (!currentCompany) renderCompaniesTab();
});

let companySolved = safeLoad('cv_company_solved', {});

function toggleCompanySolved(company, pTitle, el) {
  if (!companySolved[company]) companySolved[company] = {};

  if (companySolved[company][pTitle]) {
    delete companySolved[company][pTitle];
    el.closest('.cd-prob-row').classList.remove('solved');
  } else {
    companySolved[company][pTitle] = new Date().getTime();
    el.closest('.cd-prob-row').classList.add('solved');
  }
  el.setAttribute('aria-checked', companySolved[company][pTitle] ? 'true' : 'false');
  safeSave('cv_company_solved', companySolved);
  const inlineRow = el.closest('.co-index-row');
  if (inlineRow) {
    const probs = COMPANY_PROBLEMS[company] || [];
    const cnt = probs.filter(p => companySolved[company] && companySolved[company][p.t]).length;
    const statEl = inlineRow.querySelector('.cc-solved-stat');
    if (statEl) statEl.textContent = `${cnt}/${probs.length} solved`;
  }
}

function openCompanyDetail(company) {
  currentCompany = company;
  const probs = COMPANY_PROBLEMS[company] || [];
  const eC = probs.filter(p => p.d === 'Easy').length;
  const mC = probs.filter(p => p.d === 'Medium').length;
  const hC = probs.filter(p => p.d === 'Hard').length;

  document.getElementById('companyCards').style.display = 'none';
  document.getElementById('companyGroupTabs').style.display = 'none';
  document.querySelector('.company-search-row').style.display = 'none';
  const detail = document.getElementById('companyDetail');
  detail.classList.add('active');

  const comEscaped = escapeHtml(escJs(company));

  detail.innerHTML = `
    <div class="cd-header">
      <h3>${escapeHtml(company)}</h3>
      <button type="button" class="cd-back" onclick="closeCompanyDetail()"><i class="ico ico-arrow-left" aria-hidden="true"></i> Back</button>
    </div>
    <div class="cd-stats">
      <span class="cd-stat">${probs.length} Total</span>
      <span class="cd-stat eC">${eC} Easy</span>
      <span class="cd-stat mC">${mC} Medium</span>
      <span class="cd-stat hC">${hC} Hard</span>
    </div>
    <div class="cd-problems-list">
      ${probs.map((p, i) => {
        const isSolved = !!(companySolved[company] && companySolved[company][p.t]);
        const titleEscaped = escapeHtml(escJs(p.t));
        const safeTitle = escapeHtml(p.t);
        return `<div class="cd-prob-row ${isSolved ? 'solved' : ''}">
          <button type="button" class="check-btn" role="checkbox" aria-checked="${isSolved ? 'true' : 'false'}" aria-label="Mark ${safeTitle} solved" onclick="toggleCompanySolved('${comEscaped}', '${titleEscaped}', this)"></button>
          <span class="cd-prob-num">${i + 1}</span>
          <span class="diff-badge diff-${escapeHtml(p.d)}">${escapeHtml(p.d)}</span>
          <a href="${escapeHtml(p.l)}" target="_blank" rel="noopener noreferrer" class="cd-prob-link">${safeTitle}</a>
        </div>`;
      }).join('')}
    </div>`;
}

function closeCompanyDetail() {
  currentCompany = null;
  document.getElementById('companyGroupTabs').style.display = '';
  document.querySelector('.company-search-row').style.display = '';
  document.getElementById('companyDetail').classList.remove('active');
  renderCompaniesTab();
}


function syncThemeUI(isLight) {
  ['themeToggle', 'landingThemeToggle'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
  });
}

function toggleTheme() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  safeSave('cv_theme', isLight ? 'light' : 'dark');
  syncThemeUI(isLight);
}
(function initTheme() {
  const saved = safeGetItem('cv_theme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const useLight = saved ? saved === 'light' : prefersLight;
  if (useLight) document.body.classList.add('light');
  syncThemeUI(useLight);
})();

// ═══ INIT ═══
if (safeGetItem('has_entered_dashboard') === 'true') {
  document.documentElement.classList.add('entered');
  document.getElementById('landing-page').style.display = 'none';
  const dashboard = document.getElementById('app-dashboard');
  dashboard.style.display = 'block';
  dashboard.style.opacity = '1';
}

document.querySelectorAll('.js-problem-count').forEach(el => {
  el.textContent = PROBLEMS.length;
});
const _ptq = document.getElementById('plannerTotalQ');
if (_ptq) _ptq.max = PROBLEMS.length;

const grouped = groupProblems();
renderSidebar(grouped);
renderContent(grouped);
updateStats();
logStreak();
updateStreakBadge();


(function initLCDailyBar() {
  const dateEl = document.getElementById('lcDailyDate');
  if (dateEl) {
    const today = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    dateEl.textContent = today.toLocaleDateString('en-US', options);
  }
})();


let plannerData = safeLoad('cv_planner', {});
if (!Array.isArray(plannerData.focusTopics)) plannerData.focusTopics = [];
if (!plannerData.focusMode) plannerData.focusMode = 'strict';
if (!plannerData.difficultyMode) plannerData.difficultyMode = 'adaptive';
if (plannerData.targetCompany === undefined) plannerData.targetCompany = '';
if (plannerData.includeRevision === undefined) plannerData.includeRevision = true;
if (plannerData.includeCoreMix === undefined) plannerData.includeCoreMix = true;
if (!plannerData.lastReviewed || typeof plannerData.lastReviewed !== 'object') plannerData.lastReviewed = {};
if (!plannerData.reviewCounts || typeof plannerData.reviewCounts !== 'object') plannerData.reviewCounts = {};
if (!plannerData.coreDoneToday || typeof plannerData.coreDoneToday !== 'object') plannerData.coreDoneToday = {};
if (!plannerData.skippedToday || typeof plannerData.skippedToday !== 'object') plannerData.skippedToday = {};
if (!plannerData.revDoneToday || typeof plannerData.revDoneToday !== 'object') plannerData.revDoneToday = {};
function savePlanner() { safeSave('cv_planner', plannerData); }

let noteSpaceData = safeLoad('cv_notespace', {});
if (!Array.isArray(noteSpaceData.studyNotes)) noteSpaceData.studyNotes = [];
if (!Array.isArray(noteSpaceData.patternBookmarks)) noteSpaceData.patternBookmarks = [];
function saveNoteSpace() { safeSave('cv_notespace', noteSpaceData); }

// ═══ COMPANY-EXCLUSIVE PROBLEMS (not in main sheet) ═══
const _companyExclusiveProblems = (function () {
  if (typeof COMPANY_PROBLEMS === 'undefined') return [];
  const sheetNames = new Set();
  const sheetUrls = new Set();
  PROBLEMS.forEach(p => {
    sheetNames.add(p.name.toLowerCase().trim());
    if (p.lc) sheetUrls.add(p.lc.toLowerCase().replace(/\/$/, ''));
    if (p.gfg) sheetUrls.add(p.gfg.toLowerCase().replace(/\/$/, ''));
  });
  const uniq = new Map();
  Object.entries(COMPANY_PROBLEMS).forEach(([company, probs]) => {
    probs.forEach(p => {
      const url = p.l.toLowerCase().replace(/\/$/, '');
      const title = p.t.trim();
      if (sheetUrls.has(url) || sheetNames.has(title.toLowerCase())) return;
      if (!uniq.has(url)) {
        uniq.set(url, { id: 'co_' + url.replace(/[^a-z0-9]/g, '_').slice(-40), name: title, difficulty: p.d, lc: p.l, gfg: '', section: 'Company Exclusive', subsection: p.d, companies: [company], interviewFreq: 1, _isCompanyExclusive: true });
      } else {
        const ex = uniq.get(url);
        if (!ex.companies.includes(company)) { ex.companies.push(company); ex.interviewFreq++; }
      }
    });
  });
  return [...uniq.values()];
})();

const _interviewFreqMap = (function () {
  const freq = {};
  if (typeof COMPANY_PROBLEMS !== 'undefined') {
    for (const company in COMPANY_PROBLEMS) {
      const probs = COMPANY_PROBLEMS[company];
      probs.forEach(p => {
        const key = p.t.toLowerCase().trim();
        freq[key] = (freq[key] || 0) + 1;
      });
    }
  }
  return freq;
})();

const _problemCompaniesMap = (function () {
  const map = {};
  if (typeof COMPANY_PROBLEMS !== 'undefined') {
    for (const company in COMPANY_PROBLEMS) {
      COMPANY_PROBLEMS[company].forEach(p => {
        const key = p.t.toLowerCase().trim();
        if (!map[key]) map[key] = [];
        if (!map[key].includes(company)) map[key].push(company);
      });
    }
  }
  return map;
})();

function getInterviewFrequency(problemName) {
  return _interviewFreqMap[problemName.toLowerCase().trim()] || 0;
}

function getProblemCompanies(problem) {
  if (problem.companies) return problem.companies;
  return _problemCompaniesMap[problem.name.toLowerCase().trim()] || [];
}

function getCompanyMatchSet(target) {
  if (!target || typeof COMPANY_PROBLEMS === 'undefined') return null;
  const names = new Set();
  const urls = new Set();
  let companyList = [];
  if (target.startsWith('group:') && typeof COMPANY_GROUPS !== 'undefined') {
    const grp = target.slice(6);
    companyList = COMPANY_GROUPS[grp] || [];
  } else {
    companyList = [target];
  }
  companyList.forEach(c => {
    (COMPANY_PROBLEMS[c] || []).forEach(p => {
      names.add(p.t.toLowerCase().trim());
      if (p.l) urls.add(p.l.toLowerCase().replace(/\/$/, ''));
    });
  });
  return { names, urls, label: target.startsWith('group:') ? target.slice(6) : target };
}

function isProblemInCompanySet(problem, matchSet) {
  if (!matchSet) return false;
  if (matchSet.names.has(problem.name.toLowerCase().trim())) return true;
  if (problem.lc && matchSet.urls.has(problem.lc.toLowerCase().replace(/\/$/, ''))) return true;
  return false;
}

// ═══ USER PROFILE & ADAPTIVE DIFFICULTY ENGINE ═══
function getUserDifficultyProfile() {
  const counts = { Easy: { s: 0, t: 0 }, Medium: { s: 0, t: 0 }, Hard: { s: 0, t: 0 } };
  PROBLEMS.forEach(p => {
    const d = counts[p.difficulty] ? p.difficulty : 'Medium';
    counts[d].t++;
    if (solved[p.id]) counts[d].s++;
  });
  const totalSolved = counts.Easy.s + counts.Medium.s + counts.Hard.s;
  const ePct = counts.Easy.t ? counts.Easy.s / counts.Easy.t : 0;
  const mPct = counts.Medium.t ? counts.Medium.s / counts.Medium.t : 0;

  const mode = plannerData.difficultyMode || 'adaptive';
  let weights;
  if (mode === 'foundation') {
    weights = { Easy: 55, Medium: 35, Hard: 10 };
  } else if (mode === 'interview') {
    weights = { Easy: 15, Medium: 60, Hard: 25 };
  } else if (mode === 'stretch') {
    weights = { Easy: 5, Medium: 35, Hard: 60 };
  } else {
    // Adaptive: evolves with user's completion rate and sprint progress
    if (totalSolved < 25 || ePct < 0.25) {
      weights = { Easy: 50, Medium: 40, Hard: 10 };
    } else if (mPct < 0.45) {
      weights = { Easy: 18, Medium: 58, Hard: 24 };
    } else {
      weights = { Easy: 10, Medium: 45, Hard: 45 };
    }
  }
  return { counts, totalSolved, ePct, mPct, weights, mode };
}

function getRecentSubsectionCounts(daysBack = 2) {
  const cutoff = Date.now() - daysBack * 86400000;
  const recent = {};
  PROBLEMS.forEach(p => {
    const ts = solved[p.id];
    if (ts && typeof ts === 'number' && ts >= cutoff) {
      recent[p.subsection] = (recent[p.subsection] || 0) + 1;
    }
  });
  return recent;
}

function getConceptSignature(name) {
  const stop = new Set(['find', 'check', 'the', 'a', 'an', 'of', 'in', 'to', 'for', 'and', 'or', 'with', 'on', 'array', 'string', 'tree', 'linked', 'list', 'binary', 'maximum', 'minimum', 'count', 'number', 'given']);
  const words = name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w));
  return words.slice(0, 2).join('_') || name.toLowerCase().slice(0, 14);
}

function estimateProblemMinutes(problem, isRevision) {
  if (isRevision) return problem.difficulty === 'Hard' ? 22 : 15;
  if (problem.difficulty === 'Easy') return 20;
  if (problem.difficulty === 'Medium') return 30;
  return 45;
}

// ═══ SPACED REVISION ENGINE ═══
function getRevisionInfo(problem) {
  const pTags = tags[problem.id] || [];
  const solvedTs = typeof solved[problem.id] === 'number' ? solved[problem.id] : 0;
  const reviewedTs = Number((plannerData.lastReviewed || {})[problem.id]) || 0;
  const lastTouch = Math.max(solvedTs, reviewedTs);
  const daysAgo = lastTouch ? Math.max(0, (Date.now() - lastTouch) / 86400000) : 0;
  const revCount = (plannerData.reviewCounts || {})[problem.id] || 0;

  let baseInterval = 14;
  if (pTags.includes('revisit')) baseInterval = revCount === 0 ? 1 : 3;
  else if (pTags.includes('tricky')) baseInterval = 3;
  else if (pTags.includes('important') || pTags.includes('key')) baseInterval = 5;
  else if (problem.difficulty === 'Hard') baseInterval = 8;
  else if (problem.difficulty === 'Medium') baseInterval = 12;

  const mult = [1, 2.2, 4.5, 8][Math.min(revCount, 3)];
  const intervalDays = Math.round(baseInterval * mult);
  const isDue = !!solvedTs && daysAgo >= intervalDays;
  const daysUntilDue = solvedTs ? Math.max(0, Math.ceil(intervalDays - daysAgo)) : 0;

  return { pTags, daysAgo, revCount, intervalDays, isDue, daysUntilDue, lastTouch };
}

function getDueRevisionQueue(applyFilters = true) {
  const focused = plannerData.focusTopics || [];
  const focusStrict = focused.length > 0 && plannerData.focusMode !== 'boost';
  const companySet = getCompanyMatchSet(plannerData.targetCompany);
  const items = [];

  PROBLEMS.forEach(p => {
    if (!solved[p.id]) return;
    const info = getRevisionInfo(p);
    if (!info.isDue) return;
    if (applyFilters && focusStrict && !focused.includes(p.section)) return;

    let score = 40;
    const overdueRatio = info.intervalDays > 0 ? info.daysAgo / info.intervalDays : 1;
    score += Math.min(80, Math.round(overdueRatio * 35));
    if (info.pTags.includes('revisit')) score += 120;
    if (info.pTags.includes('tricky')) score += 95;
    if (info.pTags.includes('important')) score += 75;
    if (info.pTags.includes('key')) score += 65;
    if (focused.includes(p.section)) score += 160;
    const inCompany = isProblemInCompanySet(p, companySet);
    if (inCompany) score += 140;
    const freq = getInterviewFrequency(p.name);
    score += Math.min(60, freq * 2);

    const tagText = info.pTags.length ? info.pTags.join(', ') : 'retention';
    const reason = `${tagText} · ${Math.max(1, Math.floor(info.daysAgo))}d ago`;

    items.push({
      ...p,
      _isRevision: true,
      _role: 'REVISION',
      _reason: reason,
      _estMin: estimateProblemMinutes(p, true),
      _revInfo: info,
      interviewFreq: freq,
      _matchesCompany: inCompany,
      priorityScore: score
    });
  });

  // Fallback if strict focus topic has 0 due revision items, pull any tagged due revision
  if (applyFilters && items.length === 0 && focusStrict) {
    return getDueRevisionQueue(false);
  }

  return items.sort((a, b) => b.priorityScore - a.priorityScore);
}

function markRevisionReviewed(id) {
  const today = getToday();
  if (!plannerData.lastReviewed) plannerData.lastReviewed = {};
  if (!plannerData.reviewCounts) plannerData.reviewCounts = {};
  if (!plannerData.revDoneToday) plannerData.revDoneToday = {};
  if (!plannerData.revDoneToday[today]) plannerData.revDoneToday[today] = {};
  plannerData.lastReviewed[id] = Date.now();
  plannerData.reviewCounts[id] = (plannerData.reviewCounts[id] || 0) + 1;
  plannerData.revDoneToday[today][String(id)] = true;
  savePlanner();
  if (document.getElementById('tab-planner')?.classList.contains('active')) renderPlannerTab();
  if (document.getElementById('tab-notespace')?.classList.contains('active')) renderNoteSpaceTab();
}

// ═══ PRIORITY SCORING (Filter-aware, Adaptive, Frequency & Tag Aware) ═══
function calculatePriority(problem, ctx) {
  const profile = ctx?.profile || getUserDifficultyProfile();
  const recentSubs = ctx?.recentSubs || {};
  const companySet = ctx?.companySet || null;
  const focused = plannerData.focusTopics || [];
  const pTags = tags[problem.id] || [];

  let score = 0;

  // 1. Focus Topic relevance
  if (focused.length > 0 && focused.includes(problem.section)) {
    score += 320;
  }

  // 2. Target Company match
  if (companySet && isProblemInCompanySet(problem, companySet)) {
    score += 280;
  }

  // 3. User-marked tags on unsolved items (high intent!)
  if (pTags.includes('revisit')) score += 160;
  if (pTags.includes('important')) score += 140;
  if (pTags.includes('key')) score += 120;
  if (pTags.includes('tricky')) score += 110;

  // 4. Adaptive difficulty alignment
  const diffWeight = profile.weights[problem.difficulty] || 30;
  score += diffWeight * 2;

  // 5. Interview frequency (capped so it doesn't drown out user's selected filters!)
  const freq = getInterviewFrequency(problem.name);
  score += Math.min(120, freq * 3);

  // 6. Recently-solved subsection cooldown penalty (unless user focused a single section)
  if (focused.length !== 1 && recentSubs[problem.subsection]) {
    score -= Math.min(110, recentSubs[problem.subsection] * 45);
  }

  // 7. Curriculum progression
  if (ctx?.sections) {
    const secIdx = ctx.sections.indexOf(problem.section);
    if (secIdx >= 0) {
      const ratio = Math.min(1, getDaysSinceStart() / (plannerData.days || 60));
      score += ratio < 0.4 ? Math.max(0, ctx.sections.length - secIdx) * 2 : secIdx;
    }
  }

  if (problem.lc) score += 4;
  return Math.round(score);
}

function getPrioritizedQueue() {
  const focused = plannerData.focusTopics || [];
  const focusStrict = focused.length > 0 && plannerData.focusMode !== 'boost';
  const companySet = getCompanyMatchSet(plannerData.targetCompany);
  const profile = getUserDifficultyProfile();
  const recentSubs = getRecentSubsectionCounts(2);
  const sections = Object.keys(groupProblems());
  const ctx = { profile, recentSubs, companySet, sections };

  let unsolvedSheet = PROBLEMS.filter(p => !solved[p.id]);
  if (focusStrict) {
    const topicFiltered = unsolvedSheet.filter(p => focused.includes(p.section));
    if (topicFiltered.length > 0) {
      unsolvedSheet = topicFiltered;
    }
  }

  let sheetItems = unsolvedSheet.map(p => {
    const freq = getInterviewFrequency(p.name);
    const inCo = isProblemInCompanySet(p, companySet);
    return {
      ...p,
      interviewFreq: freq,
      _matchesCompany: inCo,
      _estMin: estimateProblemMinutes(p, false),
      priorityScore: calculatePriority(p, ctx)
    };
  });

  // Include company-exclusive problems only when no strict DSA-topic filter excludes them, or when targetCompany matches
  let coItems = [];
  if (!focusStrict || companySet) {
    coItems = _companyExclusiveProblems.filter(p => {
      if (solved[p.id]) return false;
      if (companySet && !isProblemInCompanySet(p, companySet)) return false;
      return !focusStrict;
    }).map(p => {
      const inCo = isProblemInCompanySet(p, companySet);
      let score = Math.min(120, p.interviewFreq * 4) + (profile.weights[p.difficulty] || 30) * 2;
      if (inCo) score += 280;
      return { ...p, _matchesCompany: inCo, _estMin: estimateProblemMinutes(p, false), priorityScore: Math.round(score) };
    });
  }

  let combined = [...sheetItems, ...coItems];

  // If a target company is chosen and has matching unsolved items, ensure matches surface at top
  if (companySet) {
    const matching = combined.filter(p => p._matchesCompany);
    if (matching.length > 0) {
      const others = combined.filter(p => !p._matchesCompany);
      return [
        ...matching.sort((a, b) => b.priorityScore - a.priorityScore),
        ...others.sort((a, b) => b.priorityScore - a.priorityScore)
      ];
    }
  }

  return combined.sort((a, b) => b.priorityScore - a.priorityScore);
}

// ═══ CURATED DAILY STUDY PLAN GENERATOR ═══
function getPlannerFilterSignature() {
  return JSON.stringify({
    q: plannerData.qPerDay || 4,
    ft: [...(plannerData.focusTopics || [])].sort(),
    fm: plannerData.focusMode || 'strict',
    dm: plannerData.difficultyMode || 'adaptive',
    tc: plannerData.targetCompany || '',
    ir: plannerData.includeRevision !== false,
    sk: (plannerData.skippedToday || {})[getToday()] || []
  });
}

function generateTodaysPlan() {
  const qPerDay = plannerData.qPerDay || 4;
  const today = getToday();
  const filterSig = getPlannerFilterSignature();
  const skipped = new Set((plannerData.skippedToday || {})[today] || []);
  const revDoneMap = (plannerData.revDoneToday || {})[today] || {};
  const profile = getUserDifficultyProfile();
  const companySet = getCompanyMatchSet(plannerData.targetCompany);
  const focused = plannerData.focusTopics || [];

  const queue = getPrioritizedQueue().filter(p => !skipped.has(String(p.id)));
  const dueRevisions = plannerData.includeRevision !== false
    ? getDueRevisionQueue(true).filter(p => !skipped.has(String(p.id)))
    : [];

  let dsaTasks = [];

  // Reuse today's cached slate if filters haven't changed so checked items stay visible as Done
  if (plannerData.dailyPlan && plannerData.dailyPlan.date === today && plannerData.dailyPlan.sig === filterSig) {
    const byIdAll = new Map();
    PROBLEMS.forEach(p => byIdAll.set(String(p.id), p));
    _companyExclusiveProblems.forEach(p => byIdAll.set(String(p.id), p));

    dsaTasks = (plannerData.dailyPlan.items || []).map(entry => {
      const base = byIdAll.get(String(entry.id));
      if (!base) return null;
      const isRev = entry.role === 'REVISION';
      return {
        ...base,
        interviewFreq: getInterviewFrequency(base.name),
        _isRevision: isRev,
        _revDoneToday: !!revDoneMap[String(base.id)],
        _role: entry.role,
        _reason: entry.reason,
        _estMin: entry.estMin
      };
    }).filter(Boolean);
  }

  if (dsaTasks.length === 0) {
    const picked = [];
    const usedIds = new Set();
    const usedSubsections = new Set();
    const usedConcepts = new Set();

    function addPick(item, role, reason) {
      if (!item || usedIds.has(String(item.id))) return false;
      usedIds.add(String(item.id));
      usedSubsections.add(item.subsection);
      usedConcepts.add(getConceptSignature(item.name));
      picked.push({
        ...item,
        _isRevision: role === 'REVISION',
        _revDoneToday: role === 'REVISION' && !!revDoneMap[String(item.id)],
        _role: role,
        _reason: reason || item._reason || '',
        _estMin: item._estMin || estimateProblemMinutes(item, role === 'REVISION')
      });
      return true;
    }

    function pickCandidate(pool, allowSameSub = false) {
      for (const item of pool) {
        if (usedIds.has(String(item.id))) continue;
        if (!allowSameSub && usedSubsections.has(item.subsection)) continue;
        if (!allowSameSub && usedConcepts.has(getConceptSignature(item.name))) continue;
        return item;
      }
      if (!allowSameSub) return pickCandidate(pool, true);
      return null;
    }

    // Slot A: Spaced Revision (up to ~25-30% of daily DSA count, max 2)
    if (dueRevisions.length > 0 && qPerDay >= 2) {
      const revSlots = qPerDay >= 5 ? 2 : 1;
      for (let r = 0; r < revSlots; r++) {
        const rev = pickCandidate(dueRevisions, true);
        if (rev) addPick(rev, 'REVISION', rev._reason);
      }
    }

    // Slot B: Focus / Core Pattern (matches focus topics or adaptive level)
    if (picked.length < qPerDay) {
      const focusPool = focused.length > 0
        ? queue.filter(p => focused.includes(p.section))
        : queue;
      const c = pickCandidate(focusPool.length ? focusPool : queue, false);
      if (c) {
        const label = focused.length > 0 ? 'FOCUS' : 'PATTERN';
        const why = focused.length > 0 ? `Focus topic · ${c.subsection}` : `Next pattern · ${c.subsection}`;
        addPick(c, label, why);
      }
    }

    // Slot C: High-Yield Company Problem
    if (picked.length < qPerDay) {
      const coPool = companySet
        ? queue.filter(p => p._matchesCompany)
        : [...queue].sort((a, b) => (b.interviewFreq || 0) - (a.interviewFreq || 0) || b.priorityScore - a.priorityScore);
      const c = pickCandidate(coPool.length ? coPool : queue, false);
      if (c) {
        const coName = companySet ? companySet.label : (c.interviewFreq > 0 ? `${c.interviewFreq} companies` : c.subsection);
        addPick(c, 'COMPANY', companySet ? `Asked at ${coName}` : `High frequency (${coName})`);
      }
    }

    // Slot D: Stretch / Level-Up Problem
    if (picked.length < qPerDay) {
      const targetStretchDiff = (profile.mPct < 0.3 && profile.totalSolved < 35) ? 'Medium' : 'Hard';
      const stretchPool = queue.filter(p => p.difficulty === targetStretchDiff);
      const c = pickCandidate(stretchPool.length ? stretchPool : queue, false);
      if (c) addPick(c, 'STRETCH', `Level-up (${c.difficulty}) · ${c.subsection}`);
    }

    // Fill remaining slots maximizing subsection diversity
    while (picked.length < qPerDay) {
      const c = pickCandidate(queue, false);
      if (!c) break;
      const why = c._matchesCompany && companySet
        ? `${companySet.label} · ${c.subsection}`
        : (c.interviewFreq > 0 ? `${c.interviewFreq} companies · ${c.subsection}` : c.subsection);
      addPick(c, focused.includes(c.section) ? 'FOCUS' : 'PRACTICE', why);
    }

    dsaTasks = picked;
    plannerData.dailyPlan = {
      date: today,
      sig: filterSig,
      items: picked.map(p => ({ id: p.id, role: p._role, reason: p._reason, estMin: p._estMin }))
    };
    savePlanner();
  }

  // Build Daily Core / SQL / LLD / NoteSpace tasks if enabled
  const studyTasks = [];
  if (plannerData.includeCoreMix !== false && typeof SUBJECTS !== 'undefined') {
    const daySeed = Math.floor(Date.now() / 86400000);
    // Rotate through DBMS(SQL), OOPs(LLD/SOLID), OS, CN, System Design
    const preferredOrder = ['dbms', 'oops', 'os', 'sd', 'cn'];
    const subjId = preferredOrder[daySeed % preferredOrder.length];
    const subj = SUBJECTS.find(s => s.id === subjId) || SUBJECTS[0];
    if (subj) {
      let nodeIdx = subj.nodes.findIndex((_, idx) => !subjectProgress[subj.id + '-' + idx]);
      if (nodeIdx < 0) nodeIdx = daySeed % subj.nodes.length;
      const node = subj.nodes[nodeIdx];
      const taskKey = `core-${subj.id}-${nodeIdx}`;
      const isDone = !!((plannerData.coreDoneToday || {})[today] || {})[taskKey];
      studyTasks.push({
        key: taskKey,
        role: subj.id === 'dbms' ? 'SQL / DBMS' : (subj.id === 'oops' ? 'LLD / OOP' : subj.icon),
        title: `${subj.name}: ${node.title}`,
        subtitle: node.desc,
        estMin: 20,
        done: isDone,
        action: `switchToSubject('${subj.id}')`
      });
    }

    const noteCount = Object.keys(notes).length + (noteSpaceData.studyNotes?.length || 0);
    const revCount = Object.keys(tags).length;
    if (noteCount > 0 || revCount > 0) {
      const nKey = 'notes-review-today';
      const isDone = !!((plannerData.coreDoneToday || {})[today] || {})[nKey];
      studyTasks.push({
        key: nKey,
        role: 'NOTES',
        title: `Review NoteSpace & Bookmarked Patterns`,
        subtitle: `${noteCount} saved notes · ${revCount} tagged problems`,
        estMin: 10,
        done: isDone,
        action: `switchToNoteSpace()`
      });
    }
  }

  const dsaMin = dsaTasks.reduce((s, p) => s + (p._estMin || 25), 0);
  const coreMin = studyTasks.reduce((s, t) => s + t.estMin, 0);

  return {
    dsaTasks,
    studyTasks,
    totalEstMin: dsaMin + coreMin,
    budgetMin: Math.round((plannerData.hoursPerDay || 2) * 60),
    dueRevisionTotal: dueRevisions.length
  };
}

function skipPlannerProblemToday(id) {
  const today = getToday();
  if (!plannerData.skippedToday) plannerData.skippedToday = {};
  if (!plannerData.skippedToday[today]) plannerData.skippedToday[today] = [];
  const sid = String(id);
  if (!plannerData.skippedToday[today].includes(sid)) {
    plannerData.skippedToday[today].push(sid);
  }
  savePlanner();
  renderTodaysPlan(true);
}

function toggleCoreTaskToday(taskKey) {
  const today = getToday();
  if (!plannerData.coreDoneToday) plannerData.coreDoneToday = {};
  if (!plannerData.coreDoneToday[today]) plannerData.coreDoneToday[today] = {};
  plannerData.coreDoneToday[today][taskKey] = !plannerData.coreDoneToday[today][taskKey];
  savePlanner();
  renderTodaysPlan(true);
}

function switchToSubject(sid) {
  currentSubject = sid;
  document.querySelector('[data-tab="subjects"]')?.click();
}

function switchToNoteSpace(view = 'revision') {
  if (view) currentNSView = view;
  document.querySelector('[data-tab="notespace"]')?.click();
}

function getPriorityLabel(score) {
  if (score >= 300) return { text: 'HIGH FIT', cls: 'critical' };
  if (score >= 160) return { text: 'PRIORITY', cls: 'high' };
  return { text: 'QUEUED', cls: 'normal' };
}

function getPhaseLabel() {
  const daysSinceStart = getDaysSinceStart();
  const totalDays = plannerData.days || 60;
  const ratio = Math.min(1, daysSinceStart / totalDays);
  if (ratio < 0.35) return { name: 'Foundation', cls: 'phase-core', desc: 'Core patterns & fundamentals' };
  if (ratio < 0.70) return { name: 'Interview Prep', cls: 'phase-prep', desc: 'High-yield & company prep' };
  return { name: 'Placement Ready', cls: 'phase-final', desc: 'Timed drills & stretch sets' };
}

// ═══ PLANNER GOAL & OPTIONS ═══
function savePlannerGoal() {
  const totalQ = Math.max(1, Math.min(PROBLEMS.length || 690, parseInt(document.getElementById('plannerTotalQ').value) || 150));
  const days = Math.max(1, Math.min(365, parseInt(document.getElementById('plannerDays').value) || 60));
  const hours = Math.max(0.5, Math.min(12, parseFloat(document.getElementById('plannerHours').value) || 2));

  plannerData.totalQ = totalQ;
  plannerData.days = days;
  plannerData.hoursPerDay = hours;
  if (!plannerData.startDate) plannerData.startDate = getToday();
  plannerData.qPerDay = Math.max(1, Math.ceil(totalQ / days));
  plannerData.minPerQ = Math.round((hours * 60) / plannerData.qPerDay);
  plannerData.difficultyMode = document.getElementById('plannerDiffMode')?.value || 'adaptive';
  plannerData.targetCompany = document.getElementById('plannerCompanySelect')?.value || '';
  plannerData.focusMode = document.getElementById('plannerFocusMode')?.value || 'strict';
  plannerData.includeRevision = document.getElementById('plannerIncludeRevision')?.checked !== false;
  plannerData.includeCoreMix = document.getElementById('plannerIncludeCoreMix')?.checked !== false;
  plannerData.setupCollapsed = true;

  const selected = [...document.querySelectorAll('.stc-chip.active')].map(c => c.dataset.section);
  plannerData.focusTopics = selected;
  delete plannerData.dailyPlan;

  document.getElementById('plannerTotalQ').value = totalQ;
  document.getElementById('plannerDays').value = days;
  document.getElementById('plannerHours').value = hours;

  savePlanner();
  renderPlannerTab();
}

function updatePlannerOption(key, val) {
  plannerData[key] = val;
  savePlanner();
  if (key === 'targetCompany') {
    const pSel = document.getElementById('plannerCompanySelect');
    if (pSel && pSel.value !== (val || '')) pSel.value = val || '';
    const mSel = document.getElementById('profileCompanySelect');
    if (mSel && mSel.value !== (val || '')) mSel.value = val || '';
  }
  if (plannerData.totalQ && plannerData.days) {
    renderPlannerFilterBar(true);
    renderTodaysPlan(true);
    renderPriorityQueue(true);
    renderRevisionMini(true);
  }
}

function togglePlannerSetup() {
  plannerData.setupCollapsed = !plannerData.setupCollapsed;
  savePlanner();
  renderPlannerTab();
}

function clearPlannerTopics() {
  plannerData.focusTopics = [];
  savePlanner();
  renderPlannerTab();
}

function rebalancePlannerSchedule() {
  if (!plannerData.totalQ || !plannerData.days) return;
  const totalSolved = Object.keys(solved).length;
  const remaining = Math.max(1, plannerData.totalQ - totalSolved);
  const daysLeft = Math.max(1, plannerData.days - getDaysSinceStart());
  plannerData.qPerDay = Math.max(1, Math.ceil(remaining / daysLeft));
  plannerData.minPerQ = Math.round(((plannerData.hoursPerDay || 2) * 60) / plannerData.qPerDay);
  plannerData.skippedToday = {};
  savePlanner();
  renderPlannerTab();
}

function extendPlannerDeadline(extraDays = 7) {
  if (!plannerData.days) return;
  plannerData.days = Math.min(365, plannerData.days + extraDays);
  const totalSolved = Object.keys(solved).length;
  const remaining = Math.max(1, (plannerData.totalQ || 150) - totalSolved);
  const daysLeft = Math.max(1, plannerData.days - getDaysSinceStart());
  plannerData.qPerDay = Math.max(1, Math.ceil(remaining / daysLeft));
  plannerData.minPerQ = Math.round(((plannerData.hoursPerDay || 2) * 60) / plannerData.qPerDay);
  const daysInput = document.getElementById('plannerDays');
  if (daysInput) daysInput.value = plannerData.days;
  savePlanner();
  renderPlannerTab();
}

function resetPlannerGoal() {
  safeRemoveItem('cv_planner');
  plannerData = {
    focusTopics: [], focusMode: 'strict', difficultyMode: 'adaptive',
    targetCompany: '', includeRevision: true, includeCoreMix: true,
    lastReviewed: {}, reviewCounts: {}, coreDoneToday: {}, skippedToday: {},
    setupCollapsed: false
  };
  document.getElementById('plannerTotalQ').value = 150;
  document.getElementById('plannerDays').value = 60;
  document.getElementById('plannerHours').value = 2;
  renderPlannerTab();
}

function getDaysSinceStart() {
  if (!plannerData.startDate) return 0;
  const start = new Date(plannerData.startDate);
  const now = new Date(getToday());
  return Math.max(0, Math.floor((now - start) / 86400000));
}

// ═══ RENDER PLANNER TAB ═══
function populatePlannerCompanySelect() {
  const sel = document.getElementById('plannerCompanySelect');
  if (!sel || sel.dataset.populated) return;
  let html = '<option value="">All Companies (General High-Yield)</option>';
  if (typeof COMPANY_GROUPS !== 'undefined') {
    html += '<optgroup label="Company Tiers">';
    Object.keys(COMPANY_GROUPS).forEach(g => {
      html += `<option value="group:${escapeHtml(g)}">${escapeHtml(g)}</option>`;
    });
    html += '</optgroup>';
  }
  if (typeof COMPANY_PROBLEMS !== 'undefined') {
    html += '<optgroup label="Specific Companies">';
    Object.keys(COMPANY_PROBLEMS).sort().forEach(c => {
      html += `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${COMPANY_PROBLEMS[c].length})</option>`;
    });
    html += '</optgroup>';
  }
  sel.innerHTML = html;
  sel.dataset.populated = '1';
}

function renderPlannerTab() {
  populatePlannerCompanySelect();

  if (plannerData.totalQ && !document.getElementById('plannerTotalQ')._userEdited) {
    document.getElementById('plannerTotalQ').value = plannerData.totalQ;
    document.getElementById('plannerDays').value = plannerData.days;
    document.getElementById('plannerHours').value = plannerData.hoursPerDay;
  }
  if (document.getElementById('plannerDiffMode')) document.getElementById('plannerDiffMode').value = plannerData.difficultyMode || 'adaptive';
  if (document.getElementById('plannerCompanySelect')) document.getElementById('plannerCompanySelect').value = plannerData.targetCompany || '';
  if (document.getElementById('plannerFocusMode')) document.getElementById('plannerFocusMode').value = plannerData.focusMode || 'strict';
  if (document.getElementById('plannerIncludeRevision')) document.getElementById('plannerIncludeRevision').checked = plannerData.includeRevision !== false;
  if (document.getElementById('plannerIncludeCoreMix')) document.getElementById('plannerIncludeCoreMix').checked = plannerData.includeCoreMix !== false;

  renderSprintTopicChips();

  const hasGoal = !!(plannerData.totalQ && plannerData.days);
  const setupEl = document.getElementById('plannerGoalSetup');
  const toggleBtn = document.getElementById('plannerToggleSetupBtn');
  const rebalanceBtn = document.getElementById('plannerRebalanceBtn');
  const wsEl = document.getElementById('plannerWorkspace');
  const topPhaseEl = document.getElementById('plannerTopPhase');
  const sublineEl = document.getElementById('plannerSubline');

  if (hasGoal) {
    if (setupEl) setupEl.style.display = plannerData.setupCollapsed ? 'none' : 'block';
    if (toggleBtn) {
      toggleBtn.style.display = 'inline-flex';
      toggleBtn.textContent = plannerData.setupCollapsed ? 'Configure Plan' : 'Hide Setup';
    }
    if (rebalanceBtn) rebalanceBtn.style.display = 'inline-flex';
    if (wsEl) wsEl.style.display = 'grid';

    const phase = getPhaseLabel();
    const dayNum = Math.min(plannerData.days, getDaysSinceStart() + 1);
    const deadline = new Date(plannerData.startDate || getToday());
    deadline.setDate(deadline.getDate() + plannerData.days);
    const deadlineStr = deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    if (topPhaseEl) {
      topPhaseEl.style.display = 'inline-flex';
      topPhaseEl.textContent = `${phase.name} · Day ${dayNum}/${plannerData.days}`;
      topPhaseEl.className = 'planner-phase-pill ' + phase.cls;
    }
    if (sublineEl) {
      sublineEl.textContent = `${plannerData.totalQ} questions target · ${plannerData.qPerDay}/day · ${plannerData.hoursPerDay}h daily budget · Target ${deadlineStr}`;
    }
  } else {
    if (setupEl) setupEl.style.display = 'block';
    if (toggleBtn) toggleBtn.style.display = 'none';
    if (rebalanceBtn) rebalanceBtn.style.display = 'none';
    if (wsEl) wsEl.style.display = 'none';
    if (topPhaseEl) topPhaseEl.style.display = 'none';
    if (sublineEl) sublineEl.textContent = 'Set your sprint target, daily hours, and focus topics to generate a personalized study plan';
  }

  renderPlannerSummary(hasGoal);
  renderPlannerFilterBar(hasGoal);
  renderCarryoverBanner(hasGoal);
  renderWeekView(hasGoal);
  renderTodaysPlan(hasGoal);
  renderPlannerProgress(hasGoal);
  renderPriorityQueue(hasGoal);
  renderRevisionMini(hasGoal);
}

function renderSprintTopicChips() {
  const el = document.getElementById('sprintTopicChips');
  if (!el) return;
  const sections = [...new Set(PROBLEMS.map(p => p.section))].sort();
  const focused = plannerData.focusTopics || [];
  el.innerHTML = sections.map(s => {
    const active = focused.includes(s) ? ' active' : '';
    const safe = s.replace(/'/g, "\\'");
    return `<button type="button" class="stc-chip${active}" data-section="${escapeHtml(s)}" onclick="toggleSprintTopic(this,'${safe}')">${escapeHtml(s)}</button>`;
  }).join('');
}

function toggleSprintTopic(el, section) {
  el.classList.toggle('active');
  const selected = [...document.querySelectorAll('.stc-chip.active')].map(c => c.dataset.section);
  plannerData.focusTopics = selected;
  delete plannerData.dailyPlan;
  savePlanner();
  if (plannerData.totalQ && plannerData.days) {
    renderPlannerFilterBar(true);
    renderTodaysPlan(true);
    renderPriorityQueue(true);
    renderRevisionMini(true);
  }
}

function addInlinePlannerTopic(topic) {
  if (!topic) return;
  if (!plannerData.focusTopics) plannerData.focusTopics = [];
  if (!plannerData.focusTopics.includes(topic)) {
    plannerData.focusTopics.push(topic);
  }
  delete plannerData.dailyPlan;
  savePlanner();
  renderPlannerTab();
}

function renderPlannerFilterBar(hasGoal) {
  const el = document.getElementById('plannerFilterBar');
  if (!el) return;
  if (!hasGoal) { el.style.display = 'none'; return; }
  el.style.display = 'flex';

  const sections = [...new Set(PROBLEMS.map(p => p.section))].sort();
  const focused = plannerData.focusTopics || [];
  const available = sections.filter(s => !focused.includes(s));

  const topicTags = focused.map(t =>
    `<span class="pfb-tag">${escapeHtml(t)} <button type="button" onclick="removePlannerTopicFilter('${t.replace(/'/g, "\\'")}')">×</button></span>`
  ).join('');

  const coOptions = ['<option value="">All Companies</option>'];
  if (typeof COMPANY_GROUPS !== 'undefined') {
    Object.keys(COMPANY_GROUPS).forEach(g => {
      const val = 'group:' + g;
      coOptions.push(`<option value="${escapeHtml(val)}" ${plannerData.targetCompany === val ? 'selected' : ''}>${escapeHtml(g)}</option>`);
    });
  }
  if (typeof COMPANY_PROBLEMS !== 'undefined') {
    Object.keys(COMPANY_PROBLEMS).sort().forEach(c => {
      coOptions.push(`<option value="${escapeHtml(c)}" ${plannerData.targetCompany === c ? 'selected' : ''}>${escapeHtml(c)}</option>`);
    });
  }

  el.innerHTML = `
    <div class="pfb-topics-row">
      ${topicTags}
      <select class="pfb-select" onchange="addInlinePlannerTopic(this.value); this.value='';" aria-label="Filter by topic">
        <option value="">${focused.length ? '+ Add topic' : 'Topic: All (15)'}</option>
        ${available.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
      </select>
      ${focused.length ? `<button type="button" class="pfb-clear-btn" onclick="clearPlannerTopics()">Clear</button>` : ''}
    </div>
    <div class="pfb-controls-row">
      <select class="pfb-select" onchange="updatePlannerOption('difficultyMode', this.value)" aria-label="Difficulty mode">
        <option value="adaptive" ${(plannerData.difficultyMode || 'adaptive') === 'adaptive' ? 'selected' : ''}>Diff: Adaptive</option>
        <option value="foundation" ${plannerData.difficultyMode === 'foundation' ? 'selected' : ''}>Diff: Foundation</option>
        <option value="interview" ${plannerData.difficultyMode === 'interview' ? 'selected' : ''}>Diff: Interview</option>
        <option value="stretch" ${plannerData.difficultyMode === 'stretch' ? 'selected' : ''}>Diff: Stretch</option>
      </select>
      <select class="pfb-select pfb-co-select" onchange="updatePlannerOption('targetCompany', this.value)" aria-label="Target company">
        ${coOptions.join('')}
      </select>
      <button type="button" class="pfb-toggle ${plannerData.includeRevision !== false ? 'on' : ''}" onclick="updatePlannerOption('includeRevision', ${plannerData.includeRevision === false})">
        Revision ${plannerData.includeRevision !== false ? 'On' : 'Off'}
      </button>
      <button type="button" class="pfb-toggle ${plannerData.includeCoreMix !== false ? 'on' : ''}" onclick="updatePlannerOption('includeCoreMix', ${plannerData.includeCoreMix === false})">
        Core &amp; Notes ${plannerData.includeCoreMix !== false ? 'On' : 'Off'}
      </button>
    </div>
  `;
}

function removePlannerTopicFilter(topic) {
  plannerData.focusTopics = (plannerData.focusTopics || []).filter(t => t !== topic);
  delete plannerData.dailyPlan;
  savePlanner();
  renderPlannerTab();
}

function renderCarryoverBanner(hasGoal) {
  const el = document.getElementById('sprintCarryover');
  const headerRebalanceBtn = document.getElementById('plannerRebalanceBtn');
  if (!el || !hasGoal) {
    if (el) el.style.display = 'none';
    return;
  }

  const daysSinceStart = getDaysSinceStart();
  const totalSolved = Object.keys(solved).length;
  const expected = Math.min(plannerData.totalQ, daysSinceStart * (plannerData.qPerDay || 3));
  const behind = Math.max(0, expected - totalSolved);

  if (daysSinceStart < 1 || behind === 0) {
    el.style.display = 'none';
    if (headerRebalanceBtn) headerRebalanceBtn.style.display = '';
    return;
  }

  if (headerRebalanceBtn) headerRebalanceBtn.style.display = 'none';
  el.style.display = 'flex';
  el.innerHTML = `
    <div class="carryover-left">
      <span class="carryover-label">Behind target by ${behind} question${behind > 1 ? 's' : ''}</span>
      <span class="carryover-note">Rebalance remaining problems across your remaining days or extend the deadline.</span>
    </div>
    <div class="carryover-actions">
      <button type="button" class="pln-btn pln-btn-secondary" onclick="rebalancePlannerSchedule()">Rebalance Pace</button>
      <button type="button" class="pln-btn pln-btn-ghost" onclick="extendPlannerDeadline(7)">+7 Days</button>
    </div>
  `;
}

function renderWeekView(hasGoal) {
  const weekEl = document.getElementById('plannerWeek');
  const gridEl = document.getElementById('weekGrid');
  const phaseEl = document.getElementById('pwPhase');
  if (!weekEl || !gridEl) return;

  if (!hasGoal) { weekEl.style.display = 'none'; return; }
  weekEl.style.display = 'block';

  const phase = getPhaseLabel();
  if (phaseEl) {
    phaseEl.textContent = phase.name;
    phaseEl.className = 'pw-phase phase-badge ' + phase.cls;
  }

  const qPerDay = plannerData.qPerDay || 5;
  const today = getToday();
  const todayDate = new Date(today);
  const dayOfWeek = todayDate.getDay();
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() - ((dayOfWeek === 0 ? 7 : dayOfWeek) - 1) + i);
    days.push(d.toISOString().split('T')[0]);
  }
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  gridEl.innerHTML = days.map((dateStr, i) => {
    const isToday = dateStr === today;
    const isPast = dateStr < today;
    const solvedOnDay = Object.values(solved).filter(ts => {
      if (!ts || typeof ts !== 'number') return false;
      return new Date(ts).toISOString().split('T')[0] === dateStr;
    }).length;
    const done = Math.min(solvedOnDay, qPerDay);
    const pct = qPerDay > 0 ? Math.round((done / qPerDay) * 100) : 0;
    const cls = isToday ? 'wday today' : (isPast ? (done >= qPerDay ? 'wday done' : 'wday missed') : 'wday future');
    return `<div class="${cls}">
      <div class="wday-top">
        <span class="wday-name">${dayNames[i]}</span>
        <span class="wday-count">${done}/${qPerDay}</span>
      </div>
      <div class="wday-bar"><div class="wday-fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join('');
}

function renderPlannerSummary(hasGoal) {
  const summary = document.getElementById('pgsSummary');
  if (!summary) return;
  if (!hasGoal) { summary.classList.remove('active'); return; }

  const qPerDay = plannerData.qPerDay;
  const minPerQ = plannerData.minPerQ;
  const totalDays = plannerData.days;
  const deadline = new Date(plannerData.startDate || getToday());
  deadline.setDate(deadline.getDate() + totalDays);
  const deadlineStr = deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  summary.innerHTML = `
    <div class="pgs-stat"><span class="pgs-stat-num">${qPerDay}/day</span><span class="pgs-stat-label">Pace</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">~${minPerQ}m</span><span class="pgs-stat-label">Per Problem</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">${deadlineStr}</span><span class="pgs-stat-label">Target Date</span></div>
  `;
  summary.classList.add('active');
}

function formatDuration(mins) {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function renderTodaysPlan(hasGoal) {
  const container = document.getElementById('plannerToday');
  if (!container) return;
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const plan = generateTodaysPlan();
  const solvedToday = getTodaySolvedCount();
  const qPerDay = plannerData.qPerDay;

  const subEl = document.getElementById('ptSub');
  if (subEl) {
    const profile = getUserDifficultyProfile();
    subEl.textContent = `${profile.counts.Easy.s}E / ${profile.counts.Medium.s}M / ${profile.counts.Hard.s}H solved overall · ${plan.dueRevisionTotal} due for revision`;
  }

  const metaEl = document.getElementById('ptMeta');
  if (metaEl) {
    metaEl.innerHTML = `
      <span class="pt-meta-chip">${solvedToday} / ${qPerDay} DSA done</span>
      <span class="pt-meta-chip">${formatDuration(plan.totalEstMin)} / ${formatDuration(plan.budgetMin)} budget</span>
    `;
  }

  const timeBarEl = document.getElementById('ptTimeBar');
  if (timeBarEl) {
    const pct = plan.budgetMin > 0 ? Math.min(100, Math.round((plan.totalEstMin / plan.budgetMin) * 100)) : 0;
    timeBarEl.innerHTML = `<div class="pt-time-track"><div class="pt-time-fill" style="width:${pct}%"></div></div>`;
  }

  const listEl = document.getElementById('ptList');
  if (plan.dsaTasks.length === 0 && plan.studyTasks.length === 0) {
    listEl.innerHTML = `<div class="pt-empty">All matching questions are solved. Clear topic filters or adjust your sprint target.</div>`;
    return;
  }

  const roleLabels = {
    FOCUS: 'Focus',
    PATTERN: 'Pattern',
    COMPANY: 'Company',
    STRETCH: 'Stretch',
    REVISION: 'Revision',
    PRACTICE: 'Practice'
  };

  const dsaHtml = plan.dsaTasks.map((p, i) => {
    const isSolved = !!solved[p.id];
    const isRev = !!p._isRevision;
    const isRevDone = isRev && !!p._revDoneToday;
    const isCoExcl = !!p._isCompanyExclusive;
    const roleCls = p._role.toLowerCase().replace(/[^a-z]/g, '');
    const roleLabel = roleLabels[p._role] || p._role;

    let links = '';
    if (p.lc) links += `<a href="${escapeHtml(p.lc)}" target="_blank" rel="noopener noreferrer" class="pt-ext-link" onclick="event.stopPropagation()">LC</a>`;
    if (p.gfg) links += `<a href="${escapeHtml(p.gfg)}" target="_blank" rel="noopener noreferrer" class="pt-ext-link" onclick="event.stopPropagation()">GFG</a>`;

    const clickAction = isCoExcl ? `window.open('${escapeHtml(escJs(p.lc))}','_blank','noopener,noreferrer')` : `openModal(${p.id})`;
    const solveAction = isRev
      ? `event.stopPropagation(); markRevisionReviewed(${p.id})`
      : (isCoExcl ? `event.stopPropagation(); toggleSolved('${escapeHtml(escJs(p.id))}', this)` : `event.stopPropagation(); toggleSolved(${p.id}, this)`);

    const checkControl = isRev
      ? `<button type="button" class="pt-rev-btn${isRevDone ? ' reviewed' : ''}" onclick="${solveAction}">${isRevDone ? 'Reviewed' : 'Mark Reviewed'}</button>`
      : `<button type="button" class="check-btn" role="checkbox" aria-checked="${isSolved ? 'true' : 'false'}" aria-label="Mark ${escapeHtml(p.name)} solved" onclick="${solveAction}" title="Mark solved"></button>`;

    const safeIdArg = isCoExcl ? `'${escapeHtml(escJs(p.id))}'` : p.id;
    const metaParts = [escapeHtml(p.section)];
    if (p.subsection && p.subsection !== p.section) metaParts.push(escapeHtml(p.subsection));
    if (p.interviewFreq > 0) metaParts.push(`${p.interviewFreq} co.`);
    if (isRev && p._reason) metaParts.push(escapeHtml(p._reason));

    return `<div class="pt-item ${(isSolved && !isRev) || isRevDone ? 'done' : ''}${isCoExcl ? ' co-exclusive' : ''}" role="button" tabindex="0" onclick="${clickAction}">
      ${isRev ? `<div class="pt-index">${i + 1}</div>` : `${checkControl}`}
      <div class="pt-main-info">
        <div class="pt-title-row">
          <span class="pt-name">${escapeHtml(p.name)}</span>
        </div>
        <div class="pt-reason-row">
          <span class="pt-role-dot role-${roleCls}">${roleLabel}</span>
          <span class="pt-sep">·</span>
          <span>${metaParts.join(' · ')}</span>
        </div>
      </div>
      <div class="pt-right-meta">
        <span class="pt-diff diff-txt-${p.difficulty}">${p.difficulty}</span>
        <span class="pt-time-est">${p._estMin}m</span>
        ${links}
        ${isRev ? checkControl : ''}
        <button type="button" class="pt-swap-btn" title="Swap for another problem" onclick="event.stopPropagation(); skipPlannerProblemToday(${safeIdArg})">Swap</button>
      </div>
    </div>`;
  }).join('');

  const coreHtml = plan.studyTasks.length ? `
    <div class="pt-core-divider">Core Subjects &amp; Review</div>
    ${plan.studyTasks.map(t => `
      <div class="pt-item pt-core-item ${t.done ? 'done' : ''}" role="button" tabindex="0" onclick="${escapeHtml(t.action)}">
        <button type="button" class="check-btn" role="checkbox" aria-checked="${t.done ? 'true' : 'false'}" aria-label="Mark ${escapeHtml(t.title)} complete" onclick="event.stopPropagation(); toggleCoreTaskToday('${escapeHtml(escJs(t.key))}')"></button>
        <div class="pt-main-info">
          <div class="pt-title-row">
            <span class="pt-name">${escapeHtml(t.title)}</span>
          </div>
          <div class="pt-reason-row">
            <span class="pt-role-dot role-core">${escapeHtml(t.role)}</span>
            <span class="pt-sep">·</span>
            <span>${escapeHtml(t.subtitle)}</span>
          </div>
        </div>
        <div class="pt-right-meta">
          <span class="pt-time-est">${t.estMin}m</span>
        </div>
      </div>
    `).join('')}
  ` : '';

  listEl.innerHTML = dsaHtml + coreHtml;
}

function renderPlannerProgress(hasGoal) {
  const container = document.getElementById('plannerProgress');
  if (!container) return;
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const daysSinceStart = getDaysSinceStart();
  const totalSolved = Object.keys(solved).length;
  const expected = Math.min(plannerData.totalQ, daysSinceStart * plannerData.qPerDay);
  const diff = totalSolved - expected;
  const daysLeft = Math.max(0, plannerData.days - daysSinceStart);
  const remainingQ = Math.max(0, plannerData.totalQ - totalSolved);
  const newQPerDay = daysLeft > 0 ? Math.ceil(remainingQ / daysLeft) : remainingQ;

  const pct = plannerData.totalQ > 0 ? Math.min(100, Math.round(totalSolved / plannerData.totalQ * 100)) : 0;
  const expectedPct = plannerData.totalQ > 0 ? Math.min(100, Math.round(expected / plannerData.totalQ * 100)) : 0;

  const pctEl = document.getElementById('ppPctBadge');
  if (pctEl) {
    pctEl.textContent = pct + '%';
    pctEl.classList.toggle('is-complete', pct >= 100);
  }
  const solvedLbl = document.getElementById('ppBarSolvedLabel');
  if (solvedLbl) solvedLbl.textContent = `${totalSolved} solved`;
  document.getElementById('ppBarTotal').textContent = `${plannerData.totalQ} target`;

  const ppFill = document.getElementById('ppBarFill');
  if (ppFill) {
    ppFill.style.width = pct + '%';
    ppFill.classList.toggle('is-complete', pct >= 100);
  }
  const expEl = document.getElementById('ppBarExpected');
  expEl.style.left = expectedPct + '%';
  expEl.classList.toggle('at-start', expectedPct <= 8);
  expEl.classList.toggle('at-end', expectedPct >= 92);

  const statsEl = document.getElementById('ppStats');
  const diffClass = diff >= 0 ? (diff > 0 ? 'ahead' : 'on-track') : 'behind';
  const diffText = diff >= 0 ? `+${diff}` : `${diff}`;
  statsEl.innerHTML = `
    <div class="pp-stat-card"><span class="pp-stat-num">${expected}</span><span class="pp-stat-label">Expected</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num ${diffClass}">${diffText}</span><span class="pp-stat-label">Pace Delta</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num">${daysLeft}</span><span class="pp-stat-label">Days Left</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num">${newQPerDay}/d</span><span class="pp-stat-label">Needed Rate</span></div>
  `;

  const paceEl = document.getElementById('ppPace');
  let paceCls, paceText, paceDetail;
  if (diff > 5) {
    paceCls = 'ahead'; paceText = 'Ahead'; paceDetail = `${diff} questions ahead of pace.`;
  } else if (diff >= 0) {
    paceCls = 'on-track'; paceText = 'On Track'; paceDetail = `${newQPerDay} problems/day keeps you on target.`;
  } else if (diff > -10) {
    paceCls = 'behind'; paceText = 'Behind'; paceDetail = `Aim for ${newQPerDay}/day or click Rebalance.`;
  } else {
    paceCls = 'critical'; paceText = 'Needs Shift'; paceDetail = `Target ${newQPerDay}/day or extend deadline.`;
  }
  paceEl.innerHTML = `<span class="pace-label ${paceCls}">${paceText}</span><span class="pace-detail">${paceDetail}</span>`;
}

function renderPriorityQueue(hasGoal) {
  const container = document.getElementById('plannerQueue');
  if (!container) return;
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const searchVal = (document.getElementById('pqSearchInput')?.value || '').trim().toLowerCase();
  let queue = getPrioritizedQueue();
  if (searchVal) {
    queue = queue.filter(p => p.name.toLowerCase().includes(searchVal) || p.section.toLowerCase().includes(searchVal) || p.subsection.toLowerCase().includes(searchVal));
  }

  const descEl = document.getElementById('pqDesc');
  if (descEl) {
    descEl.textContent = `${queue.length} matching problems ordered by filters, adaptive level, and company frequency`;
  }

  const listEl = document.getElementById('pqList');
  if (queue.length === 0) {
    listEl.innerHTML = `<div class="pt-empty">No upcoming problems match the current search/filter.</div>`;
    return;
  }

  const preview = queue.slice(0, 30);
  listEl.innerHTML = preview.map((p, i) => {
    const freqLabel = p.interviewFreq > 0 ? `${p.interviewFreq} co.` : '';
    const isCoExcl = p._isCompanyExclusive;
    const clickAction = isCoExcl ? `window.open('${escapeHtml(escJs(p.lc))}','_blank','noopener,noreferrer')` : `openModal(${p.id})`;
    return `<div class="pq-item${isCoExcl ? ' co-exclusive' : ''}" role="button" tabindex="0" onclick="${clickAction}">
      <span class="pq-rank">${i + 1}</span>
      <span class="pq-name">${escapeHtml(p.name)}</span>
      <span class="pq-section">${escapeHtml(p.section)}</span>
      <span class="pt-diff diff-txt-${p.difficulty}">${p.difficulty}</span>
      ${freqLabel ? `<span class="pq-score">${freqLabel}</span>` : ''}
      <span class="pq-time">${p._estMin || 25}m</span>
    </div>`;
  }).join('');
}

function renderRevisionMini(hasGoal) {
  const el = document.getElementById('plannerRevisionMini');
  if (!el) return;
  if (!hasGoal) { el.style.display = 'none'; return; }
  el.style.display = 'block';

  const due = getDueRevisionQueue(false);
  const tagCounts = { revisit: 0, tricky: 0, key: 0, important: 0 };
  Object.values(tags).forEach(arr => (arr || []).forEach(t => { if (tagCounts[t] !== undefined) tagCounts[t]++; }));

  el.innerHTML = `
    <div class="prm-head">
      <h3>Spaced Revision</h3>
      <button type="button" class="pln-link-btn" onclick="switchToNoteSpace('revision')">NoteSpace <i class="ico ico-arrow-right" aria-hidden="true"></i></button>
    </div>
    <div class="prm-due">${due.length} problem${due.length === 1 ? '' : 's'} due today</div>
    <div class="prm-tags-grid">
      <button type="button" class="prm-tag-box" onclick="switchToNoteSpace('revision')"><span>${tagCounts.revisit}</span><span class="prm-tag-lbl">Revisit</span></button>
      <button type="button" class="prm-tag-box" onclick="switchToNoteSpace('revision')"><span>${tagCounts.tricky}</span><span class="prm-tag-lbl">Tricky</span></button>
      <button type="button" class="prm-tag-box" onclick="switchToNoteSpace('revision')"><span>${tagCounts.key}</span><span class="prm-tag-lbl">Key</span></button>
      <button type="button" class="prm-tag-box" onclick="switchToNoteSpace('revision')"><span>${tagCounts.important}</span><span class="prm-tag-lbl">Important</span></button>
    </div>
  `;
}

// ═══════════════════════════════════════════════
// NOTESPACE & REVISION LISTS
// ═══════════════════════════════════════════════
let currentNSView = 'revision';
let currentNSRevFilter = 'all';
let currentNSStudyCat = 'All';
let editingStudyNoteId = null;
let recallFilterMode = 'all';
let recallIndex = 0;
let recallRevealed = false;

const STUDY_NOTE_TEMPLATES = {
  dsa: {
    label: 'DSA Pattern',
    category: 'DSA Pattern',
    content: `## Intuition\n- Core idea and why brute force fails\n\n## Key Invariant\n- State maintained at each step\n\n## Edge Cases\n- Empty input, single element, duplicates, negative values\n\n\`\`\`cpp\n// Skeleton code\n\`\`\``
  },
  sql: {
    label: 'SQL / DBMS',
    category: 'SQL / DBMS',
    content: `## Query Pattern\n\`\`\`sql\nSELECT col, ROW_NUMBER() OVER (PARTITION BY grp ORDER BY val DESC) AS rn\nFROM table_name;\n\`\`\`\n\n## Pitfalls\n- WHERE runs before GROUP BY; HAVING runs after\n- Handle NULL comparisons with IS NULL`
  },
  lld: {
    label: 'LLD / OOPs',
    category: 'LLD / OOPs',
    content: `## Core Entities & Interfaces\n- Entity 1: responsibilities\n- Entity 2: relationships\n\n## Design Patterns & Trade-offs\n- Strategy / Observer / Factory usage\n- Concurrency & extensibility considerations`
  },
  mistake: {
    label: 'Mistake Log',
    category: 'Company Prep',
    content: `## What I Missed\n- Wrong assumption or missed constraint\n\n## Root Cause\n- Why the bug/TLE happened\n\n## Rule for Next Time\n- Concrete checklist step before coding`
  }
};

function renderMarkdownLite(md) {
  if (!md) return '';
  const blocks = md.split(/```([\s\S]*?)```/g);
  let html = '';
  for (let i = 0; i < blocks.length; i++) {
    if (i % 2 === 1) {
      const lines = blocks[i].split('\n');
      const codeBody = (lines.length > 1 && /^[a-z0-9+-]+$/i.test(lines[0].trim()))
        ? lines.slice(1).join('\n')
        : blocks[i];
      html += `<pre>${escapeHtml(codeBody.trim())}</pre>`;
      continue;
    }
    const rawLines = blocks[i].split('\n');
    let inList = false;
    rawLines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) {
        if (inList) { html += '</ul>'; inList = false; }
        return;
      }
      const inlineFmt = s => escapeHtml(s)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

      if (/^#{1,3}\s+/.test(trimmed)) {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<h5>${inlineFmt(trimmed.replace(/^#{1,3}\s+/, ''))}</h5>`;
      } else if (/^[-*]\s+/.test(trimmed)) {
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${inlineFmt(trimmed.replace(/^[-*]\s+/, ''))}</li>`;
      } else {
        if (inList) { html += '</ul>'; inList = false; }
        html += `<p>${inlineFmt(trimmed)}</p>`;
      }
    });
    if (inList) html += '</ul>';
  }
  return html;
}

function setNoteSpaceView(view, btn) {
  currentNSView = view;
  recallRevealed = false;
  document.querySelectorAll('.ns-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else document.querySelector(`.ns-tab[data-nsview="${view}"]`)?.classList.add('active');
  renderNoteSpaceTab();
}

function setNSRevFilter(filter) {
  currentNSRevFilter = filter;
  renderNoteSpaceTab();
}

function setNSStudyCat(cat) {
  currentNSStudyCat = cat;
  renderNoteSpaceTab();
}

function renderNoteSpaceSummary() {
  const el = document.getElementById('nsSummaryStrip');
  if (!el) return;
  const dueCount = getDueRevisionQueue(false).length;
  const bookmarkedCount = Object.keys(tags).length;
  const studyCount = (noteSpaceData.studyNotes || []).length;
  const probNotesCount = Object.keys(notes).length;
  const patCount = (noteSpaceData.patternBookmarks || []).length;

  el.innerHTML = `
    <div class="ns-sum-card" role="button" tabindex="0" onclick="currentNSRevFilter='due'; setNoteSpaceView('revision')">
      <span class="ns-sum-val">${dueCount}</span>
      <span class="ns-sum-lbl">Due Now</span>
    </div>
    <div class="ns-sum-card" role="button" tabindex="0" onclick="currentNSRevFilter='all'; setNoteSpaceView('revision')">
      <span class="ns-sum-val">${bookmarkedCount}</span>
      <span class="ns-sum-lbl">Tagged Problems</span>
    </div>
    <div class="ns-sum-card" role="button" tabindex="0" onclick="setNoteSpaceView('studynotes')">
      <span class="ns-sum-val">${studyCount}</span>
      <span class="ns-sum-lbl">Study Notebooks</span>
    </div>
    <div class="ns-sum-card" role="button" tabindex="0" onclick="setNoteSpaceView('problemnotes')">
      <span class="ns-sum-val">${probNotesCount}</span>
      <span class="ns-sum-lbl">Problem Notes</span>
    </div>
    <div class="ns-sum-card" role="button" tabindex="0" onclick="setNoteSpaceView('patterns')">
      <span class="ns-sum-val">${patCount}</span>
      <span class="ns-sum-lbl">Saved Patterns</span>
    </div>
  `;
}

function renderQuickBookmarkBar() {
  const qa = document.getElementById('nsQuickAdd');
  if (!qa) return;
  if (currentNSView !== 'revision') { qa.style.display = 'none'; return; }
  qa.style.display = 'block';
  qa.innerHTML = `
    <div class="ns-qa-row">
      <input type="text" class="ns-qa-input" id="nsQuickFindInput" aria-label="Quick-bookmark any problem" placeholder="Quick-bookmark any problem from the ${PROBLEMS.length} sheet (type name or topic)..." oninput="renderQuickBookmarkResults(this.value)">
    </div>
    <div class="ns-qa-results" id="nsQuickFindResults"></div>
  `;
}

function renderQuickBookmarkResults(query) {
  const resEl = document.getElementById('nsQuickFindResults');
  if (!resEl) return;
  const q = (query || '').trim().toLowerCase();
  if (q.length < 2) { resEl.innerHTML = ''; return; }
  const matches = PROBLEMS.filter(p => p.name.toLowerCase().includes(q) || p.section.toLowerCase().includes(q)).slice(0, 6);
  if (!matches.length) {
    resEl.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:4px 0;">No matching problem found.</div>';
    return;
  }
  resEl.innerHTML = matches.map(p => {
    const pTags = tags[p.id] || [];
    const btns = TAG_TYPES.map(t => {
      const isAct = pTags.includes(t.key);
      return `<button type="button" class="tag-btn${isAct ? ' active' : ''}" data-tag="${t.key}" data-tooltip="${t.title}" title="${t.title}" aria-label="Mark as ${t.title}" aria-pressed="${isAct ? 'true' : 'false'}" onclick="toggleTag(${p.id},'${t.key}',this); renderQuickBookmarkResults(document.getElementById('nsQuickFindInput').value); renderNoteSpaceSummary();">${t.label}</button>`;
    }).join('');
    return `<div class="ns-qa-item">
      <span><strong>${escapeHtml(p.name)}</strong> <span style="color:var(--muted)">(${escapeHtml(p.section)} · ${p.difficulty})</span></span>
      <span style="display:flex;gap:5px;align-items:center">${btns}</span>
    </div>`;
  }).join('');
}

function getRecallDeck() {
  let list = PROBLEMS.filter(p => {
    const pTags = tags[p.id] || [];
    const revInfo = getRevisionInfo(p);
    if (recallFilterMode === 'due') return revInfo.isDue;
    return pTags.length > 0 || revInfo.isDue || (notes[p.id] || '').trim().length > 0;
  });
  list.sort((a, b) => {
    const ra = getRevisionInfo(a), rb = getRevisionInfo(b);
    if (ra.isDue !== rb.isDue) return ra.isDue ? -1 : 1;
    return (tags[b.id]?.length || 0) - (tags[a.id]?.length || 0);
  });
  return list;
}

function setRecallFilterMode(mode) {
  recallFilterMode = mode;
  recallIndex = 0;
  recallRevealed = false;
  renderNoteSpaceTab();
}

function toggleRecallReveal() {
  recallRevealed = !recallRevealed;
  renderNoteSpaceTab();
}

function stepRecallCard(delta) {
  const deck = getRecallDeck();
  if (!deck.length) return;
  recallIndex = (recallIndex + delta + deck.length) % deck.length;
  recallRevealed = false;
  renderNoteSpaceTab();
}

function rateRecallNeedPractice(id) {
  if (!tags[id]) tags[id] = [];
  if (!tags[id].includes('revisit')) tags[id].push('revisit');
  safeSave('cv_tags', tags);
  if (!plannerData.reviewCounts) plannerData.reviewCounts = {};
  if (!plannerData.lastReviewed) plannerData.lastReviewed = {};
  plannerData.reviewCounts[id] = 0;
  plannerData.lastReviewed[id] = Date.now();
  delete plannerData.dailyPlan;
  savePlanner();
  stepRecallCard(1);
}

function rateRecallGotIt(id) {
  markRevisionReviewed(id);
  stepRecallCard(1);
}

function renderNoteSpaceTab() {
  document.querySelectorAll('.ns-tab').forEach(b => b.classList.toggle('active', b.dataset.nsview === currentNSView));
  renderNoteSpaceSummary();
  renderQuickBookmarkBar();

  const subEl = document.getElementById('nsSubfilters');
  const bodyEl = document.getElementById('nsBody');
  const search = (document.getElementById('nsSearchInput')?.value || '').trim().toLowerCase();
  if (!subEl || !bodyEl) return;

  if (currentNSView === 'revision') {
    const filters = [
      { id: 'all', label: 'All Bookmarked' },
      { id: 'due', label: 'Due for Review' },
      { id: 'revisit', label: 'Revisit' },
      { id: 'tricky', label: 'Tricky' },
      { id: 'key', label: 'Key Concept' },
      { id: 'important', label: 'Important' }
    ];
    subEl.innerHTML = filters.map(f =>
      `<button type="button" class="ns-sub-btn${currentNSRevFilter === f.id ? ' active' : ''}" onclick="setNSRevFilter('${f.id}')">${f.label}</button>`
    ).join('');

    let list = PROBLEMS.filter(p => {
      const pTags = tags[p.id] || [];
      const revInfo = getRevisionInfo(p);
      if (currentNSRevFilter === 'due') return revInfo.isDue;
      if (currentNSRevFilter === 'all') return pTags.length > 0 || revInfo.isDue;
      return pTags.includes(currentNSRevFilter);
    });

    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.section.toLowerCase().includes(search) || (notes[p.id] || '').toLowerCase().includes(search));
    }

    list.sort((a, b) => {
      const ra = getRevisionInfo(a), rb = getRevisionInfo(b);
      if (ra.isDue !== rb.isDue) return ra.isDue ? -1 : 1;
      return (tags[b.id]?.length || 0) - (tags[a.id]?.length || 0);
    });

    if (list.length === 0) {
      bodyEl.innerHTML = `<div class="ns-empty">No problems in this revision filter yet. Use the quick-bookmark bar above or tag problems in DSA Tracker (R, T, K, I).</div>`;
      return;
    }

    bodyEl.innerHTML = `<div class="ns-rev-list">${list.map(p => {
      const pTags = tags[p.id] || [];
      const revInfo = getRevisionInfo(p);
      const isSolved = !!solved[p.id];
      const noteText = notes[p.id] || '';
      const statusBadge = !isSolved
        ? '<span class="ns-status pending">Unsolved</span>'
        : (revInfo.isDue
          ? `<span class="ns-status due">Due (${Math.max(1, Math.floor(revInfo.daysAgo))}d ago)</span>`
          : `<span class="ns-status ok">Next in ${revInfo.daysUntilDue}d</span>`);

      const tagBtns = TAG_TYPES.map(t => {
        const isAct = pTags.includes(t.key);
        return `<button type="button" class="tag-btn${isAct ? ' active' : ''}" data-tag="${t.key}" data-tooltip="${t.title}" title="${t.title}" aria-label="Mark as ${t.title}" aria-pressed="${isAct ? 'true' : 'false'}" onclick="toggleTag(${p.id},'${t.key}',this); renderNoteSpaceTab();">${t.label}</button>`;
      }).join('');

      return `<div class="ns-rev-card">
        <div class="ns-rev-top">
          <div class="ns-rev-title-wrap">
            <span class="diff-badge diff-${escapeHtml(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
            <button type="button" class="ns-prob-title" onclick="openModal(${p.id})">${escapeHtml(p.name)}</button>
            <span class="ns-prob-sec">${escapeHtml(p.section)} / ${escapeHtml(p.subsection)}</span>
          </div>
          <div class="ns-rev-actions">
            ${statusBadge}
            ${tagBtns}
            ${isSolved ? `<button type="button" class="pln-btn pln-btn-secondary" onclick="markRevisionReviewed(${p.id})">Mark Reviewed</button>` : ''}
          </div>
        </div>
        <div class="ns-inline-note">
          <textarea class="note-area" aria-label="Revision note for ${escapeHtml(p.name)}" placeholder="Add revision takeaway, invariant, or edge case..." oninput="saveNote(${p.id}, this.value)">${escapeHtml(noteText)}</textarea>
        </div>
      </div>`;
    }).join('')}</div>`;
  } else if (currentNSView === 'recall') {
    subEl.innerHTML = `
      <button type="button" class="ns-sub-btn${recallFilterMode === 'all' ? ' active' : ''}" onclick="setRecallFilterMode('all')">All Bookmarked &amp; Noted</button>
      <button type="button" class="ns-sub-btn${recallFilterMode === 'due' ? ' active' : ''}" onclick="setRecallFilterMode('due')">Due for Review Only</button>
    `;
    const deck = getRecallDeck();
    if (!deck.length) {
      bodyEl.innerHTML = `<div class="ns-empty">No cards in this Recall deck yet. Bookmark problems (R, T, K, I) or add notes to practice active recall here.</div>`;
      return;
    }
    if (recallIndex >= deck.length) recallIndex = 0;
    const p = deck[recallIndex];
    const pTags = tags[p.id] || [];
    const revInfo = getRevisionInfo(p);
    const savedNote = notes[p.id] || '';

    bodyEl.innerHTML = `
      <div class="ns-recall-wrap">
        <div class="ns-recall-top">
          <span class="ns-count-hint">Card ${recallIndex + 1} of ${deck.length}</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="pln-btn pln-btn-secondary" onclick="stepRecallCard(-1)">Prev</button>
            <button type="button" class="pln-btn pln-btn-secondary" onclick="stepRecallCard(1)">Next</button>
          </div>
        </div>
        <div class="ns-recall-card">
          <div class="ns-recall-badges">
            <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
            <span class="ns-cat-badge">${escapeHtml(p.section)}</span>
            <span class="ns-prob-sec">${escapeHtml(p.subsection)}</span>
            ${pTags.map(t => `<span class="ns-cx-pill">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="ns-recall-title">${escapeHtml(p.name)}</div>
          <p class="ns-recall-prompt">Recall the optimal algorithm, key invariant, edge cases, and complexity before revealing.</p>
          <button type="button" class="pln-btn pln-btn-primary" onclick="toggleRecallReveal()">
            ${recallRevealed ? 'Hide Answer & Notes' : 'Reveal Notes & Approach'}
          </button>
          ${recallRevealed ? `
            <div class="ns-recall-reveal">
              <div>
                <div class="ns-recall-section-lbl">Your Revision Note</div>
                <textarea class="note-area" aria-label="Revision note for ${escapeHtml(p.name)}" placeholder="Write key points you forgot..." oninput="saveNote(${p.id}, this.value)">${escapeHtml(savedNote)}</textarea>
              </div>
              ${p.code ? `
                <div>
                  <div class="ns-recall-section-lbl">Reference Solution</div>
                  <pre class="ns-pat-code" style="max-height:260px;">${escapeHtml(p.code)}</pre>
                </div>
              ` : ''}
            </div>
          ` : ''}
          <div class="ns-recall-actions">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${p.lc ? `<a href="${escapeHtml(p.lc)}" target="_blank" rel="noopener noreferrer" class="link-btn link-lc">LeetCode</a>` : ''}
              ${p.gfg ? `<a href="${escapeHtml(p.gfg)}" target="_blank" rel="noopener noreferrer" class="link-btn link-gfg">GFG</a>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="pln-btn pln-btn-secondary" onclick="rateRecallNeedPractice(${p.id})">Still Tricky (1d)</button>
              <button type="button" class="pln-btn pln-btn-primary" onclick="rateRecallGotIt(${p.id})">Got It (Next: ${Math.max(3, revInfo.intervalDays)}d)</button>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (currentNSView === 'studynotes') {
    const cats = ['All', 'DSA Pattern', 'SQL / DBMS', 'LLD / OOPs', 'OS / CN', 'System Design', 'Company Prep'];
    subEl.innerHTML = cats.map(c =>
      `<button type="button" class="ns-sub-btn${currentNSStudyCat === c ? ' active' : ''}" onclick="setNSStudyCat('${c}')">${c}</button>`
    ).join('');

    let sNotes = [...noteSpaceData.studyNotes];
    if (currentNSStudyCat !== 'All') sNotes = sNotes.filter(n => n.category === currentNSStudyCat);
    if (search) sNotes = sNotes.filter(n => n.title.toLowerCase().includes(search) || n.content.toLowerCase().includes(search) || (n.linkedProblem || '').toLowerCase().includes(search));
    sNotes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));

    if (sNotes.length === 0) {
      bodyEl.innerHTML = `<div class="ns-empty">No study notes yet. Click "+ New Study Note" to create Markdown notes with templates, complexity tags, and code snippets.</div>`;
      return;
    }

    bodyEl.innerHTML = `<div class="ns-notes-grid">${sNotes.map(n => `
      <div class="ns-note-card${n.pinned ? ' pinned' : ''}">
        <div class="ns-note-head">
          <span class="ns-cat-badge">${escapeHtml(n.category)}</span>
          <div class="ns-note-btns">
            <button type="button" onclick="copyStudyNote('${escapeHtml(escJs(n.id))}', this)">Copy</button>
            <button type="button" onclick="togglePinStudyNote('${escapeHtml(escJs(n.id))}')">${n.pinned ? 'Unpin' : 'Pin'}</button>
            <button type="button" onclick="editStudyNote('${escapeHtml(escJs(n.id))}')">Edit</button>
            <button type="button" onclick="deleteStudyNote('${escapeHtml(escJs(n.id))}')">Delete</button>
          </div>
        </div>
        <h4>${escapeHtml(n.title)}</h4>
        ${(n.timeComplexity || n.spaceComplexity || n.linkedProblem) ? `
          <div class="ns-cx-row">
            ${n.timeComplexity ? `<span class="ns-cx-pill">Time: ${escapeHtml(n.timeComplexity)}</span>` : ''}
            ${n.spaceComplexity ? `<span class="ns-cx-pill">Space: ${escapeHtml(n.spaceComplexity)}</span>` : ''}
            ${n.linkedProblem ? `<span class="ns-cx-pill">${escapeHtml(n.linkedProblem)}</span>` : ''}
          </div>
        ` : ''}
        <div class="ns-md-body">${renderMarkdownLite(n.content)}</div>
        <div class="ns-note-meta">Updated ${new Date(n.updatedAt).toLocaleDateString()}</div>
      </div>
    `).join('')}</div>`;
  } else if (currentNSView === 'problemnotes') {
    subEl.innerHTML = `<span class="ns-count-hint">${Object.keys(notes).length} problems have saved notes</span>`;
    let list = PROBLEMS.filter(p => (notes[p.id] || '').trim().length > 0);
    if (search) {
      list = list.filter(p => p.name.toLowerCase().includes(search) || p.section.toLowerCase().includes(search) || notes[p.id].toLowerCase().includes(search));
    }
    if (list.length === 0) {
      bodyEl.innerHTML = `<div class="ns-empty">No problem notes match your search. Add notes on any problem in the DSA Tracker or Revision Lists.</div>`;
      return;
    }
    bodyEl.innerHTML = `<div class="ns-rev-list">${list.map(p => `
      <div class="ns-rev-card">
        <div class="ns-rev-top">
          <div class="ns-rev-title-wrap">
            <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
            <button type="button" class="ns-prob-title" onclick="openModal(${p.id})">${escapeHtml(p.name)}</button>
            <span class="ns-prob-sec">${escapeHtml(p.section)}</span>
          </div>
          <div class="ns-rev-actions">
            ${p.lc ? `<a href="${escapeHtml(p.lc)}" target="_blank" rel="noopener noreferrer" class="link-btn link-lc" title="LeetCode" aria-label="Open on LeetCode"><i class="ico ico-leetcode" aria-hidden="true"></i></a>` : ''}
            <button type="button" class="pln-btn pln-btn-ghost" onclick="saveNote(${p.id}, ''); renderNoteSpaceTab();">Clear Note</button>
          </div>
        </div>
        <div class="ns-inline-note">
          <textarea class="note-area" aria-label="Notes for ${escapeHtml(p.name)}" oninput="saveNote(${p.id}, this.value)">${escapeHtml(notes[p.id])}</textarea>
        </div>
      </div>
    `).join('')}</div>`;
  } else if (currentNSView === 'patterns') {
    subEl.innerHTML = `<span class="ns-count-hint">${noteSpaceData.patternBookmarks.length} patterns bookmarked for pre-interview review</span>`;
    const allPatterns = [];
    Object.entries(PATTERNS).forEach(([topic, pats]) => {
      pats.forEach(pat => {
        const key = `${topic}::${pat.name}`;
        allPatterns.push({ ...pat, topic, key, bookmarked: noteSpaceData.patternBookmarks.includes(key) });
      });
    });
    let filtered = allPatterns;
    if (search) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(search) || p.topic.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search));
    }
    filtered.sort((a, b) => (b.bookmarked ? 1 : 0) - (a.bookmarked ? 1 : 0));

    bodyEl.innerHTML = `<div class="ns-patterns-grid">${filtered.map(p => `
      <div class="ns-pat-card${p.bookmarked ? ' bookmarked' : ''}">
        <div class="ns-pat-head">
          <div>
            <span class="ns-cat-badge">${escapeHtml(p.topic)}</span>
            <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
          </div>
          <button type="button" class="pln-btn ${p.bookmarked ? 'pln-btn-primary' : 'pln-btn-secondary'}" onclick="togglePatternBookmark('${escapeHtml(escJs(p.key))}')">
            ${p.bookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
        <h4>${escapeHtml(p.name)}</h4>
        <p>${escapeHtml(p.desc)}</p>
        <pre class="ns-pat-code">${escapeHtml(p.template)}</pre>
      </div>
    `).join('')}</div>`;
  }
}

function applyStudyNoteTemplate(tplKey) {
  const tpl = STUDY_NOTE_TEMPLATES[tplKey];
  if (!tpl) return;
  const catEl = document.getElementById('nsNoteCategory');
  const txtEl = document.getElementById('nsNoteContent');
  if (catEl) catEl.value = tpl.category;
  if (txtEl) {
    if (!txtEl.value.trim()) txtEl.value = tpl.content;
    else txtEl.value = txtEl.value.trimEnd() + '\n\n' + tpl.content;
  }
}

function openNewStudyNote() {
  editingStudyNoteId = null;
  showStudyNoteEditor({ title: '', category: 'DSA Pattern', content: '', timeComplexity: '', spaceComplexity: '', linkedProblem: '' });
}

function editStudyNote(id) {
  const note = noteSpaceData.studyNotes.find(n => n.id === id);
  if (!note) return;
  editingStudyNoteId = id;
  showStudyNoteEditor(note);
}

function showStudyNoteEditor(note) {
  const drawer = document.getElementById('nsEditorDrawer');
  if (!drawer) return;
  const cats = ['DSA Pattern', 'SQL / DBMS', 'LLD / OOPs', 'OS / CN', 'System Design', 'Company Prep'];
  drawer.style.display = 'block';
  drawer.innerHTML = `
    <div class="ns-editor-box">
      <div class="ns-templates-bar">
        <span>Insert template:</span>
        ${Object.entries(STUDY_NOTE_TEMPLATES).map(([k, t]) =>
          `<button type="button" class="ns-tpl-btn" onclick="applyStudyNoteTemplate('${k}')">${t.label}</button>`
        ).join('')}
      </div>
      <div class="ns-editor-row">
        <input type="text" id="nsNoteTitle" class="ns-input" aria-label="Note title" placeholder="Note title (e.g. Monotonic Stack Variants, SQL Window Functions)" value="${escapeHtml(note.title || '')}">
        <select id="nsNoteCategory" class="pln-select" aria-label="Note category">
          ${cats.map(c => `<option value="${c}" ${note.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="ns-meta-inputs">
        <input type="text" id="nsNoteTime" class="ns-input" aria-label="Time complexity" placeholder="Time e.g. O(n log n)" value="${escapeHtml(note.timeComplexity || '')}">
        <input type="text" id="nsNoteSpace" class="ns-input" aria-label="Space complexity" placeholder="Space e.g. O(n)" value="${escapeHtml(note.spaceComplexity || '')}">
        <input type="text" id="nsNoteLinked" class="ns-input" aria-label="Linked problem" list="nsProblemDatalist" placeholder="Link problem (optional)" value="${escapeHtml(note.linkedProblem || '')}">
      </div>
      <datalist id="nsProblemDatalist">
        ${PROBLEMS.map(p => `<option value="${escapeHtml(p.name)}"></option>`).join('')}
      </datalist>
      <textarea id="nsNoteContent" class="ns-textarea" aria-label="Note markdown content" placeholder="Supports ## headings, - bullets, **bold**, \`inline code\`, and \`\`\`code blocks\`\`\`...">${escapeHtml(note.content || '')}</textarea>
      <div class="ns-editor-actions">
        <button type="button" class="pln-btn pln-btn-primary" onclick="saveStudyNoteFromEditor()">Save Note</button>
        <button type="button" class="pln-btn pln-btn-ghost" onclick="closeStudyNoteEditor()">Cancel</button>
      </div>
    </div>
  `;
}

function closeStudyNoteEditor() {
  const drawer = document.getElementById('nsEditorDrawer');
  if (drawer) { drawer.style.display = 'none'; drawer.innerHTML = ''; }
  editingStudyNoteId = null;
}

function saveStudyNoteFromEditor() {
  const title = (document.getElementById('nsNoteTitle')?.value || '').trim();
  const category = document.getElementById('nsNoteCategory')?.value || 'DSA Pattern';
  const timeComplexity = (document.getElementById('nsNoteTime')?.value || '').trim();
  const spaceComplexity = (document.getElementById('nsNoteSpace')?.value || '').trim();
  const linkedProblem = (document.getElementById('nsNoteLinked')?.value || '').trim();
  const content = (document.getElementById('nsNoteContent')?.value || '').trim();
  if (!title && !content) return;

  if (editingStudyNoteId) {
    const idx = noteSpaceData.studyNotes.findIndex(n => n.id === editingStudyNoteId);
    if (idx >= 0) {
      noteSpaceData.studyNotes[idx] = {
        ...noteSpaceData.studyNotes[idx],
        title: title || 'Untitled Note', category, timeComplexity, spaceComplexity, linkedProblem, content, updatedAt: Date.now()
      };
    }
  } else {
    noteSpaceData.studyNotes.unshift({
      id: 'sn_' + Date.now(),
      title: title || 'Untitled Note',
      category, timeComplexity, spaceComplexity, linkedProblem, content,
      pinned: false,
      updatedAt: Date.now()
    });
  }
  saveNoteSpace();
  closeStudyNoteEditor();
  currentNSView = 'studynotes';
  renderNoteSpaceTab();
}

function copyStudyNote(id, btn) {
  const n = noteSpaceData.studyNotes.find(x => x.id === id);
  if (!n) return;
  const txt = `# ${n.title} [${n.category}]\n` + (n.timeComplexity ? `Time: ${n.timeComplexity} ` : '') + (n.spaceComplexity ? `Space: ${n.spaceComplexity}\n` : '\n') + n.content;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(txt).then(() => {
      if (btn) { btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy'; }, 1200); }
    });
  }
}

function exportAllNotesMarkdown() {
  let md = `# AlgoNova NoteSpace Export\n\n`;
  if ((noteSpaceData.studyNotes || []).length) {
    md += `## Study Notebooks\n\n`;
    noteSpaceData.studyNotes.forEach(n => {
      md += `### ${n.title} (${n.category})\n`;
      if (n.timeComplexity || n.spaceComplexity) md += `- Complexity: Time ${n.timeComplexity || '-'} | Space ${n.spaceComplexity || '-'}\n`;
      if (n.linkedProblem) md += `- Problem: ${n.linkedProblem}\n`;
      md += `\n${n.content}\n\n---\n\n`;
    });
  }
  const notedProblems = PROBLEMS.filter(p => (notes[p.id] || '').trim().length > 0);
  if (notedProblems.length) {
    md += `## Problem Notes\n\n`;
    notedProblems.forEach(p => {
      md += `### ${p.name} [${p.section} - ${p.difficulty}]\n${notes[p.id]}\n\n`;
    });
  }
  if ((noteSpaceData.patternBookmarks || []).length) {
    md += `## Bookmarked Patterns\n\n`;
    noteSpaceData.patternBookmarks.forEach(k => { md += `- ${k.replace('::', ' / ')}\n`; });
  }
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `algonova-notes-${getToday()}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function togglePinStudyNote(id) {
  const note = noteSpaceData.studyNotes.find(n => n.id === id);
  if (note) { note.pinned = !note.pinned; saveNoteSpace(); renderNoteSpaceTab(); }
}

function deleteStudyNote(id) {
  noteSpaceData.studyNotes = noteSpaceData.studyNotes.filter(n => n.id !== id);
  saveNoteSpace();
  renderNoteSpaceTab();
}

function togglePatternBookmark(key) {
  const idx = noteSpaceData.patternBookmarks.indexOf(key);
  if (idx >= 0) noteSpaceData.patternBookmarks.splice(idx, 1);
  else noteSpaceData.patternBookmarks.push(key);
  saveNoteSpace();
  renderNoteSpaceTab();
}

// ═══════════════════════════════════════════════
// VISUAL ENHANCEMENTS: Reveal, Counters
// ═══════════════════════════════════════════════

// ═══ ANIMATED COUNTERS ═══
function animateCounter(el, target, duration = 800) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = target;
    return;
  }
  const start = parseInt(el.textContent) || 0;
  if (start === target) return;
  const startTime = performance.now();
  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ═══ CP TRACKER ═══
let cpSolved = safeLoad('cv_cp_solved', {});
let currentCPBand = '800';

function saveCPSolved() {
  safeSave('cv_cp_solved', cpSolved);
}

function toggleCPSolved(id, el) {
  if (cpSolved[id]) {
    delete cpSolved[id];
    el.closest('.cd-prob-row').classList.remove('solved');
  } else {
    cpSolved[id] = Date.now();
    el.closest('.cd-prob-row').classList.add('solved');
  }
  el.setAttribute('aria-checked', cpSolved[id] ? 'true' : 'false');
  saveCPSolved();
  renderCPBandTabs();
  renderCPOverallProgress();
  updateCPLocalProgress();
}

function updateCPLocalProgress() {
  const textEl = document.getElementById('cpLocalProgressText');
  const barEl = document.getElementById('cpLocalProgressBar');
  if (!textEl || !barEl) return;
  const probs = CP_PROBLEMS[currentCPBand] || [];
  const done = probs.filter(p => cpSolved[p.id]).length;
  const pct = probs.length ? Math.round((done / probs.length) * 100) : 0;
  textEl.innerHTML = `${done} of ${probs.length} solved · ${pct}%`;
  barEl.style.width = `${pct}%`;
  barEl.style.background = pct >= 100 ? 'var(--success)' : 'var(--accent-fill)';
}

function renderCPOverallProgress() {
  const el = document.getElementById('cpOverallProgress');
  if (!el) return;
  let total = 0, done = 0;
  Object.values(CP_PROBLEMS).forEach(arr => {
    total += arr.length;
    arr.forEach(p => { if (cpSolved[p.id]) done++; });
  });
  const pct = total ? Math.round((done / total) * 100) : 0;
  const fillColor = pct >= 100 ? 'var(--success)' : 'var(--accent-fill)';
  el.innerHTML = `
    <div class="cp-overall-head">
      <span class="cp-overall-title">Overall Progress</span>
      <span class="cp-overall-count">${done} / ${total} <span class="cp-overall-sub">solved</span></span>
    </div>
    <div class="cp-prog-track">
      <div class="cp-prog-fill" style="width:${pct}%;background:${fillColor};"></div>
    </div>`;
}

function renderCPBandTabs() {
  const el = document.getElementById('cpBandTabs');
  if (!el) return;
  el.innerHTML = Object.keys(CP_PROBLEMS).map(band => {
    const probs = CP_PROBLEMS[band];
    const done = probs.filter(p => cpSolved[p.id]).length;
    const isActive = band === currentCPBand;
    return `<button class="cp-band-btn${isActive ? ' active' : ''}" onclick="selectCPBand('${band}')">
      <span class="cb-label">${band}</span>
      <span class="cb-prog">${done}/${probs.length}</span>
    </button>`;
  }).join('');
}

function selectCPBand(band) {
  currentCPBand = band;
  renderCPBandTabs();
  renderCPProblemList();
}

function renderCPProblemList() {
  const el = document.getElementById('cpProblemList');
  if (!el) return;
  const probs = CP_PROBLEMS[currentCPBand] || [];
  const done = probs.filter(p => cpSolved[p.id]).length;
  const pct = probs.length ? Math.round((done / probs.length) * 100) : 0;
  const label = (typeof CP_BAND_LABELS !== 'undefined' && CP_BAND_LABELS[currentCPBand]) || `Rating ${currentCPBand}`;

  el.innerHTML = `
    <div class="cd-header cp-local-head">
      <div>
        <h3 class="cp-local-title">${label}</h3>
        <span id="cpLocalProgressText" class="cp-local-sub">${done} of ${probs.length} solved · ${pct}%</span>
      </div>
      <div class="cp-local-track">
        <div id="cpLocalProgressBar" class="cp-local-fill" style="width:${pct}%;background:${pct >= 100 ? 'var(--success)' : 'var(--accent-fill)'};"></div>
      </div>
    </div>
    <div class="cd-problems-list">
      ${probs.map((p, i) => {
        const isSolved = !!cpSolved[p.id];
        const idEscaped = escapeHtml(escJs(p.id));
        const safeTitle = escapeHtml(p.t);
        const safeUrl = escapeHtml(p.l);
        return `<div class="cd-prob-row${isSolved ? ' solved' : ''}">
          <button type="button" class="check-btn" role="checkbox" aria-checked="${isSolved ? 'true' : 'false'}" aria-label="Mark ${safeTitle} solved" onclick="toggleCPSolved('${idEscaped}', this)"></button>
          <span class="cd-prob-num">${i + 1}</span>
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="cd-prob-link">${safeTitle}</a>
          <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="cp-cf-badge" title="Open on Codeforces"><i class="ico ico-codeforces" aria-hidden="true"></i> CF <i class="ico ico-arrow-up-right" aria-hidden="true"></i></a>
        </div>`;
      }).join('')}
    </div>`;
}

// ═══ CP ROADMAPS ═══
const CP_ROADMAPS = [
  {
    title: 'Codeforces: Newbie to Candidate Master',
    desc: 'Structured topic-wise path (1800+ rating). Covers greedy, graphs, DP, number theory, and advanced data structures.',
    topics: [
      { band: 'Newbie (0-800)', items: ['Basic Input/Output', 'Simple Math (GCD, LCM, primes)', 'Brute Force', 'Basic Sorting & Searching', 'Simple Greedy'] },
      { band: 'Pupil (800-1200)', items: ['STL (vectors, maps, sets, priority_queue)', 'Two Pointers', 'Prefix Sums', 'Binary Search on Answer', 'Bit Manipulation basics'] },
      { band: 'Specialist (1200-1600)', items: ['BFS/DFS on graphs', 'Disjoint Set Union (DSU)', 'Segment Trees (point update, range query)', 'Dynamic Programming (LCS, LIS, Knapsack)', 'Combinatorics (nCr, modular arithmetic)'] },
      { band: 'Expert (1600-1800)', items: ['Advanced DP (bitmask, digit DP, tree DP)', 'Strongly Connected Components (Kosaraju, Tarjan)', 'Shortest Paths (Dijkstra, Bellman-Ford, Floyd-Warshall)', 'Lazy Segment Trees / BIT (Fenwick Tree)', 'Game Theory (Sprague-Grundy)'] },
      { band: 'Candidate Master (1800+)', items: ['Flows (Max Flow, Min Cut)', 'Convex Hull Trick / CHT DP', 'Suffix Arrays / Z-function / KMP advanced', 'Heavy-Light Decomposition (HLD)', 'Offline algorithms (Mo’s, CDQ Divide & Conquer)'] },
    ]
  },
  {
    title: 'Placement Prep: Month-by-Month Plan',
    desc: 'Month-by-month preparation for final year students targeting top-tier tech placements.',
    topics: [
      { band: 'Month 1-2: Foundation', items: ['DSA fundamentals (Arrays, Strings, LinkedList, Stack, Queue)', 'OOP concepts (Inheritance, Polymorphism, SOLID)', 'OS basics (Processes, Threads, Memory, Deadlocks)', 'DBMS (ER model, SQL, Normalization, Transactions)', 'CN basics (OSI, TCP/IP, HTTP, DNS, TCP vs UDP)'] },
      { band: 'Month 3-4: Core DSA', items: ['Trees (Binary Trees, BST, Segment Trees)', 'Graphs (BFS, DFS, Topological Sort, Dijkstra)', 'Dynamic Programming (all patterns)', 'Heaps, Tries, and advanced data structures', 'Start LeetCode Daily + company-tagged problems'] },
      { band: 'Month 5: System Design + Projects', items: ['LLD: SOLID, Design Patterns (Factory, Singleton, Observer)', 'HLD: Load Balancers, Caching, Sharding, CAP theorem', 'Design: URL shortener, Twitter feed, WhatsApp, Uber', 'Build 1-2 strong projects (full-stack or ML-based)', 'Open source contributions or competitive programming rank'] },
      { band: 'Month 6: Placement Season', items: ['Resume review: quantify impact, tailor to role', 'Mock interviews (peer + platform like Pramp/Interviewing.io)', 'Behavioral questions: STAR format (leadership, conflict, failure)', 'Company research: understand culture, recent news, tech stack', 'Aptitude prep for service companies (Infosys, Wipro, TCS)'] },
    ]
  }
];

function renderCPRoadmaps() {
  const el = document.getElementById('cpRoadmapRow');
  if (!el) return;
  el.innerHTML = CP_ROADMAPS.map((r, ri) => `
    <div class="cpr-row">
      <div class="cpr-row-head" role="button" tabindex="0" aria-expanded="false" onclick="toggleCPRoadmap(${ri}, this)">
        <div>
          <div class="cpr-title">${r.title}</div>
          <div class="cpr-desc">${r.desc}</div>
        </div>
        <i class="ico ico-nav-arrow-down cpr-chevron" aria-hidden="true"></i>
      </div>
      <div class="cpr-body" id="cprBody-${ri}" style="display:none">
        <div class="cpr-bands">
          ${r.topics.map(t => `<div class="cpr-band">
            <div class="cpr-band-label">${t.band}</div>
            <ul class="cpr-items">${t.items.map(item => `<li>${item}</li>`).join('')}</ul>
          </div>`).join('')}
        </div>
      </div>
    </div>`).join('');
}

function toggleCPRoadmap(ri, btn) {
  const body = document.getElementById('cprBody-' + ri);
  if (!body) return;
  const open = body.style.display !== 'none';
  body.style.display = open ? 'none' : 'block';
  btn.setAttribute('aria-expanded', open ? 'false' : 'true');
}

function renderCPTab() {
  renderCPRoadmaps();
  renderCPOverallProgress();
  renderCPBandTabs();
  renderCPProblemList();
}

// Auto-init if cp tab is already active on load
if (document.getElementById('tab-cp') && document.getElementById('tab-cp').classList.contains('active')) {
  renderCPTab();
}

// ═══ PROFILE + DATA BACKUP MENU ═══
const BACKUP_KEYS = [
  'a2z_solved', 'a2z_notes', 'cv_tags', 'cv_streak', 'cv_subjects',
  'cv_dev_subjects', 'cv_company_solved', 'cv_planner', 'cv_notespace',
  'cv_cp_solved', 'cv_theme', 'cv_profile'
];
let profileData = safeLoad('cv_profile', { name: '' });

function getProfileInitials(name) {
  const clean = (name || '').trim();
  if (!clean) return 'AN';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function syncProfileUI() {
  const name = (profileData && typeof profileData.name === 'string') ? profileData.name : '';
  const btn = document.getElementById('profileMenuBtn');
  if (btn) btn.textContent = getProfileInitials(name);
  const lbl = document.getElementById('profileDisplayLabel');
  if (lbl) lbl.textContent = name.trim() || 'AlgoNova Learner';
  const inp = document.getElementById('profileNameInput');
  if (inp && inp.value !== name) inp.value = name;
  const cSel = document.getElementById('profileCompanySelect');
  if (cSel) {
    if (!cSel.dataset.populated) {
      let html = '<option value="">All Companies (General High-Yield)</option>';
      if (typeof COMPANY_GROUPS !== 'undefined') {
        html += '<optgroup label="Company Tiers">';
        Object.keys(COMPANY_GROUPS).forEach(g => {
          html += `<option value="group:${escapeHtml(g)}">${escapeHtml(g)}</option>`;
        });
        html += '</optgroup>';
      }
      if (typeof COMPANY_PROBLEMS !== 'undefined') {
        html += '<optgroup label="Specific Companies">';
        Object.keys(COMPANY_PROBLEMS).sort().forEach(c => {
          html += `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${COMPANY_PROBLEMS[c].length})</option>`;
        });
        html += '</optgroup>';
      }
      cSel.innerHTML = html;
      cSel.dataset.populated = '1';
    }
    cSel.value = (plannerData && plannerData.targetCompany) || '';
  }
}

function toggleProfileMenu() {
  const dd = document.getElementById('profileDropdown');
  const btn = document.getElementById('profileMenuBtn');
  if (!dd || !btn) return;
  const opening = !dd.classList.contains('open');
  if (opening) {
    syncProfileUI();
    dd.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    const first = dd.querySelector('[role="menuitem"], input, select');
    const nameInput = document.getElementById('profileNameInput');
    if (nameInput) nameInput.focus();
    else if (first) first.focus();
  } else {
    closeProfileMenu(false);
  }
}

function closeProfileMenu(restoreFocus) {
  const dd = document.getElementById('profileDropdown');
  const btn = document.getElementById('profileMenuBtn');
  if (!dd || !dd.classList.contains('open')) return;
  dd.classList.remove('open');
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) btn.focus();
  }
}

function _handleProfileMenuKeydown(e) {
  const dd = document.getElementById('profileDropdown');
  if (!dd) return;
  const active = document.activeElement;
  if (active && active.tagName === 'SELECT') return;
  const items = [...dd.querySelectorAll('#profileNameInput, #profileCompanySelect, [role="menuitem"]')];
  if (!items.length) return;
  const idx = items.indexOf(active);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    items[(idx + 1 + items.length) % items.length].focus();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    items[(idx - 1 + items.length) % items.length].focus();
  } else if (e.key === 'Home' && active && active.getAttribute('role') === 'menuitem') {
    e.preventDefault();
    const firstBtn = dd.querySelector('[role="menuitem"]');
    if (firstBtn) firstBtn.focus();
  } else if (e.key === 'End' && active && active.getAttribute('role') === 'menuitem') {
    e.preventDefault();
    const btns = dd.querySelectorAll('[role="menuitem"]');
    if (btns.length) btns[btns.length - 1].focus();
  }
}

function updateProfileName(val) {
  profileData = Object.assign({}, profileData, { name: String(val || '').slice(0, 40) });
  safeSave('cv_profile', profileData);
  const btn = document.getElementById('profileMenuBtn');
  if (btn) btn.textContent = getProfileInitials(profileData.name);
  const lbl = document.getElementById('profileDisplayLabel');
  if (lbl) lbl.textContent = profileData.name.trim() || 'AlgoNova Learner';
}

function updateProfileTargetCompany(val) {
  updatePlannerOption('targetCompany', val || '');
}

function buildProgressBackupPayload() {
  const data = {};
  BACKUP_KEYS.forEach(k => {
    const raw = safeGetItem(k);
    if (raw === null || raw === undefined) return;
    if (k === 'cv_theme') {
      data[k] = raw;
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        data[k] = parsed;
      }
    } catch (e) { /* skip unparseable */ }
  });
  return { version: 1, app: 'AlgoNova', exportedAt: new Date().toISOString(), data };
}

function validateProgressBackupPayload(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    return { ok: false, error: 'Invalid JSON file.' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }
  const source = (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))
    ? parsed.data
    : parsed;
  const validData = {};
  let recognizedCount = 0;
  BACKUP_KEYS.forEach(k => {
    if (!Object.prototype.hasOwnProperty.call(source, k)) return;
    const val = source[k];
    if (k === 'cv_theme') {
      if (val === 'light' || val === 'dark') {
        validData[k] = val;
        recognizedCount++;
      }
    } else if (val && typeof val === 'object' && !Array.isArray(val)) {
      validData[k] = val;
      recognizedCount++;
    }
  });
  if (recognizedCount === 0) {
    return { ok: false, error: 'No valid AlgoNova backup keys found in file.' };
  }
  return { ok: true, data: validData };
}

function exportAllProgress() {
  const payload = buildProgressBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `algonova-backup-${getToday()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  closeProfileMenu(false);
}

function triggerImportProgress() {
  const input = document.getElementById('profileImportInput');
  if (input) {
    input.value = '';
    input.click();
  }
}

function handleImportProgress(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const check = validateProgressBackupPayload(String(reader.result || ''));
    if (!check.ok) {
      alert('Import failed: ' + check.error);
      return;
    }
    const keyCount = Object.keys(check.data).length;
    if (!confirm(`Import ${keyCount} AlgoNova data sections? This will overwrite your current browser progress and reload.`)) {
      return;
    }
    Object.keys(check.data).forEach(k => {
      if (k === 'cv_theme') {
        try { localStorage.setItem('cv_theme', check.data[k]); } catch (e) {}
      } else {
        safeSave(k, check.data[k]);
      }
    });
    location.reload();
  };
  reader.onerror = () => alert('Could not read the selected file.');
  reader.readAsText(file);
}

function resetAllDataFromMenu() {
  if (!confirm('Reset ALL AlgoNova progress, notes, streaks, planner, and profile data? This cannot be undone.')) return;
  BACKUP_KEYS.forEach(k => safeRemoveItem(k));
  location.reload();
}

document.addEventListener('click', e => {
  const wrap = document.getElementById('profileMenuWrap');
  if (wrap && !wrap.contains(e.target)) {
    closeProfileMenu(false);
  }
});

syncProfileUI();
