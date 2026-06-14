
function enterDashboard() {
  localStorage.setItem('has_entered_dashboard', 'true');
  const landing = document.getElementById('landing-page');
  const dashboard = document.getElementById('app-dashboard');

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
  localStorage.setItem('has_entered_dashboard', 'false');
  const dashboard = document.getElementById('app-dashboard');
  dashboard.style.transition = 'opacity 0.4s ease';
  dashboard.style.opacity = '0';
  setTimeout(() => {
    window.location.reload();
  }, 400);
}

const PATTERNS = {
  "Arrays": [
    { icon: "⊞", name: "Sliding Window", desc: "Maintain a window of elements, expand/shrink to find optimal subarray.", template: "int left = 0;\nfor(int right = 0; right < n; right++) {\n    // expand window: add arr[right]\n    while(condition_violated) {\n        // shrink: remove arr[left]\n        left++;\n    }\n    // update answer\n}", problems: [11, 17], difficulty: "Medium" },
    { icon: "⟷", name: "Two Pointers", desc: "Use two pointers moving towards each other or same direction for O(n) solutions.", template: "sort(arr); // if needed\nint i = 0, j = n-1;\nwhile(i < j) {\n    int sum = arr[i] + arr[j];\n    if(sum == target) return {i,j};\n    else if(sum < target) i++;\n    else j--;\n}", problems: [13, 28, 29], difficulty: "Medium" },
    { icon: "Σ", name: "Prefix Sum / XOR", desc: "Precompute cumulative sums or XOR for O(1) range queries. Combine with hashmaps.", template: "unordered_map<int,int> mp;\nint prefix = 0;\nfor(int i = 0; i < n; i++) {\n    prefix += arr[i];\n    if(prefix == k) ans++;\n    if(mp.count(prefix - k)) ans += mp[prefix-k];\n    mp[prefix]++;\n}", problems: [17, 30, 31, 38], difficulty: "Medium" },
    { icon: "↗", name: "Kadane's Algorithm", desc: "Find max subarray sum in O(n). Reset running sum when negative.", template: "int curr = 0, ans = INT_MIN;\nfor(int x : arr) {\n    curr += x;\n    ans = max(ans, curr);\n    if(curr < 0) curr = 0;\n}", problems: [16, 37], difficulty: "Easy" },
    { icon: "≡", name: "Dutch National Flag", desc: "Three-way partitioning with three pointers. Sort 0s, 1s, 2s in one pass.", template: "int lo=0, mid=0, hi=n-1;\nwhile(mid <= hi) {\n    if(arr[mid]==0) swap(arr[lo++],arr[mid++]);\n    else if(arr[mid]==1) mid++;\n    else swap(arr[mid],arr[hi--]);\n}", problems: [14], difficulty: "Medium" },
    { icon: "✓", name: "Boyer-Moore Voting", desc: "Find majority element in O(n) time, O(1) space. Majority survives cancellations.", template: "int candidate = 0, votes = 0;\nfor(int x : arr) {\n    if(votes == 0) candidate = x;\n    votes += (x == candidate) ? 1 : -1;\n}", problems: [15, 27], difficulty: "Easy" },
    { icon: "↻", name: "Array Reversal / Rotation", desc: "Three reverses can rotate by k positions in O(n) without extra space.", template: "k %= n;\nreverse(arr, 0, n-k-1);\nreverse(arr, n-k, n-1);\nreverse(arr, 0, n-1);", problems: [4, 5, 24], difficulty: "Easy" },
    { icon: "⊕", name: "Bit Manipulation (XOR)", desc: "XOR cancels duplicates — find unique element among pairs, or missing numbers.", template: "int xr = 0;\nfor(int x : arr) xr ^= x;\n// xr = unique element", problems: [9, 12], difficulty: "Easy" },
    { icon: "⇅", name: "Merge Sort Applications", desc: "Count inversions/reverse pairs during merge step of merge sort.", template: "// During merge:\nif(left[i] > right[j]) {\n    count += left.size() - i;\n    merged.push(right[j++]);\n} else merged.push(left[i++]);", problems: [35, 36], difficulty: "Hard" }
  ],
  "Binary Search": [
    { icon: "◎", name: "Standard Binary Search", desc: "Search sorted array by halving search space. O(log n) time.", template: "int lo=0, hi=n-1;\nwhile(lo <= hi) {\n    int mid = lo+(hi-lo)/2;\n    if(arr[mid]==target) return mid;\n    else if(arr[mid]<target) lo=mid+1;\n    else hi=mid-1;\n}\nreturn -1;", problems: [39, 42], difficulty: "Easy" },
    { icon: "⤒", name: "Lower / Upper Bound", desc: "Find first element ≥ target or last ≤ target. Foundation for BS variants.", template: "int lo=0, hi=n-1, ans=n;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]>=target) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}", problems: [40, 41, 43, 44, 45], difficulty: "Easy" },
    { icon: "↻", name: "Rotated Array Search", desc: "One half is always sorted in a rotated array. Use that to decide direction.", template: "if(arr[lo]<=arr[mid]) {\n    if(arr[lo]<=target && target<=arr[mid]) hi=mid-1;\n    else lo=mid+1;\n} else { /* right half sorted */ }", problems: [47, 48, 49, 51], difficulty: "Medium" },
    { icon: "◈", name: "Binary Search on Answer", desc: "When answer lies in range [lo,hi], binary search for min/max valid answer.", template: "int lo=min_ans, hi=max_ans, ans=-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(isPossible(mid)) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}", problems: [57, 58, 59, 60, 62, 63, 64, 65], difficulty: "Hard" },
    { icon: "△", name: "Peak Finding", desc: "Move towards the increasing side — a peak must exist there.", template: "int lo=0, hi=n-1;\nwhile(lo<hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]<arr[mid+1]) lo=mid+1;\n    else hi=mid;\n}\nreturn lo;", problems: [46, 55], difficulty: "Medium" },
    { icon: "▦", name: "2D Matrix Search", desc: "Flatten sorted 2D matrix or use staircase search from top-right corner.", template: "int lo=0, hi=n*m-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    int val=matrix[mid/m][mid%m];\n    // standard BS\n}", problems: [52, 53, 54, 56], difficulty: "Medium" }
  ],
  "Strings": [
    { icon: "#", name: "Frequency Counting", desc: "Count character frequencies using hashmaps or arrays [26].", template: "unordered_map<char,int> freq;\nfor(char c : s) freq[c]++;\n// or int arr[26] = {0};", problems: [76, 77], difficulty: "Easy" },
    { icon: "↻", name: "String Reversal / Rotation", desc: "s+s contains all rotations. Reverse words by reversing each word then the whole string.", template: "if(s.size()==t.size() && (s+s).find(t)!=npos)\n    return true;", problems: [71, 75], difficulty: "Easy" },
    { icon: "{}", name: "HashMap on Strings", desc: "Map characters between strings for isomorphic checks or sliding window on substrings.", template: "unordered_map<char,char> mp1, mp2;\nfor(int i=0; i<n; i++) {\n    if(mp1[s[i]]!=t[i]) return false;\n    mp1[s[i]]=t[i]; mp2[t[i]]=s[i];\n}", problems: [74, 81], difficulty: "Medium" },
    { icon: "[]", name: "Stack-Based Parsing", desc: "Stack/counter for bracket matching, nesting depth, expression parsing.", template: "int depth=0, maxD=0;\nfor(char c:s) {\n    if(c=='(') {depth++; maxD=max(maxD,depth);}\n    else if(c==')') depth--;\n}", problems: [70, 78], difficulty: "Easy" }
  ],
  "Linked List": [
    { icon: "⟷", name: "Two Pointer — Slow/Fast", desc: "Floyd's cycle detection. Slow moves 1 step, fast moves 2. Detect cycle, find middle, find nth from end.", template: "ListNode* slow = head;\nListNode* fast = head;\nwhile(fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n}\n// slow is at middle", problems: [85, 94, 95, 96, 97], difficulty: "Easy" },
    { icon: "↻", name: "Reverse Linked List", desc: "Iteratively reverse by maintaining prev, curr, next pointers. Foundation for many LL problems.", template: "ListNode* prev = nullptr;\nListNode* curr = head;\nwhile(curr) {\n    ListNode* next = curr->next;\n    curr->next = prev;\n    prev = curr;\n    curr = next;\n}\nreturn prev;", problems: [86, 87, 105], difficulty: "Easy" },
    { icon: "⊕", name: "Merge Two Lists", desc: "Merge two sorted linked lists using dummy node technique. Key building block.", template: "ListNode dummy(0);\nListNode* tail = &dummy;\nwhile(l1 && l2) {\n    if(l1->val <= l2->val) {\n        tail->next = l1; l1 = l1->next;\n    } else {\n        tail->next = l2; l2 = l2->next;\n    }\n    tail = tail->next;\n}\ntail->next = l1 ? l1 : l2;", problems: [88, 89], difficulty: "Easy" },
    { icon: "×", name: "Remove / Delete Nodes", desc: "Use dummy head to handle edge cases. Skip nodes by adjusting next pointers.", template: "ListNode dummy(0, head);\nListNode* prev = &dummy;\nwhile(prev->next) {\n    if(prev->next->val == target)\n        prev->next = prev->next->next;\n    else prev = prev->next;\n}\nreturn dummy.next;", problems: [90, 91, 92, 93], difficulty: "Medium" },
    { icon: "⊞", name: "Flatten / Partition", desc: "Rearrange list nodes — odd/even positions, partition around pivot, flatten multilevel.", template: "ListNode odd(0), even(0);\nListNode *o=&odd, *e=&even;\nint idx = 1;\nwhile(head) {\n    if(idx%2) { o->next=head; o=o->next; }\n    else { e->next=head; e=e->next; }\n    head=head->next; idx++;\n}\ne->next=nullptr; o->next=even.next;\nreturn odd.next;", problems: [100, 101, 102], difficulty: "Medium" }
  ],
  "Recursion": [
    { icon: "↻", name: "Backtracking", desc: "Try all choices, undo (backtrack) if path doesn't lead to solution. Permutations, combinations, subsets.", template: "void backtrack(state, choices) {\n    if(isComplete(state)) {\n        results.push(state);\n        return;\n    }\n    for(choice : choices) {\n        make(choice);\n        backtrack(state, remaining);\n        undo(choice); // backtrack\n    }\n}", problems: [109, 110, 111, 112, 113], difficulty: "Medium" },
    { icon: "{}", name: "Subset / Powerset", desc: "Generate all subsets: pick or skip each element. 2^n subsets total.", template: "void subsets(arr, idx, current, result) {\n    if(idx == n) {\n        result.push(current);\n        return;\n    }\n    subsets(arr, idx+1, current, result);\n    current.push(arr[idx]);\n    subsets(arr, idx+1, current, result);\n    current.pop();\n}", problems: [114, 115, 116, 117], difficulty: "Medium" },
    { icon: "≡", name: "Permutations", desc: "Generate all orderings by swapping or choosing from remaining elements.", template: "void permute(arr, start) {\n    if(start == n) {\n        result.push(arr); return;\n    }\n    for(int i = start; i < n; i++) {\n        swap(arr[start], arr[i]);\n        permute(arr, start+1);\n        swap(arr[start], arr[i]);\n    }\n}", problems: [118, 119, 120], difficulty: "Medium" },
    { icon: "Σ", name: "Combination Sum", desc: "Find combinations that sum to target. Use index to avoid duplicates.", template: "void combo(arr, target, idx, curr, res) {\n    if(target == 0) { res.push(curr); return; }\n    if(target < 0 || idx == n) return;\n    for(int i = idx; i < n; i++) {\n        curr.push(arr[i]);\n        combo(arr, target-arr[i], i, curr, res);\n        curr.pop();\n    }\n}", problems: [121, 122, 123], difficulty: "Medium" },
    { icon: "N", name: "N-Queens / Constraint Satisfaction", desc: "Place items on board with constraints. Check validity, backtrack if invalid.", template: "void solve(board, row) {\n    if(row == n) { result.push(board); return; }\n    for(int col = 0; col < n; col++) {\n        if(isSafe(board, row, col)) {\n            board[row][col] = 'Q';\n            solve(board, row+1);\n            board[row][col] = '.';\n        }\n    }\n}", problems: [127, 128], difficulty: "Hard" }
  ],
  "Bit Manipulation": [
    { icon: "⊕", name: "XOR Properties", desc: "x^x=0, x^0=x. Find single number, missing number. XOR is associative & commutative.", template: "int xr = 0;\nfor(int x : arr) xr ^= x;\n// Single number: xr\n// Two unique: split using rightmost set bit\nint bit = xr & (-xr);", problems: [133, 134, 135, 136], difficulty: "Easy" },
    { icon: "&", name: "Bit Masking", desc: "Use AND, OR, shifts to check/set/clear bits. Count set bits with Brian Kernighan's.", template: "// Count set bits (Brian Kernighan)\nint count = 0;\nwhile(n) {\n    n = n & (n-1);\n    count++;\n}", problems: [137, 138, 139], difficulty: "Easy" },
    { icon: "≪", name: "Power of Two / Subset Enum", desc: "n & (n-1)==0 checks power of 2. Iterate bitmasks for subset enumeration.", template: "bool isPow2 = n > 0 && (n & (n-1)) == 0;\n// Enumerate subsets of mask\nfor(int sub = mask; sub > 0;\n    sub = (sub-1) & mask) {\n    // process subset\n}", problems: [140, 141, 142, 143], difficulty: "Medium" },
    { icon: "±", name: "Divide Without Division", desc: "Use bit shifts for division. Handle overflow and sign carefully.", template: "long long dividend = abs(a), divisor = abs(b);\nlong long ans = 0;\nfor(int i = 31; i >= 0; i--) {\n    if((dividend >> i) >= divisor) {\n        ans += (1LL << i);\n        dividend -= (divisor << i);\n    }\n}", problems: [144, 145], difficulty: "Medium" }
  ],
  "Stack & Queues": [
    { icon: "[]", name: "Monotonic Stack", desc: "Maintain stack in increasing/decreasing order. Find next greater/smaller element in O(n).", template: "stack<int> st;\nfor(int i = n-1; i >= 0; i--) {\n    while(!st.empty() && st.top() <= arr[i])\n        st.pop();\n    nge[i] = st.empty() ? -1 : st.top();\n    st.push(arr[i]);\n}", problems: [146, 147, 148, 149, 150], difficulty: "Medium" },
    { icon: "()", name: "Balanced Parentheses", desc: "Use stack to match opening/closing brackets. Track minimum additions needed.", template: "stack<char> st;\nfor(char c : s) {\n    if(c=='(' || c=='{' || c=='[')\n        st.push(c);\n    else {\n        if(st.empty() || !match(st.top(),c))\n            return false;\n        st.pop();\n    }\n}\nreturn st.empty();", problems: [151, 152, 153], difficulty: "Easy" },
    { icon: "▭", name: "Largest Rectangle / Histogram", desc: "Use monotonic stack to find boundaries where bar can extend left and right.", template: "stack<int> st;\nint maxArea = 0;\nfor(int i = 0; i <= n; i++) {\n    while(!st.empty() &&\n        (i==n || h[st.top()] >= h[i])) {\n        int height = h[st.top()]; st.pop();\n        int w = st.empty() ? i : i-st.top()-1;\n        maxArea = max(maxArea, height * w);\n    }\n    st.push(i);\n}", problems: [158, 159], difficulty: "Hard" },
    { icon: "↔", name: "Sliding Window Maximum (Deque)", desc: "Use deque to maintain max in current window. Remove stale and smaller elements.", template: "deque<int> dq;\nfor(int i = 0; i < n; i++) {\n    if(!dq.empty() && dq.front() <= i-k)\n        dq.pop_front();\n    while(!dq.empty() && arr[dq.back()]<=arr[i])\n        dq.pop_back();\n    dq.push_back(i);\n    if(i >= k-1) result.push(arr[dq.front()]);\n}", problems: [160], difficulty: "Hard" },
    { icon: "LR", name: "LRU Cache Design", desc: "Combine hashmap with doubly linked list for O(1) get and put.", template: "class LRUCache {\n    list<pair<int,int>> dll;\n    unordered_map<int, list::iterator> mp;\n    int get(int key) {\n        if(!mp.count(key)) return -1;\n        dll.splice(dll.begin(), dll, mp[key]);\n        return mp[key]->second;\n    }\n};", problems: [161], difficulty: "Hard" }
  ],
  "Sliding Window": [
    { icon: "⊞", name: "Variable-Size Window", desc: "Expand right, shrink left when constraint violated. Track best answer.", template: "int left = 0, maxLen = 0;\nmap<char,int> freq;\nfor(int right = 0; right < n; right++) {\n    freq[s[right]]++;\n    while(freq.size() > k) {\n        freq[s[left]]--;\n        if(freq[s[left]]==0) freq.erase(s[left]);\n        left++;\n    }\n    maxLen = max(maxLen, right-left+1);\n}", problems: [170, 171, 172, 173], difficulty: "Medium" },
    { icon: "⊟", name: "Fixed-Size Window", desc: "Maintain exactly k-size window. Add right, remove left as window slides.", template: "for(int i = 0; i < k; i++) sum += arr[i];\nint best = sum;\nfor(int i = k; i < n; i++) {\n    sum += arr[i] - arr[i-k];\n    best = max(best, sum);\n}", problems: [174, 175], difficulty: "Easy" },
    { icon: "#", name: "Window with HashMap", desc: "Track frequencies in window. Count valid subarrays meeting conditions.", template: "unordered_map<int,int> freq;\nint left = 0, count = 0;\nfor(int right = 0; right < n; right++) {\n    freq[arr[right]]++;\n    while(freq[arr[right]] > 1) {\n        freq[arr[left]]--; left++;\n    }\n    count += right - left + 1;\n}", problems: [176, 177, 178], difficulty: "Medium" },
    { icon: "≥", name: "Minimum Window Substring", desc: "Find smallest window containing all target chars. Shrink after all found.", template: "int have=0, need=t.size(), left=0;\nfor(int right=0; right<n; right++) {\n    if(--required[s[right]] >= 0) have++;\n    while(have == need) {\n        // update min window\n        if(++required[s[left]] > 0) have--;\n        left++;\n    }\n}", problems: [179, 180], difficulty: "Hard" }
  ],
  "Heaps": [
    { icon: "△", name: "Top-K Elements", desc: "Use min-heap of size K for K largest. Max-heap for K smallest.", template: "priority_queue<int, vector<int>,\n    greater<int>> minHeap;\nfor(int x : arr) {\n    minHeap.push(x);\n    if(minHeap.size() > k) minHeap.pop();\n}\n// top = Kth largest", problems: [181, 182, 183, 184], difficulty: "Medium" },
    { icon: "⇅", name: "Merge K Sorted Lists", desc: "Use min-heap to merge K sorted lists. Always extract minimum from K heads.", template: "priority_queue<pair<int,int>,\n    vector<pair<int,int>>, greater<>> pq;\nfor(int i=0; i<k; i++)\n    pq.push({lists[i][0], i});\nwhile(!pq.empty()) {\n    auto [val, idx] = pq.top(); pq.pop();\n    result.push(val);\n    // push next element from same list\n}", problems: [185, 186], difficulty: "Hard" },
    { icon: "~", name: "Running Median", desc: "Two heaps: max-heap for lower half, min-heap for upper. Balance sizes.", template: "priority_queue<int> maxH;\npriority_queue<int,vector<int>,greater<>> minH;\nvoid add(int num) {\n    maxH.push(num);\n    minH.push(maxH.top()); maxH.pop();\n    if(minH.size() > maxH.size()) {\n        maxH.push(minH.top()); minH.pop();\n    }\n}", problems: [187, 188], difficulty: "Hard" },
    { icon: "→", name: "Heap-Based Scheduling", desc: "Use heaps for task scheduling, meeting rooms — sort and process greedily.", template: "sort(intervals);\npriority_queue<int,vector<int>,greater<>> pq;\nfor(auto& iv : intervals) {\n    if(!pq.empty() && pq.top()<=iv[0])\n        pq.pop();\n    pq.push(iv[1]);\n}\nreturn pq.size();", problems: [189, 190], difficulty: "Medium" }
  ],
  "Greedy": [
    { icon: "$", name: "Interval Scheduling", desc: "Sort intervals by end time. Greedily select non-overlapping intervals.", template: "sort(intervals, by end time);\nint count=1, end=intervals[0][1];\nfor(int i=1; i<n; i++) {\n    if(intervals[i][0] >= end) {\n        count++;\n        end = intervals[i][1];\n    }\n}", problems: [197, 198, 199], difficulty: "Medium" },
    { icon: "→", name: "Jump Game", desc: "Track farthest reachable index. If current > farthest, can't reach end.", template: "int farthest = 0;\nfor(int i = 0; i < n; i++) {\n    if(i > farthest) return false;\n    farthest = max(farthest, i + arr[i]);\n}", problems: [200, 201], difficulty: "Medium" },
    { icon: "{}", name: "Assign / Matching", desc: "Sort both arrays. Greedily match smallest satisfying element.", template: "sort(children); sort(cookies);\nint i=0, j=0;\nwhile(i<m && j<n) {\n    if(cookies[j] >= children[i]) i++;\n    j++;\n}\nreturn i;", problems: [202, 203], difficulty: "Easy" },
    { icon: "⊕", name: "Fractional Knapsack", desc: "Sort by value/weight ratio. Take highest ratio items first.", template: "sort(items, by val/wt desc);\ndouble rem = capacity;\nfor(auto& item : items) {\n    if(item.wt <= rem) {\n        total += item.val;\n        rem -= item.wt;\n    } else {\n        total += item.val*(rem/item.wt);\n        break;\n    }\n}", problems: [204, 205, 206], difficulty: "Medium" }
  ],
  "Binary Trees": [
    { icon: "↕", name: "DFS Traversals", desc: "Preorder (root-L-R), Inorder (L-root-R), Postorder (L-R-root). Recursive or iterative.", template: "void inorder(Node* root) {\n    if(!root) return;\n    inorder(root->left);\n    visit(root->val);\n    inorder(root->right);\n}", problems: [209, 210, 211, 212, 213], difficulty: "Easy" },
    { icon: "↔", name: "BFS / Level Order", desc: "Use queue for level-by-level traversal. Process all nodes at current level before next.", template: "queue<Node*> q;\nq.push(root);\nwhile(!q.empty()) {\n    int sz = q.size();\n    for(int i=0; i<sz; i++) {\n        auto node = q.front(); q.pop();\n        if(node->left) q.push(node->left);\n        if(node->right) q.push(node->right);\n    }\n}", problems: [214, 215], difficulty: "Medium" },
    { icon: "h", name: "Height & Diameter", desc: "Height = 1 + max(left, right). Diameter = max path = leftH + rightH at any node.", template: "int diameter = 0;\nint height(Node* root) {\n    if(!root) return 0;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    diameter = max(diameter, lh+rh);\n    return 1 + max(lh, rh);\n}", problems: [216, 217, 218], difficulty: "Easy" },
    { icon: "≡", name: "Symmetric / Mirror Check", desc: "Two trees are mirrors if roots match and left mirrors right subtree.", template: "bool isMirror(Node* a, Node* b) {\n    if(!a && !b) return true;\n    if(!a || !b) return false;\n    return a->val==b->val\n        && isMirror(a->left, b->right)\n        && isMirror(a->right, b->left);\n}", problems: [219, 220], difficulty: "Easy" },
    { icon: "↙", name: "Lowest Common Ancestor", desc: "If node matches p or q, return it. Check left & right subtrees.", template: "Node* lca(Node* root, Node* p, Node* q) {\n    if(!root || root==p || root==q)\n        return root;\n    auto L = lca(root->left, p, q);\n    auto R = lca(root->right, p, q);\n    if(L && R) return root;\n    return L ? L : R;\n}", problems: [230, 231, 232], difficulty: "Medium" },
    { icon: "→", name: "Path Sum / Root-to-Leaf", desc: "Track sum along path. At leaf, check if target reached.", template: "void pathSum(Node* root, int target,\n    vector<int>& path, vector<vector<int>>& res) {\n    if(!root) return;\n    path.push_back(root->val);\n    if(!root->left && !root->right\n        && target==root->val)\n        res.push_back(path);\n    pathSum(root->left, target-root->val,\n        path, res);\n    pathSum(root->right, target-root->val,\n        path, res);\n    path.pop_back();\n}", problems: [221, 222, 223], difficulty: "Medium" },
    { icon: "⇄", name: "Serialize / Deserialize", desc: "Convert tree to string and reconstruct. Use preorder + null markers.", template: "string serialize(Node* root) {\n    if(!root) return \"N\";\n    return to_string(root->val) + \",\"\n        + serialize(root->left) + \",\"\n        + serialize(root->right);\n}", problems: [237, 238], difficulty: "Hard" }
  ],
  "BST": [
    { icon: "◎", name: "BST Search & Insert", desc: "Go left if target < node, right if >. O(h) time.", template: "Node* search(Node* root, int val) {\n    if(!root || root->val==val) return root;\n    if(val < root->val)\n        return search(root->left, val);\n    return search(root->right, val);\n}", problems: [244, 245, 246], difficulty: "Easy" },
    { icon: "↔", name: "Inorder = Sorted Order", desc: "Inorder traversal of BST gives sorted sequence. Use for validation or Kth element.", template: "int kthSmallest(Node* root, int k) {\n    stack<Node*> st;\n    while(true) {\n        while(root) { st.push(root); root=root->left; }\n        root = st.top(); st.pop();\n        if(--k == 0) return root->val;\n        root = root->right;\n    }\n}", problems: [247, 248, 249], difficulty: "Medium" },
    { icon: "✓", name: "Validate BST", desc: "Each node must be in valid range (min, max). Update bounds recursively.", template: "bool isValid(Node* root,\n    long lo=LONG_MIN, long hi=LONG_MAX) {\n    if(!root) return true;\n    if(root->val<=lo || root->val>=hi)\n        return false;\n    return isValid(root->left, lo, root->val)\n        && isValid(root->right, root->val, hi);\n}", problems: [250, 251], difficulty: "Medium" },
    { icon: "↙", name: "BST LCA", desc: "If both < node go left; both > go right; otherwise current is LCA.", template: "Node* lcaBST(Node* root, int p, int q) {\n    if(p<root->val && q<root->val)\n        return lcaBST(root->left, p, q);\n    if(p>root->val && q>root->val)\n        return lcaBST(root->right, p, q);\n    return root;\n}", problems: [252, 253], difficulty: "Medium" },
    { icon: "⊕", name: "Construct BST", desc: "Build from preorder using range bounds, or from sorted array picking mid.", template: "Node* build(vector<int>& arr, int lo, int hi) {\n    if(lo > hi) return nullptr;\n    int mid = (lo+hi)/2;\n    auto node = new Node(arr[mid]);\n    node->left = build(arr, lo, mid-1);\n    node->right = build(arr, mid+1, hi);\n    return node;\n}", problems: [254, 255, 256], difficulty: "Medium" }
  ],
  "Graphs": [
    { icon: "→", name: "BFS — Breadth-First Search", desc: "Explore level by level using queue. Shortest path in unweighted graph.", template: "queue<int> q;\nvector<bool> vis(n, false);\nq.push(start); vis[start]=true;\nwhile(!q.empty()) {\n    int u = q.front(); q.pop();\n    for(int v : adj[u]) {\n        if(!vis[v]) {\n            vis[v]=true; q.push(v);\n        }\n    }\n}", problems: [259, 260, 261, 262], difficulty: "Medium" },
    { icon: "↓", name: "DFS — Depth-First Search", desc: "Explore deep, then backtrack. Detect cycles, find components.", template: "vector<bool> vis(n, false);\nvoid dfs(int u) {\n    vis[u] = true;\n    for(int v : adj[u])\n        if(!vis[v]) dfs(v);\n}", problems: [263, 264, 265, 266], difficulty: "Medium" },
    { icon: "◎", name: "Cycle Detection", desc: "Directed: 3-color DFS. Undirected: parent tracking.", template: "// Directed (3 colors)\nbool hasCycle(int u, vector<int>& color) {\n    color[u]=1; // gray\n    for(int v : adj[u]) {\n        if(color[v]==1) return true;\n        if(color[v]==0 && hasCycle(v,color))\n            return true;\n    }\n    color[u]=2; return false;\n}", problems: [267, 268, 269], difficulty: "Medium" },
    { icon: "⤒", name: "Topological Sort", desc: "Order vertices so every u→v has u before v. Kahn's BFS or DFS post-order.", template: "// Kahn's (BFS)\nvector<int> indeg(n, 0);\nfor edges: indeg[v]++;\nqueue<int> q;\nfor(int i=0;i<n;i++)\n    if(indeg[i]==0) q.push(i);\nwhile(!q.empty()) {\n    int u=q.front(); q.pop();\n    order.push(u);\n    for(int v:adj[u])\n        if(--indeg[v]==0) q.push(v);\n}", problems: [270, 271, 272], difficulty: "Medium" },
    { icon: "W", name: "Dijkstra — Shortest Path", desc: "Greedy BFS with min-heap. Non-negative weighted graphs.", template: "vector<int> dist(n, INT_MAX);\npriority_queue<pair<int,int>,\n    vector<pair<int,int>>, greater<>> pq;\ndist[src]=0; pq.push({0,src});\nwhile(!pq.empty()) {\n    auto [d,u]=pq.top(); pq.pop();\n    if(d>dist[u]) continue;\n    for(auto [v,w]:adj[u])\n        if(dist[u]+w < dist[v]) {\n            dist[v]=dist[u]+w;\n            pq.push({dist[v],v});\n        }\n}", problems: [284, 285, 286], difficulty: "Hard" },
    { icon: "U", name: "Union-Find / DSU", desc: "Track connected components. Union by rank + path compression ≈ O(1).", template: "int find(int x) {\n    if(par[x]!=x) par[x]=find(par[x]);\n    return par[x];\n}\nvoid unite(int a, int b) {\n    a=find(a); b=find(b);\n    if(a==b) return;\n    if(rnk[a]<rnk[b]) swap(a,b);\n    par[b]=a;\n    if(rnk[a]==rnk[b]) rnk[a]++;\n}", problems: [287, 288, 289], difficulty: "Medium" },
    { icon: "▦", name: "Grid BFS/DFS", desc: "Treat 2D grid as graph. 4-directional neighbors. Count islands, shortest path.", template: "int dx[]={0,0,1,-1}, dy[]={1,-1,0,0};\nvoid bfs(grid, sr, sc) {\n    queue<pair<int,int>> q;\n    q.push({sr,sc}); grid[sr][sc]='0';\n    while(!q.empty()) {\n        auto [r,c]=q.front(); q.pop();\n        for(int d=0;d<4;d++) {\n            int nr=r+dx[d], nc=c+dy[d];\n            if(valid && grid[nr][nc]=='1') {\n                grid[nr][nc]='0';\n                q.push({nr,nc});\n            }\n        }\n    }\n}", problems: [273, 274, 275, 276], difficulty: "Medium" }
  ],
  "Dynamic Programming": [
    { icon: "↗", name: "1D DP — Linear", desc: "dp[i] depends on previous states. Fibonacci, stairs, house robber.", template: "dp[0]=base0; dp[1]=base1;\nfor(int i=2; i<=n; i++)\n    dp[i] = dp[i-1] + dp[i-2];", problems: [301, 302, 303, 304], difficulty: "Easy" },
    { icon: "⊞", name: "Knapsack Variants", desc: "0/1: pick or skip. Unbounded: can reuse. Track by weight capacity.", template: "for(int i=1; i<=n; i++)\n    for(int w=0; w<=W; w++) {\n        dp[i][w] = dp[i-1][w];\n        if(wt[i-1] <= w)\n            dp[i][w] = max(dp[i][w],\n                dp[i-1][w-wt[i-1]] + val[i-1]);\n    }", problems: [305, 306, 307, 308], difficulty: "Medium" },
    { icon: "▦", name: "Grid DP", desc: "Count paths or min cost in grid. dp[i][j] from top and left.", template: "for(int i=0; i<m; i++)\n    for(int j=0; j<n; j++) {\n        int top = i>0 ? dp[i-1][j] : INT_MAX;\n        int left = j>0 ? dp[i][j-1] : INT_MAX;\n        dp[i][j] = grid[i][j] + min(top,left);\n    }", problems: [309, 310, 311], difficulty: "Medium" },
    { icon: "⟷", name: "String DP — LCS / Edit Dist", desc: "Compare two strings. dp[i][j] = answer for s[0..i], t[0..j].", template: "for(int i=1; i<=m; i++)\n    for(int j=1; j<=n; j++) {\n        if(s[i-1]==t[j-1])\n            dp[i][j] = dp[i-1][j-1]+1;\n        else\n            dp[i][j] = max(dp[i-1][j],dp[i][j-1]);\n    }", problems: [312, 313, 314, 315], difficulty: "Medium" },
    { icon: "↕", name: "Longest Increasing Subsequence", desc: "dp[i] = LIS ending at i. O(n²) DP or O(n log n) with binary search.", template: "vector<int> tails;\nfor(int x : arr) {\n    auto it = lower_bound(tails.begin(),\n        tails.end(), x);\n    if(it==tails.end()) tails.push_back(x);\n    else *it = x;\n}\nreturn tails.size();", problems: [316, 317], difficulty: "Medium" },
    { icon: "Σ", name: "Partition / Subset Sum", desc: "Can array be split into subsets with equal sum? Target = sum/2.", template: "int target = sum/2;\nvector<bool> dp(target+1, false);\ndp[0] = true;\nfor(int num : arr)\n    for(int j=target; j>=num; j--)\n        dp[j] = dp[j] || dp[j-num];", problems: [318, 319, 320], difficulty: "Medium" },
    { icon: "$", name: "MCM — Matrix Chain", desc: "Split range [i..j] at every k. Try all partitions for optimal cost.", template: "for(int len=2; len<=n; len++)\n    for(int i=0; i+len-1<n; i++) {\n        int j=i+len-1;\n        dp[i][j] = INT_MAX;\n        for(int k=i; k<j; k++)\n            dp[i][j] = min(dp[i][j],\n                dp[i][k]+dp[k+1][j]+cost);\n    }", problems: [321, 322, 323], difficulty: "Hard" },
    { icon: "◎", name: "DP on Stocks", desc: "Track states: buy/sell/cooldown. Transition between states across days.", template: "int buy=-prices[0], sell=0, cool=0;\nfor(int i=1; i<n; i++) {\n    int nb = max(buy, cool-prices[i]);\n    int ns = buy + prices[i];\n    cool = max(cool, sell);\n    buy=nb; sell=ns;\n}", problems: [324, 325, 326, 327], difficulty: "Medium" }
  ],
  "Tries": [
    { icon: "T", name: "Trie Insert & Search", desc: "Character-by-character tree. Insert/search in O(L). Prefix matching.", template: "struct TrieNode {\n    TrieNode* ch[26] = {};\n    bool isEnd = false;\n};\nvoid insert(string& word) {\n    TrieNode* node = root;\n    for(char c : word) {\n        if(!node->ch[c-'a'])\n            node->ch[c-'a'] = new TrieNode();\n        node = node->ch[c-'a'];\n    }\n    node->isEnd = true;\n}", problems: [351, 352, 353], difficulty: "Medium" },
    { icon: "⊕", name: "XOR Trie — Maximum XOR", desc: "Insert numbers as 32-bit paths. Choose opposite bit for max XOR.", template: "void insert(int num) {\n    TrieNode* node = root;\n    for(int i=31; i>=0; i--) {\n        int bit = (num>>i)&1;\n        if(!node->ch[bit])\n            node->ch[bit] = new TrieNode();\n        node = node->ch[bit];\n    }\n}", problems: [354, 355, 356], difficulty: "Hard" }
  ],
  "Strings Hard": [
    { icon: "π", name: "KMP — Pattern Matching", desc: "Build LPS array. Match pattern in O(n+m) without backtracking text pointer.", template: "vector<int> buildLPS(string& pat) {\n    int n=pat.size();\n    vector<int> lps(n, 0);\n    int len=0, i=1;\n    while(i < n) {\n        if(pat[i]==pat[len]) lps[i++]=++len;\n        else {\n            if(len) len=lps[len-1];\n            else lps[i++]=0;\n        }\n    }\n    return lps;\n}", problems: [359, 360, 361], difficulty: "Hard" },
    { icon: "Z", name: "Z Algorithm", desc: "z[i] = longest substring from i matching prefix. O(n) pattern search.", template: "vector<int> zFunc(string& s) {\n    int n=s.size();\n    vector<int> z(n, 0);\n    int l=0, r=0;\n    for(int i=1; i<n; i++) {\n        if(i<r) z[i]=min(r-i, z[i-l]);\n        while(i+z[i]<n && s[z[i]]==s[i+z[i]])\n            z[i]++;\n        if(i+z[i]>r) { l=i; r=i+z[i]; }\n    }\n    return z;\n}", problems: [359], difficulty: "Hard" },
    { icon: "↻", name: "Palindrome Construction", desc: "Find longest palindromic prefix via KMP. Add minimum chars to make palindrome.", template: "string rev = s;\nreverse(rev.begin(), rev.end());\nstring temp = s + '$' + rev;\nvector<int> lps = buildLPS(temp);\nstring toAdd = s.substr(lps.back());\nreverse(toAdd.begin(), toAdd.end());\nreturn toAdd + s;", problems: [360, 361], difficulty: "Hard" }
  ]
};



const SUBJECTS = [
  {
    id: 'os', icon: 'OS', name: 'Operating Systems', nodes: [
      { title: 'Process Management', desc: 'Processes, threads, process states, PCB, context switching.', topics: ['Process vs Thread', 'Process States', 'PCB', 'Context Switching', 'IPC'], questions: ['Difference between process and thread?', 'What is a zombie process?', 'Explain context switching overhead.', 'What are different IPC mechanisms?', 'User-level vs Kernel-level threads?'] },
      { title: 'CPU Scheduling', desc: 'FCFS, SJF, Priority, Round Robin, MLFQ algorithms.', topics: ['FCFS', 'SJF', 'Round Robin', 'Priority', 'MLFQ'], questions: ['Preemptive vs non-preemptive?', 'What is starvation?', 'Calculate avg waiting time for RR.', 'What is convoy effect?', 'Explain MLFQ scheduling.'] },
      { title: 'Deadlocks', desc: 'Conditions, prevention, avoidance (Banker\'s), detection & recovery.', topics: ['4 Conditions', 'Prevention', 'Avoidance', 'Banker\'s Algo', 'Detection'], questions: ['4 necessary conditions for deadlock?', 'Explain Banker\'s algorithm.', 'Deadlock vs Starvation?', 'How does deadlock detection work?', 'Resource Allocation Graph?'] },
      { title: 'Memory Management', desc: 'Paging, segmentation, page tables, TLB, virtual memory.', topics: ['Paging', 'Segmentation', 'Page Tables', 'TLB', 'Fragmentation'], questions: ['Internal vs External fragmentation?', 'How does paging work?', 'What is a TLB?', 'Paging vs Segmentation?', 'Multi-level page tables — why?'] },
      { title: 'Virtual Memory', desc: 'Demand paging, page replacement (FIFO, LRU, Optimal), thrashing.', topics: ['Demand Paging', 'Page Fault', 'FIFO', 'LRU', 'Thrashing'], questions: ['What is demand paging?', 'Compare LRU, FIFO, Optimal.', 'What causes thrashing?', 'Belady\'s anomaly?', 'Working set model?'] },
      { title: 'File Systems', desc: 'File allocation methods, directory structures, disk scheduling.', topics: ['Contiguous', 'Linked', 'Indexed', 'I-nodes', 'RAID'], questions: ['Compare file allocation methods.', 'What are i-nodes?', 'Explain RAID 0,1,5.', 'Hard vs Soft link?', 'Journaling file systems?'] }
    ]
  },
  {
    id: 'dbms', icon: 'DB', name: 'DBMS', nodes: [
      { title: 'ER & Relational Model', desc: 'ER diagrams, relational algebra, keys, constraints.', topics: ['Entities', 'Relationships', 'Keys (PK/FK)', 'ER Diagrams', 'Relational Algebra'], questions: ['Superkey vs candidate key?', 'Types of relationships?', 'Convert ER to tables.', 'Referential integrity?', 'Selection, projection, join?'] },
      { title: 'SQL', desc: 'DDL, DML, joins, subqueries, aggregates, GROUP BY, HAVING.', topics: ['DDL/DML', 'JOIN types', 'Subqueries', 'Aggregation', 'GROUP BY'], questions: ['INNER vs LEFT vs RIGHT JOIN?', 'Correlated vs non-correlated subquery?', 'WHERE vs HAVING?', 'SQL: 2nd highest salary.', 'UNION vs UNION ALL?'] },
      { title: 'Normalization', desc: '1NF through BCNF, functional dependencies, decomposition.', topics: ['1NF', '2NF', '3NF', 'BCNF', 'Functional Dependencies'], questions: ['Explain normal forms with examples.', 'Functional dependencies?', 'Lossless decomposition?', 'Denormalization — when?', 'Anomalies in unnormalized tables?'] },
      { title: 'Transactions & Concurrency', desc: 'ACID properties, serializability, locking, isolation levels.', topics: ['ACID', 'Serializability', '2PL', 'Deadlock', 'Isolation Levels'], questions: ['Explain ACID.', 'What is serializability?', 'Two-Phase Locking?', 'Phantom reads?', 'Compare isolation levels.'] },
      { title: 'Indexing & Hashing', desc: 'B-trees, B+ trees, hashing, clustered vs non-clustered.', topics: ['B-Tree', 'B+ Tree', 'Hashing', 'Clustered Index', 'Dense/Sparse'], questions: ['B-Tree vs B+ Tree?', 'Clustered vs Non-clustered?', 'When to use indexing?', 'How does hashing work?', 'Why B+ Tree for DBs?'] }
    ]
  },
  {
    id: 'cn', icon: 'CN', name: 'Computer Networks', nodes: [
      { title: 'OSI & TCP/IP Model', desc: 'Layer architecture, protocols, encapsulation.', topics: ['7 Layers', 'TCP/IP Model', 'Encapsulation', 'PDUs', 'Protocols'], questions: ['OSI vs TCP/IP?', 'What happens at each layer?', 'What is encapsulation?', 'Routers vs Switches layer?', 'Why layers?'] },
      { title: 'Application Layer', desc: 'HTTP, HTTPS, DNS, SMTP, FTP.', topics: ['HTTP/HTTPS', 'DNS', 'SMTP', 'FTP', 'REST'], questions: ['How does DNS work?', 'HTTP vs HTTPS?', 'Persistent vs Non-persistent?', 'HTTP status codes?', 'SMTP email delivery?'] },
      { title: 'Transport Layer', desc: 'TCP vs UDP, 3-way handshake, flow & congestion control.', topics: ['TCP vs UDP', '3-Way Handshake', 'Flow Control', 'Congestion Control', 'Ports'], questions: ['TCP vs UDP — when?', '3-way handshake?', 'Sliding window?', 'Congestion control?', 'What is a socket?'] },
      { title: 'Network Layer', desc: 'IP addressing, subnetting, routing, NAT.', topics: ['IPv4/IPv6', 'Subnetting', 'CIDR', 'Routing', 'NAT'], questions: ['Classful vs Classless?', 'Subnetting how?', 'Distance-vector vs link-state?', 'What is NAT?', 'IPv4 vs IPv6?'] },
      { title: 'Data Link & Physical', desc: 'MAC addressing, ARP, error detection, Ethernet.', topics: ['MAC Address', 'ARP', 'CRC', 'Ethernet', 'Wi-Fi'], questions: ['How does ARP work?', 'CSMA/CD vs CSMA/CA?', 'MAC address?', 'CRC error detection?', 'Hub vs Switch vs Router?'] },
      { title: 'Network Security', desc: 'Encryption, SSL/TLS, firewalls, VPN.', topics: ['Symmetric/Asymmetric', 'SSL/TLS', 'Firewalls', 'VPN', 'Digital Signatures'], questions: ['Symmetric vs Asymmetric?', 'How does TLS work?', 'Digital certificate?', 'Network attacks?', 'How does VPN work?'] }
    ]
  },
  {
    id: 'oops', icon: 'OO', name: 'OOPs', nodes: [
      { title: 'Classes & Objects', desc: 'Blueprint vs instance, constructors, destructors, access modifiers.', topics: ['Class vs Object', 'Constructors', 'Destructors', 'this', 'Static'], questions: ['Class vs Object?', 'Types of constructors?', 'When is destructor called?', 'this pointer?', 'Static vs instance?'] },
      { title: 'Inheritance', desc: 'Single, multiple, multilevel, hierarchical — IS-A relationship.', topics: ['Single', 'Multiple', 'Multilevel', 'Hierarchical', 'Diamond'], questions: ['Types of inheritance?', 'Diamond problem?', 'Method overriding?', 'Inheritance vs Composition?', 'Protected vs Private?'] },
      { title: 'Polymorphism', desc: 'Compile-time (overloading) and runtime (overriding). Virtual functions.', topics: ['Compile-time', 'Runtime', 'Overloading', 'Operator Overloading', 'Virtual'], questions: ['Compile vs Runtime polymorphism?', 'Virtual functions?', 'Pure virtual & abstract?', 'vTable/vPtr?', 'Overloading vs Overriding?'] },
      { title: 'Abstraction & Encapsulation', desc: 'Hide complexity, bundle data with methods, access control.', topics: ['Abstract Classes', 'Interfaces', 'Data Hiding', 'Getters/Setters', 'Access Modifiers'], questions: ['Abstraction vs Encapsulation?', 'Abstract class vs Interface?', 'Why encapsulation?', 'Access modifiers?', 'Real-world example?'] },
      { title: 'SOLID Principles', desc: 'Five design principles for maintainable OOP code.', topics: ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'Interface Segregation', 'Dependency Inversion'], questions: ['Explain each SOLID principle.', 'SRP violation examples?', 'OCP in practice?', 'Liskov — what can go wrong?', 'DI with examples?'] }
    ]
  },
  {
    id: 'sd', icon: 'SD', name: 'System Design', nodes: [
      { title: 'Basics & Estimation', desc: 'Capacity estimation, latency numbers, back-of-envelope.', topics: ['Latency Numbers', 'QPS', 'Storage', 'Bandwidth', 'SLOs'], questions: ['How to estimate QPS?', 'Key latency numbers?', 'Storage for 1B users?', 'What are SLOs?', 'Back-of-envelope Twitter?'] },
      { title: 'Load Balancing', desc: 'Distribute traffic. L4 vs L7, algorithms, health checks.', topics: ['Round Robin', 'Weighted', 'Least Connections', 'L4 vs L7', 'Health Checks'], questions: ['What is a load balancer?', 'L4 vs L7?', 'LB algorithms?', 'Server failure?', 'Sticky sessions?'] },
      { title: 'Caching', desc: 'Reduce latency and DB load. Eviction, write policies, CDNs.', topics: ['Cache-aside', 'Write-through', 'Write-back', 'LRU', 'CDN'], questions: ['Cache-aside vs Write-through?', 'Cache invalidation?', 'LRU implementation?', 'When does caching hurt?', 'How does CDN work?'] },
      { title: 'Database Design', desc: 'SQL vs NoSQL, sharding, replication, CAP theorem.', topics: ['SQL vs NoSQL', 'Sharding', 'Replication', 'CAP', 'Consistent Hashing'], questions: ['SQL vs NoSQL — when?', 'CAP theorem?', 'Horizontal vs Vertical?', 'Sharding how?', 'Consistent hashing?'] },
      { title: 'Message Queues', desc: 'Async communication, decoupling. Kafka, RabbitMQ.', topics: ['Pub/Sub', 'Point-to-Point', 'Kafka', 'Event-Driven', 'Dead Letter Queue'], questions: ['Why message queues?', 'Kafka vs RabbitMQ?', 'At-least-once vs exactly-once?', 'Dead letter queue?', 'Event-driven benefits?'] },
      { title: 'Microservices', desc: 'Decompose into services. API Gateway, circuit breaker, saga.', topics: ['Monolith vs Microservices', 'API Gateway', 'Service Discovery', 'Circuit Breaker', 'Saga'], questions: ['Monolith vs Micro tradeoffs?', 'API Gateway?', 'Service discovery?', 'Circuit breaker?', 'Saga pattern?'] }
    ]
  }
];


const DEV_SUBJECTS = [
  {
    id: 'webd', icon: '🌐', name: 'Web Development Bootcamp', nodes: [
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
    id: 'ai', icon: '🤖', name: 'Full Stack AI & GenAI', nodes: [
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
    id: 'ml', icon: '🧠', name: 'ML to MLOps Professional', nodes: [
      { title: 'Math & Statistics for ML', desc: 'Linear algebra, probability, calculus — the foundations behind every ML algorithm.', topics: ['Linear Algebra', 'Probability', 'Statistics', 'Calculus', 'Distributions'], questions: ['What is a matrix multiplication?', 'Explain Bayes theorem.', 'What is gradient descent?', 'Mean vs Median vs Mode?', 'What is a probability distribution?'] },
      { title: 'Python for Data Science', desc: 'NumPy, Pandas, Matplotlib — manipulate and visualize data.', topics: ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'EDA'], questions: ['NumPy array vs Python list?', 'How to handle missing values in Pandas?', 'What is EDA?', 'Explain groupby().', 'How to plot a confusion matrix?'] },
      { title: 'Classical Machine Learning', desc: 'Supervised & unsupervised learning — regression, classification, clustering.', topics: ['Linear Regression', 'Logistic Regression', 'SVM', 'KMeans', 'Decision Trees'], questions: ['Bias-variance tradeoff?', 'Overfitting vs underfitting?', 'How does SVM work?', 'What is K-Means?', 'When to use Random Forest?'] },
      { title: 'Advanced ML & Ensemble Methods', desc: 'Boosting, bagging, feature engineering, cross-validation, hyperparameter tuning.', topics: ['XGBoost', 'Random Forest', 'Cross-Validation', 'Feature Engineering', 'GridSearchCV'], questions: ['Gradient boosting vs AdaBoost?', 'What is k-fold cross-validation?', 'How to do feature selection?', 'What is regularization?', 'L1 vs L2 regularization?'] },
      { title: 'Deep Learning Fundamentals', desc: 'Neural networks, backpropagation, CNNs, RNNs with PyTorch.', topics: ['Neural Networks', 'Backprop', 'CNN', 'RNN', 'PyTorch'], questions: ['How does backpropagation work?', 'What is a convolution?', 'RNN vs LSTM?', 'What is dropout?', 'Batch normalization?'] },
      { title: 'Computer Vision & NLP', desc: 'Image classification, object detection, text classification, transformers.', topics: ['ResNet', 'YOLO', 'BERT', 'Transformers', 'Transfer Learning'], questions: ['What is transfer learning?', 'How does BERT work?', 'Object detection vs classification?', 'What is attention in transformers?', 'Fine-tune a pre-trained model?'] },
      { title: 'MLOps Foundations', desc: 'Experiment tracking, model versioning, data pipelines with MLflow & DVC.', topics: ['MLflow', 'DVC', 'Experiment Tracking', 'Model Registry', 'Data Versioning'], questions: ['What is MLflow?', 'Why version data with DVC?', 'What is a model registry?', 'How to log experiments?', 'Reproducibility in ML?'] },
      { title: 'Model Deployment & Serving', desc: 'FastAPI, Docker, Kubernetes, cloud platforms — ship ML models to production.', topics: ['FastAPI', 'Docker', 'Kubernetes', 'AWS SageMaker', 'Model Serving'], questions: ['REST API for ML models?', 'Docker vs VM for ML?', 'What is Kubernetes?', 'Batch vs real-time inference?', 'How to handle model versioning in prod?'] },
      { title: 'Monitoring & Retraining Pipelines', desc: 'Data drift, model decay, automated retraining, CI/CD for ML.', topics: ['Data Drift', 'Model Monitoring', 'Evidently AI', 'Automated Retraining', 'CI/CD ML'], questions: ['What is data drift?', 'How to detect model degradation?', 'What is Evidently AI?', 'How to trigger retraining?', 'CI/CD for ML pipelines?'] },
      { title: 'Professional MLOps Projects', desc: 'End-to-end ML systems from training to production monitoring.', topics: ['End-to-End ML', 'Feature Store', 'A/B Testing', 'Shadow Deployment', 'Portfolio'], questions: ['What is a feature store?', 'A/B testing for ML models?', 'What is shadow deployment?', 'How to do canary releases?', 'ML system design interview?'], projects: ['End-to-end churn prediction pipeline with retraining', 'Real-time fraud detection with drift monitoring', 'Image classifier served via FastAPI + Docker', 'NLP sentiment API with MLflow tracking', 'Recommendation system with feature store'] }
    ]
  }
];


const TAG_TYPES = [
  { key: 'revisit', label: 'R', title: 'Revisit' },
  { key: 'tricky', label: '!', title: 'Tricky' },
  { key: 'key', label: 'K', title: 'Key Concept' },
  { key: 'important', label: 'I', title: 'Important' }
];


let solved = JSON.parse(localStorage.getItem('a2z_solved') || '{}');
let notes = JSON.parse(localStorage.getItem('a2z_notes') || '{}');
let tags = JSON.parse(localStorage.getItem('cv_tags') || '{}');
let currentFilter = 'all';
let currentSearch = '';
let currentTagFilter = null;

let streakData = JSON.parse(localStorage.getItem('cv_streak') || '{}');
if (!streakData.log) streakData.log = {};
if (!streakData.goal) streakData.goal = 3;
function saveStreak() { localStorage.setItem('cv_streak', JSON.stringify(streakData)); }

let subjectProgress = JSON.parse(localStorage.getItem('cv_subjects') || '{}');
function saveSubjectProgress() { localStorage.setItem('cv_subjects', JSON.stringify(subjectProgress)); }

let devSubjectProgress = JSON.parse(localStorage.getItem('cv_dev_subjects') || '{}');
function saveDevSubjectProgress() { localStorage.setItem('cv_dev_subjects', JSON.stringify(devSubjectProgress)); }


document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'revision') renderRevisionTab();
    if (btn.dataset.tab === 'companies') renderCompaniesTab();
    if (btn.dataset.tab === 'subjects') renderSubjectsTab();
    if (btn.dataset.tab === 'streak') renderStreakTab();
    if (btn.dataset.tab === 'planner') renderPlannerTab();
    if (btn.dataset.tab === 'devplanner') renderDevPlannerTab();
    if (btn.dataset.tab === 'cp') renderCPTab();
  });
});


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
  let html = '';
  Object.keys(grouped).forEach((sec, i) => {
    const problems = Object.values(grouped[sec]).flat();
    const total = problems.length;
    const done = problems.filter(p => solved[p.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    html += `<div class="section-nav-item${i === 0 ? ' active' : ''}" onclick="scrollToSection('sec-${i}',this)">
      <div><div class="section-nav-left"><span class="section-nav-icon"></span>${sec}</div>
      <div class="section-progress-bar"><div class="section-progress-fill" style="width:${pct}%"></div></div></div>
      <span class="section-progress-mini">${done}/${total}</span></div>`;
  });
  sb.innerHTML = html;
}

function renderContent(grouped) {
  const ct = document.getElementById('content');
  let html = '', idx = 1;
  Object.keys(grouped).forEach((sec, si) => {
    const problems = Object.values(grouped[sec]).flat();
    const total = problems.length;
    const done = problems.filter(p => solved[p.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    html += `<div class="section-block" id="sec-${si}">
      <div class="section-header" onclick="toggleSection(this)">
        <span class="section-icon"></span><span class="section-title">${sec}</span>
        <div class="section-meta"><span class="section-count">${total} problems</span>
        <span class="section-prog">${pct}%</span><span class="collapse-arrow">▼</span></div></div>`;
    Object.keys(grouped[sec]).forEach(sub => {
      html += `<div class="subsection-block"><div class="subsection-header">${sub}</div>`;
      grouped[sec][sub].forEach(p => {
        const isSolved = solved[p.id];
        const hasNote = notes[p.id];
        const pTags = tags[p.id] || [];
        let links = '';
        if (p.lc) links += `<a href="${p.lc}" target="_blank" class="link-btn link-lc">LC</a>`;
        if (p.gfg) links += `<a href="${p.gfg}" target="_blank" class="link-btn link-gfg">GFG</a>`;
        if (p.cf) links += `<a href="${p.cf}" target="_blank" class="link-btn link-cf">CF</a>`;
        const tagBtns = TAG_TYPES.map(t =>
          `<button class="tag-btn${pTags.includes(t.key) ? ' active' : ''}" data-tag="${t.key}" title="${t.title}" onclick="event.stopPropagation();toggleTag(${p.id},'${t.key}',this)">${t.label}</button>`
        ).join('');
        html += `<div class="problem-row${isSolved ? ' solved' : ''}${hasNote ? ' has-note' : ''}" data-id="${p.id}" data-diff="${p.difficulty.toLowerCase()}" data-name="${p.name.toLowerCase()}" data-tags="${pTags.join(',')}">
          <div class="check-btn" onclick="toggleSolved(${p.id},this)"></div>
          <span class="problem-num">${idx}</span>
          <span class="problem-name" onclick="openModal(${p.id})">${p.name}</span>
          <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
          <div class="links">${links}</div>
          ${tagBtns}
          <button class="code-btn" onclick="openModal(${p.id})">{ }</button>
          <button class="note-btn" onclick="toggleNote(${p.id})">N</button>
        </div>
        <div class="note-panel" id="note-${p.id}"><textarea class="note-area" placeholder="Your notes..." oninput="saveNote(${p.id},this.value)">${notes[p.id] || ''}</textarea></div>`;
        idx++;
      });
      html += '</div>';
    });
    html += '</div>';
  });
  ct.innerHTML = html;
}

function scrollToSection(id, el) {
  document.querySelectorAll('.section-nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function toggleSection(header) { header.parentElement.classList.toggle('collapsed'); }

function toggleSolved(id, el) {
  const probRow = el.closest('.problem-row');
  const ptRow = el.closest('.pt-item');
  
  if (solved[id]) { 
    delete solved[id]; 
    if (probRow) probRow.classList.remove('solved'); 
    if (ptRow) ptRow.classList.remove('done', 'solved'); 
  }
  else { 
    solved[id] = new Date().getTime(); 
    if (probRow) probRow.classList.add('solved'); 
    if (ptRow) ptRow.classList.add('done', 'solved'); 
  }
  
  localStorage.setItem('a2z_solved', JSON.stringify(solved));
  updateStats();
  logStreak();

  // Update planner progress dynamically if in planner view
  const metaEl = document.getElementById('ptMeta');
  if (metaEl && typeof plannerData !== 'undefined' && plannerData.qPerDay) {
    const solvedToday = getTodaySolvedCount();
    const phase = getPhaseLabel();
    metaEl.innerHTML = `
      <span>${solvedToday} / ${plannerData.qPerDay} done today</span>
      <span>~${plannerData.minPerQ} min each</span>
      <span>${phase.emoji} ${phase.name} Phase</span>
    `;
    renderPlannerProgress(true);
  }
}

function toggleTag(id, tagKey, el) {
  if (!tags[id]) tags[id] = [];
  const idx = tags[id].indexOf(tagKey);
  if (idx >= 0) { tags[id].splice(idx, 1); el.classList.remove('active'); }
  else { tags[id].push(tagKey); el.classList.add('active'); }
  if (tags[id].length === 0) delete tags[id];
  localStorage.setItem('cv_tags', JSON.stringify(tags));

  const row = el.closest('.problem-row');
  if (row) row.dataset.tags = (tags[id] || []).join(',');
}

function toggleNote(id) { document.getElementById('note-' + id)?.classList.toggle('open'); }

function saveNote(id, val) {
  const row = document.querySelector(`.problem-row[data-id="${id}"]`);
  if (val.trim()) { notes[id] = val; if (row) row.classList.add('has-note'); }
  else { delete notes[id]; if (row) row.classList.remove('has-note'); }
  localStorage.setItem('a2z_notes', JSON.stringify(notes));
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
  document.getElementById('ringCircle').style.strokeDashoffset = circ - (circ * pct / 100);
  document.getElementById('topProgress').style.width = pct + '%';
  renderSidebar(groupProblems());
}

function setFilter(f, btn) {
  currentFilter = f;
  currentTagFilter = null;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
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
  document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
  applyFilters();
}

function applyFilters() {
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
    const notePanel = document.getElementById('note-' + id);
    if (notePanel) notePanel.style.display = show ? '' : 'none';
  });
}

document.getElementById('searchInput').addEventListener('input', function () {
  currentSearch = this.value;
  applyFilters();
});


const problemsById = {};
PROBLEMS.forEach(p => problemsById[p.id] = p);

function openModal(id) {
  const p = problemsById[id];
  if (!p) return;
  document.getElementById('modalTitle').textContent = p.name;
  document.getElementById('modalSection').textContent = p.section + ' → ' + p.subsection;
  const diffEl = document.getElementById('modalDiff');
  diffEl.textContent = p.difficulty;
  diffEl.className = 'diff-badge diff-' + p.difficulty;
  let linksHTML = '';
  if (p.lc) linksHTML += `<a href="${p.lc}" target="_blank" class="link-btn link-lc">LeetCode</a>`;
  if (p.gfg) linksHTML += `<a href="${p.gfg}" target="_blank" class="link-btn link-gfg">GFG</a>`;
  if (p.cf) linksHTML += `<a href="${p.cf}" target="_blank" class="link-btn link-cf">Codeforces</a>`;
  document.getElementById('modalLinks').innerHTML = linksHTML || '<span style="color:var(--muted);font-size:12px">No external links</span>';
  document.getElementById('modalCode').textContent = p.code || '// No solution available.';
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(e) { if (e.target.id === 'modalOverlay') closeModalDirect(); }
function closeModalDirect() { document.getElementById('modalOverlay').classList.remove('open'); document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalDirect(); });

function resetAll() {
  if (confirm('Reset ALL progress? This cannot be undone.')) {
    solved = {}; tags = {};
    localStorage.setItem('a2z_solved', '{}');
    localStorage.setItem('cv_tags', '{}');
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
  document.getElementById('navStreakCount').textContent = current;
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
  document.getElementById('goalFill').style.width = Math.min(100, Math.round(todaySolved / goal * 100)) + '%';
  document.getElementById('goalText').textContent = todaySolved + ' / ' + goal;
  document.getElementById('goalInput').value = goal;
  renderCalendar();
  renderMilestones(current);
}

function renderCalendar() {
  const grid = document.getElementById('calGrid');
  let html = '';
  const today = new Date();
  for (let week = 12; week >= 0; week--) {
    for (let day = 0; day < 7; day++) {
      const d = new Date(today);
      d.setDate(d.getDate() - (week * 7 + (6 - day)));
      const dateStr = d.toISOString().split('T')[0];
      const isToday = dateStr === getToday();
      const val = streakData.log[dateStr];
      let level = '';
      if (val !== undefined) {
        const sortedDays = Object.keys(streakData.log).sort();
        const idx = sortedDays.indexOf(dateStr);
        const prevVal = idx > 0 ? streakData.log[sortedDays[idx - 1]] : 0;
        const daySolved = Math.max(0, val - prevVal);
        if (daySolved >= 10) level = 'level-4';
        else if (daySolved >= 5) level = 'level-3';
        else if (daySolved >= 2) level = 'level-2';
        else if (daySolved >= 1) level = 'level-1';
      }
      html += `<div class="cal-day ${level} ${isToday ? 'today' : ''}" title="${dateStr}"><span class="cal-tooltip">${dateStr}</span></div>`;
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
  grid.innerHTML = patterns.map(p =>
    `<div class="pattern-card" data-topic="${p.topic}" data-name="${p.name.replace(/"/g,'&quot;')}" onclick="openPatternDetailFromEl(this)">
      <div class="p-icon">${p.icon}</div><div class="p-name">${p.name}</div>
      <div class="p-desc">${p.desc}</div>
      <div class="p-tags"><span class="p-tag ${p.difficulty === 'Easy' ? 'easy' : p.difficulty === 'Medium' ? 'med' : 'hard'}">${p.difficulty}</span>
      <span class="p-tag" style="background:rgba(14,165,233,0.1);color:var(--accent2)">${p.topic}</span></div>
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
  detail.innerHTML = `
    <button class="pattern-back" onclick="closePatternDetail()">← Back to Patterns</button>
    <div class="pd-header"><div class="pd-icon">${pattern.icon}</div>
    <div class="pd-info"><h3>${pattern.name}</h3><p>${pattern.desc}</p></div></div>
    <div class="pd-template"><h4>Template / Pseudocode</h4><pre>${escapeHtml(pattern.template)}</pre></div>
    <div class="pd-problems-list"><h4>Related Problems (${rp.length})</h4>
    ${rp.map(p => `<div class="pd-problem-item" onclick="openModal(${p.id})">
      <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
      <span class="name">${p.name}</span>
      <span style="font-size:11px;color:var(--muted);font-family:var(--mono)">${p.section}</span></div>`).join('')}</div>`;
}

function closePatternDetail() {
  revisionDetailOpen = false;
  document.getElementById('topicSelector').style.display = '';
  document.getElementById('patternDetail').classList.remove('active');
  renderRevisionTab();
}

function escapeHtml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }


let currentSubject = 'os';

function renderSubjectsTab() {
  document.getElementById('subjectTabs').innerHTML = SUBJECTS.map(s =>
    `<div class="subject-tab ${s.id === currentSubject ? 'active' : ''}" onclick="selectSubject('${s.id}')">
      <div class="st-icon">${s.icon}</div><div class="st-name">${s.name}</div>
      <div class="st-prog">${getSubjectProgress(s.id)}%</div></div>`
  ).join('');
  renderRoadmap();
}

function selectSubject(id) { currentSubject = id; renderSubjectsTab(); }

function getSubjectProgress(sid) {
  const s = SUBJECTS.find(s => s.id === sid);
  if (!s) return 0;
  const done = s.nodes.filter((_, i) => subjectProgress[sid + '-' + i]).length;
  return s.nodes.length ? Math.round(done / s.nodes.length * 100) : 0;
}

function renderRoadmap() {
  const subject = SUBJECTS.find(s => s.id === currentSubject);
  if (!subject) return;
  document.getElementById('roadmapContainer').innerHTML = `<div class="roadmap-flow">${subject.nodes.map((node, i) => {
    const key = currentSubject + '-' + i;
    const completed = !!subjectProgress[key];
    const qKey = currentSubject + '-q-' + i;
    const qData = subjectProgress[qKey] || {};
    const isLast = i === subject.nodes.length - 1;
    return `<div class="roadmap-node">
      <div class="rm-marker"><div class="rm-dot ${completed ? 'completed' : ''}" onclick="toggleSubjectNode('${key}')" title="Mark complete"></div>
      ${!isLast ? `<div class="rm-line ${completed ? 'completed' : ''}"></div>` : ''}</div>
      <div class="rm-card ${completed ? 'completed' : ''}" onclick="toggleRoadmapQuestions(this)">
        <h4>${node.title} ${completed ? '<span style="color:var(--easy);font-size:12px">✓</span>' : ''}</h4>
        <p>${node.desc}</p>
        <div class="rm-topics">${node.topics.map(t => `<span class="rm-topic">${t}</span>`).join('')}</div>
        <div style="font-size:11px;color:var(--accent2);font-family:var(--mono)">▸ ${node.questions.length} Questions</div>
        <div class="rm-questions"><h5>Interview Questions</h5>
        ${node.questions.map((q, qi) => `<div class="rm-q-item">
          <div class="rm-q-check ${qData[qi] ? 'done' : ''}" onclick="event.stopPropagation();toggleSubjectQ('${currentSubject}',${i},${qi},this)"></div>
          <span>${q}</span></div>`).join('')}</div></div></div>`;
  }).join('')}</div>`;
}

function toggleRoadmapQuestions(card) { card.querySelector('.rm-questions')?.classList.toggle('open'); }

function toggleSubjectNode(key) {
  event.stopPropagation();
  subjectProgress[key] = !subjectProgress[key];
  saveSubjectProgress();
  renderSubjectsTab();
}

function toggleSubjectQ(sid, ni, qi, el) {
  const qKey = sid + '-q-' + ni;
  if (!subjectProgress[qKey]) subjectProgress[qKey] = {};
  subjectProgress[qKey][qi] = !subjectProgress[qKey][qi];
  el.classList.toggle('done');
  saveSubjectProgress();
}


let currentDevSubject = 'webd';

function renderDevPlannerTab() {
  document.getElementById('devSubjectTabs').innerHTML = DEV_SUBJECTS.map(s =>
    `<div class="subject-tab ${s.id === currentDevSubject ? 'active' : ''}" onclick="selectDevSubject('${s.id}')">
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
      <div class="rm-marker"><div class="rm-dot ${completed ? 'completed' : ''}" onclick="toggleDevSubjectNode('${key}')" title="Mark complete"></div>
      ${!isLast ? `<div class="rm-line ${completed ? 'completed' : ''}"></div>` : ''}</div>
      <div class="rm-card ${completed ? 'completed' : ''}" onclick="toggleDevRoadmapQuestions(this)">
        <h4>${node.title} ${completed ? '<span style="color:var(--easy);font-size:12px">✓</span>' : ''}</h4>
        <p>${node.desc}</p>
        <div class="rm-topics">${node.topics.map(t => `<span class="rm-topic">${t}</span>`).join('')}</div>
        <div class="rm-questions">
          <h5>Key Interview Questions</h5>
          ${node.questions.map((q, qi) => {
      const dqKey = qKey + '-' + qi;
      const qDone = !!qData[dqKey];
      return `<div class="rm-q-item">
              <div class="rm-q-check ${qDone ? 'done' : ''}" onclick="event.stopPropagation(); toggleDevSubjectQuestion('${qKey}', '${dqKey}', this)"></div>${escapeHtml(q)}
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

function toggleDevSubjectNode(key) {
  event.stopPropagation();
  devSubjectProgress[key] = !devSubjectProgress[key];
  saveDevSubjectProgress();
  renderDevRoadmap();
  renderDevPlannerTab();
}

function toggleDevSubjectQuestion(groupKey, qKey, el) {
  if (!devSubjectProgress[groupKey]) devSubjectProgress[groupKey] = {};
  devSubjectProgress[groupKey][qKey] = !devSubjectProgress[groupKey][qKey];
  el.classList.toggle('done');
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
    return `<div class="company-card" onclick="openCompanyDetail('${company.replace(/'/g, "\\'")}')">
      <div class="cc-name">${company}</div>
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

let companySolved = JSON.parse(localStorage.getItem('cv_company_solved') || '{}');

function toggleCompanySolved(company, pTitle, el) {
  if (!companySolved[company]) companySolved[company] = {};
  
  if (companySolved[company][pTitle]) {
    delete companySolved[company][pTitle];
    el.closest('.cd-prob-row').classList.remove('solved');
  } else {
    companySolved[company][pTitle] = new Date().getTime();
    el.closest('.cd-prob-row').classList.add('solved');
  }
  localStorage.setItem('cv_company_solved', JSON.stringify(companySolved));
  
  // Optional: Update stats or streak if needed, but per the request keeping it separated initially.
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

  const comEscaped = company.replace(/'/g, "\\'");

  detail.innerHTML = `
    <div class="cd-header">
      <h3>${company}</h3>
      <button class="cd-back" onclick="closeCompanyDetail()">← Back</button>
    </div>
    <div class="cd-stats">
      <span class="cd-stat">${probs.length} Total</span>
      <span class="cd-stat eC">${eC} Easy</span>
      <span class="cd-stat mC">${mC} Medium</span>
      <span class="cd-stat hC">${hC} Hard</span>
    </div>
    <div class="cd-problems-list">
      ${probs.map((p, i) => {
        const isSolved = companySolved[company] && companySolved[company][p.t];
        const titleEscaped = p.t.replace(/'/g, "\\'");
        return `<div class="cd-prob-row ${isSolved ? 'solved' : ''}">
          <div class="check-btn" onclick="toggleCompanySolved('${comEscaped}', '${titleEscaped}', this)"></div>
          <span class="cd-prob-num">${i + 1}</span>
          <span class="diff-badge diff-${p.d}">${p.d}</span>
          <a href="${p.l}" target="_blank" class="cd-prob-link">${p.t}</a>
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


function toggleTheme() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  localStorage.setItem('cv_theme', isLight ? 'light' : 'dark');
  document.getElementById('themeToggle').textContent = isLight ? '◑' : '◐';
}
(function initTheme() {
  const saved = localStorage.getItem('cv_theme');
  if (saved === 'light') {
    document.body.classList.add('light');
    document.getElementById('themeToggle').textContent = '◑';
  }
})();

// ═══ INIT ═══
if (localStorage.getItem('has_entered_dashboard') === 'true') {
  document.getElementById('landing-page').style.display = 'none';
  const dashboard = document.getElementById('app-dashboard');
  dashboard.style.display = 'block';
  dashboard.style.opacity = '1';
}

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


let plannerData = JSON.parse(localStorage.getItem('cv_planner') || '{}');
function savePlanner() { localStorage.setItem('cv_planner', JSON.stringify(plannerData)); }

// ═══ COMPANY-EXCLUSIVE PROBLEMS (not in main sheet) ═══
const _companyExclusiveProblems = (function () {
  if (typeof COMPANY_PROBLEMS === 'undefined') return [];
  // Build lookup of all sheet problem names + URLs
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

function getInterviewFrequency(problemName) {
  const key = problemName.toLowerCase().trim();
  return _interviewFreqMap[key] || 0;
}

// ═══ PRIORITY SCORING (Phase-based + Interview Frequency) ═══
function calculatePriority(problem) {
  let score = 0;
  const pTags = tags[problem.id] || [];

  // 1. INTERVIEW FREQUENCY (dominant factor — placement oriented)
  const freq = getInterviewFrequency(problem.name);
  score += freq * 10; // Each company adds 10 pts — most asked = top priority

  // 2. TAG-BASED PRIORITY (user-marked importance)
  if (pTags.includes('important')) score += 30;
  if (pTags.includes('key')) score += 25;
  if (pTags.includes('tricky')) score += 15;
  if (pTags.includes('revisit')) score += 10;

  // 3. DIFFICULTY SCORING — all difficulties always included
  // Base scores ensure Easy, Medium, Hard all appear in every phase
  if (problem.difficulty === 'Easy') score += 20;
  else if (problem.difficulty === 'Medium') score += 25;
  else score += 22; // Hard slightly below Medium base — but freq boosts them

  // 4. PHASE-BASED MILD BIAS (subtle shift, not a filter)
  const daysSinceStart = getDaysSinceStart();
  const totalDays = plannerData.days || 30;
  const progressRatio = Math.min(1, daysSinceStart / totalDays);

  if (progressRatio < 0.4) {
    // Core Concepts: slight boost to Easy for building confidence
    if (problem.difficulty === 'Easy') score += 8;
    else if (problem.difficulty === 'Medium') score += 4;
  } else if (progressRatio < 0.75) {
    // Interview Prep: slight boost to Medium (most common in interviews)
    if (problem.difficulty === 'Medium') score += 10;
    else if (problem.difficulty === 'Hard') score += 5;
  } else {
    // Placement Ready: slight boost to Hard (final push)
    if (problem.difficulty === 'Hard') score += 12;
    else if (problem.difficulty === 'Medium') score += 6;
  }

  // 5. SECTION ORDER — follow curriculum progression
  const sections = Object.keys(groupProblems());
  const secIdx = sections.indexOf(problem.section);
  if (progressRatio < 0.4) {
    score += Math.max(0, (sections.length - secIdx)) * 2;
  } else {
    score += Math.max(0, secIdx) * 1;
  }

  // 6. Bonus for having external links
  if (problem.lc) score += 3;
  if (problem.gfg) score += 2;

  return score;
}

function getPrioritizedQueue() {
  const unsolved = PROBLEMS.filter(p => !solved[p.id]);
  const sheetItems = unsolved.map(p => ({
    ...p,
    priorityScore: calculatePriority(p),
    interviewFreq: getInterviewFrequency(p.name)
  }));
  // Include company-exclusive problems not yet solved
  const coItems = _companyExclusiveProblems.filter(p => !solved[p.id]).map(p => {
    let score = p.interviewFreq * 10; // frequency-based
    if (p.difficulty === 'Easy') score += 15;
    else if (p.difficulty === 'Medium') score += 20;
    else score += 18;
    score += 5; // bonus for being company-exclusive
    return { ...p, priorityScore: score };
  });
  return [...sheetItems, ...coItems].sort((a, b) => b.priorityScore - a.priorityScore);
}

function getPriorityLabel(score) {
  if (score >= 80) return { text: 'CRITICAL', cls: 'critical' };
  if (score >= 45) return { text: 'HIGH', cls: 'high' };
  return { text: 'NORMAL', cls: 'normal' };
}

function getPhaseLabel() {
  const daysSinceStart = getDaysSinceStart();
  const totalDays = plannerData.days || 30;
  const ratio = Math.min(1, daysSinceStart / totalDays);
  if (ratio < 0.4) return { name: 'Core Concepts', emoji: '📚', desc: 'Placement fundamentals' };
  if (ratio < 0.75) return { name: 'Interview Prep', emoji: '🎯', desc: 'Frequently asked in interviews' };
  return { name: 'Placement Ready', emoji: '🚀', desc: 'Top company level problems' };
}

// ═══ PLANNER GOAL ═══
function savePlannerGoal() {
  const totalQ = Math.max(1, Math.min(500, parseInt(document.getElementById('plannerTotalQ').value) || 100));
  const days = Math.max(1, Math.min(365, parseInt(document.getElementById('plannerDays').value) || 30));
  const hours = Math.max(0.5, Math.min(16, parseFloat(document.getElementById('plannerHours').value) || 2));

  // Always reset start date when user saves a new goal
  plannerData.totalQ = totalQ;
  plannerData.days = days;
  plannerData.hoursPerDay = hours;
  plannerData.startDate = getToday();
  plannerData.qPerDay = Math.ceil(totalQ / days);

  // Estimate time per question based on hours
  const estimatedMinPerQ = Math.round((hours * 60) / plannerData.qPerDay);
  plannerData.minPerQ = estimatedMinPerQ;

  // Sync input fields to clamped values
  document.getElementById('plannerTotalQ').value = totalQ;
  document.getElementById('plannerDays').value = days;
  document.getElementById('plannerHours').value = hours;

  savePlanner();
  renderPlannerTab();
}

function resetPlannerGoal() {
  localStorage.removeItem('cv_planner');
  plannerData = {};
  document.getElementById('plannerTotalQ').value = 100;
  document.getElementById('plannerDays').value = 30;
  document.getElementById('plannerHours').value = 2;
  renderPlannerTab();
}

function getDaysSinceStart() {
  if (!plannerData.startDate) return 0;
  const start = new Date(plannerData.startDate);
  const now = new Date(getToday());
  return Math.floor((now - start) / 86400000);
}

// ═══ RENDER PLANNER TAB ═══
function renderPlannerTab() {
  // Only populate form with saved values on initial load, not after save
  if (plannerData.totalQ && !document.getElementById('plannerTotalQ')._userEdited) {
    document.getElementById('plannerTotalQ').value = plannerData.totalQ;
    document.getElementById('plannerDays').value = plannerData.days;
    document.getElementById('plannerHours').value = plannerData.hoursPerDay;
  }

  const hasGoal = plannerData.totalQ && plannerData.days;

  // Render summary
  renderPlannerSummary(hasGoal);

  // Render today's plan
  renderTodaysPlan(hasGoal);

  // Render progress
  renderPlannerProgress(hasGoal);

  // Render priority queue
  renderPriorityQueue(hasGoal);
}

function renderPlannerSummary(hasGoal) {
  const summary = document.getElementById('pgsSummary');
  if (!hasGoal) { summary.classList.remove('active'); return; }

  const qPerDay = plannerData.qPerDay;
  const minPerQ = plannerData.minPerQ;
  const totalDays = plannerData.days;
  const deadline = new Date(plannerData.startDate);
  deadline.setDate(deadline.getDate() + totalDays);
  const deadlineStr = deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const phase = getPhaseLabel();
  summary.innerHTML = `
    <div class="pgs-stat"><span class="pgs-stat-num">${qPerDay}</span><span class="pgs-stat-label">Questions/Day</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">${minPerQ}m</span><span class="pgs-stat-label">Per Question</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">${plannerData.hoursPerDay}h</span><span class="pgs-stat-label">Daily Hours</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">${phase.emoji} ${phase.name}</span><span class="pgs-stat-label">${phase.desc}</span></div>
    <div class="pgs-stat"><span class="pgs-stat-num">${deadlineStr}</span><span class="pgs-stat-label">Deadline</span></div>
  `;
  summary.classList.add('active');
}

function renderTodaysPlan(hasGoal) {
  const container = document.getElementById('plannerToday');
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const queue = getPrioritizedQueue();
  const qPerDay = plannerData.qPerDay;
  const todaysQuestions = queue.slice(0, qPerDay);

  const metaEl = document.getElementById('ptMeta');
  const solvedToday = getTodaySolvedCount();
  const phase = getPhaseLabel();
  metaEl.innerHTML = `
    <span>${solvedToday} / ${qPerDay} done today</span>
    <span>~${plannerData.minPerQ} min each</span>
    <span>${phase.emoji} ${phase.name} Phase</span>
  `;

  const listEl = document.getElementById('ptList');
  if (todaysQuestions.length === 0) {
    listEl.innerHTML = `<div class="pt-empty"><span>🎉</span>All questions solved! You're done!</div>`;
    return;
  }

  listEl.innerHTML = todaysQuestions.map((p, i) => {
    const isSolved = solved[p.id];
    const priority = getPriorityLabel(p.priorityScore);
    let links = '';
    if (p.lc) links += `<a href="${p.lc}" target="_blank" class="link-btn link-lc" onclick="event.stopPropagation()">LC</a>`;
    if (p.gfg) links += `<a href="${p.gfg}" target="_blank" class="link-btn link-gfg" onclick="event.stopPropagation()">GFG</a>`;

      const freqBadge = p.interviewFreq > 0 ? `<span class="pq-score" title="Asked by ${p.interviewFreq} companies">${p.interviewFreq}🏢</span>` : '';
    const isCoExcl = p._isCompanyExclusive;
    const clickAction = isCoExcl ? `window.open('${p.lc}','_blank')` : `openModal(${p.id})`;
    const solveAction = isCoExcl ? `event.stopPropagation(); toggleSolved('${p.id}', this)` : `event.stopPropagation(); toggleSolved(${p.id}, this)`;
    return `<div class="pt-item ${isSolved ? 'done' : ''}${isCoExcl ? ' co-exclusive' : ''}" onclick="${clickAction}">
      <div class="check-btn" onclick="${solveAction}"></div>
      <div class="pt-rank">${i + 1}</div>
      <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
      <span class="pt-name">${p.name}</span>
      <span class="pt-section">${p.section}</span>
      ${freqBadge}
      <div class="pt-links">${links}</div>
      <span class="pt-priority ${priority.cls}">${priority.text}</span>
    </div>`;
  }).join('');
}

function renderPlannerProgress(hasGoal) {
  const container = document.getElementById('plannerProgress');
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const daysSinceStart = getDaysSinceStart();
  const totalSolved = Object.keys(solved).length;
  const expected = Math.min(plannerData.totalQ, daysSinceStart * plannerData.qPerDay);
  const diff = totalSolved - expected;
  const daysLeft = Math.max(0, plannerData.days - daysSinceStart);
  const remainingQ = Math.max(0, plannerData.totalQ - totalSolved);
  const newQPerDay = daysLeft > 0 ? Math.ceil(remainingQ / daysLeft) : remainingQ;

  // Stats
  const statsEl = document.getElementById('ppStats');
  const diffClass = diff >= 0 ? (diff > 0 ? 'ahead' : 'on-track') : 'behind';
  const diffText = diff >= 0 ? `+${diff}` : `${diff}`;
  statsEl.innerHTML = `
    <div class="pp-stat-card"><span class="pp-stat-num on-track">${totalSolved}</span><span class="pp-stat-label">Total Solved</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num">${expected}</span><span class="pp-stat-label">Expected by Now</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num ${diffClass}">${diffText}</span><span class="pp-stat-label">vs Expected</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num">${daysLeft}</span><span class="pp-stat-label">Days Left</span></div>
    <div class="pp-stat-card"><span class="pp-stat-num">${newQPerDay}</span><span class="pp-stat-label">Adjusted Q/Day</span></div>
  `;

  // Progress bar
  const pct = plannerData.totalQ > 0 ? Math.min(100, Math.round(totalSolved / plannerData.totalQ * 100)) : 0;
  const expectedPct = plannerData.totalQ > 0 ? Math.min(100, Math.round(expected / plannerData.totalQ * 100)) : 0;

  document.getElementById('ppBarFill').style.width = pct + '%';
  document.getElementById('ppBarExpected').style.left = expectedPct + '%';
  document.getElementById('ppBarTotal').textContent = plannerData.totalQ;

  // Pace message
  const paceEl = document.getElementById('ppPace');
  let paceIcon, paceText, paceDetail;
  if (diff > 5) {
    paceIcon = '🚀'; paceText = 'Ahead of schedule!'; paceDetail = `You're ${diff} questions ahead. Keep it up!`;
  } else if (diff >= 0) {
    paceIcon = '✅'; paceText = 'On track!'; paceDetail = `You're right on pace. Solve ${newQPerDay} questions today.`;
  } else if (diff > -10) {
    paceIcon = '⚠️'; paceText = 'Slightly behind'; paceDetail = `You need to solve ${newQPerDay} questions/day to catch up.`;
  } else {
    paceIcon = '🔥'; paceText = 'Behind schedule'; paceDetail = `Increase your pace to ${newQPerDay} questions/day to meet your goal.`;
  }
  paceEl.innerHTML = `<span class="pace-icon">${paceIcon}</span><span class="pace-text">${paceText}</span><span class="pace-detail">${paceDetail}</span>`;
}

function renderPriorityQueue(hasGoal) {
  const container = document.getElementById('plannerQueue');
  if (!hasGoal) { container.classList.remove('active'); return; }

  container.classList.add('active');
  const queue = getPrioritizedQueue();

  const listEl = document.getElementById('pqList');
  if (queue.length === 0) {
    listEl.innerHTML = `<div class="pt-empty"><span>🏆</span>All questions solved!</div>`;
    return;
  }

  listEl.innerHTML = queue.map((p, i) => {
    const priority = getPriorityLabel(p.priorityScore);
    const freqLabel = p.interviewFreq > 0 ? `${p.interviewFreq}🏢` : '';
    const isCoExcl = p._isCompanyExclusive;
    const clickAction = isCoExcl ? `window.open('${p.lc}','_blank')` : `openModal(${p.id})`;
    return `<div class="pq-item${isCoExcl ? ' co-exclusive' : ''}" onclick="${clickAction}">
      <span class="pq-rank">${i + 1}</span>
      <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
      <span class="pq-name">${p.name}</span>
      <span class="pq-section">${p.section}</span>
      ${freqLabel ? `<span class="pq-score" title="Asked by ${p.interviewFreq} companies">${freqLabel}</span>` : ''}
      <span class="pq-score">${p.priorityScore}pts</span>
    </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════
// VISUAL ENHANCEMENTS — Reveal, Counters
// ═══════════════════════════════════════════════

// ═══ SCROLL REVEAL ═══
(function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-scale').forEach(el => {
    observer.observe(el);
  });

  // Re-observe when tabs switch (new content becomes visible)
  const _origSwitchTab = window.switchTab;
  if (typeof _origSwitchTab === 'function') {
    window.switchTab = function (tab) {
      _origSwitchTab(tab);
      setTimeout(() => {
        document.querySelectorAll('.reveal, .reveal-left, .reveal-scale').forEach(el => {
          observer.observe(el);
        });
      }, 100);
    };
  }
})();

// ═══ ANIMATED COUNTERS ═══
function animateCounter(el, target, duration = 800) {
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
let cpSolved = JSON.parse(localStorage.getItem('cv_cp_solved') || '{}');
let currentCPBand = '800';

function saveCPSolved() {
  localStorage.setItem('cv_cp_solved', JSON.stringify(cpSolved));
}

function toggleCPSolved(id, el) {
  if (cpSolved[id]) {
    delete cpSolved[id];
    el.closest('.cd-prob-row').classList.remove('solved');
  } else {
    cpSolved[id] = Date.now();
    el.closest('.cd-prob-row').classList.add('solved');
  }
  saveCPSolved();
  // Update band tab progress badge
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
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
      <span style="font-size:14px;color:var(--text);font-weight:500;">Overall Progress</span>
      <span style="font-size:13px;font-weight:700;color:var(--text);">${done} / ${total} <span style="color:var(--muted);font-weight:400;">solved</span></span>
    </div>
    <div style="height:6px;background:var(--border);border-radius:99px;overflow:hidden;">
      <div style="height:100%;width:${pct}%;background:var(--accent);border-radius:99px;transition:width 0.5s;"></div>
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
    <div class="cd-header" style="align-items: flex-end; margin-bottom: 20px;">
      <div>
        <h3 style="margin-bottom: 4px;">${label}</h3>
        <span id="cpLocalProgressText" style="font-size:13px;color:var(--muted);">${done} of ${probs.length} solved · ${pct}%</span>
      </div>
      <div style="width:160px; height:6px; background:var(--border); border-radius:99px; overflow:hidden; margin-bottom: 4px;">
        <div id="cpLocalProgressBar" style="height:100%; width:${pct}%; background:var(--accent); border-radius:99px; transition:width 0.4s;"></div>
      </div>
    </div>
    <div class="cd-problems-list">
      ${probs.map((p, i) => {
        const isSolved = !!cpSolved[p.id];
        const idEscaped = p.id.replace(/'/g, "\\'");
        return `<div class="cd-prob-row${isSolved ? ' solved' : ''}">
          <div class="check-btn" onclick="toggleCPSolved('${idEscaped}', this)"></div>
          <span class="cd-prob-num">${i + 1}</span>
          <a href="${p.l}" target="_blank" class="cd-prob-link">${p.t}</a>
          <a href="${p.l}" target="_blank" class="cp-cf-badge" title="Open on Codeforces">CF ↗</a>
        </div>`;
      }).join('')}
    </div>`;
}

function renderCPTab() {
  renderCPOverallProgress();
  renderCPBandTabs();
  renderCPProblemList();
}

// Auto-init if cp tab is already active on load
if (document.getElementById('tab-cp') && document.getElementById('tab-cp').classList.contains('active')) {
  renderCPTab();
}
