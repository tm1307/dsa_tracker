// ═══════════════════════════════════════════════
// CodeVault — Application Logic
// ═══════════════════════════════════════════════

// ═══ CONCEPT REVISION PATTERNS DATA ═══
const PATTERNS = {
  "Arrays": [
    {icon:"⊞",name:"Sliding Window",desc:"Maintain a window of elements, expand/shrink to find optimal subarray.",template:"int left = 0;\nfor(int right = 0; right < n; right++) {\n    // expand window: add arr[right]\n    while(condition_violated) {\n        // shrink: remove arr[left]\n        left++;\n    }\n    // update answer\n}",problems:[11,17],difficulty:"Medium"},
    {icon:"⟷",name:"Two Pointers",desc:"Use two pointers moving towards each other or same direction for O(n) solutions.",template:"sort(arr); // if needed\nint i = 0, j = n-1;\nwhile(i < j) {\n    int sum = arr[i] + arr[j];\n    if(sum == target) return {i,j};\n    else if(sum < target) i++;\n    else j--;\n}",problems:[13,28,29],difficulty:"Medium"},
    {icon:"Σ",name:"Prefix Sum / XOR",desc:"Precompute cumulative sums or XOR for O(1) range queries. Combine with hashmaps.",template:"unordered_map<int,int> mp;\nint prefix = 0;\nfor(int i = 0; i < n; i++) {\n    prefix += arr[i];\n    if(prefix == k) ans++;\n    if(mp.count(prefix - k)) ans += mp[prefix-k];\n    mp[prefix]++;\n}",problems:[17,30,31,38],difficulty:"Medium"},
    {icon:"↗",name:"Kadane's Algorithm",desc:"Find max subarray sum in O(n). Reset running sum when negative.",template:"int curr = 0, ans = INT_MIN;\nfor(int x : arr) {\n    curr += x;\n    ans = max(ans, curr);\n    if(curr < 0) curr = 0;\n}",problems:[16,37],difficulty:"Easy"},
    {icon:"≡",name:"Dutch National Flag",desc:"Three-way partitioning with three pointers. Sort 0s, 1s, 2s in one pass.",template:"int lo=0, mid=0, hi=n-1;\nwhile(mid <= hi) {\n    if(arr[mid]==0) swap(arr[lo++],arr[mid++]);\n    else if(arr[mid]==1) mid++;\n    else swap(arr[mid],arr[hi--]);\n}",problems:[14],difficulty:"Medium"},
    {icon:"✓",name:"Boyer-Moore Voting",desc:"Find majority element in O(n) time, O(1) space. Majority survives cancellations.",template:"int candidate = 0, votes = 0;\nfor(int x : arr) {\n    if(votes == 0) candidate = x;\n    votes += (x == candidate) ? 1 : -1;\n}",problems:[15,27],difficulty:"Easy"},
    {icon:"↻",name:"Array Reversal / Rotation",desc:"Three reverses can rotate by k positions in O(n) without extra space.",template:"k %= n;\nreverse(arr, 0, n-k-1);\nreverse(arr, n-k, n-1);\nreverse(arr, 0, n-1);",problems:[4,5,24],difficulty:"Easy"},
    {icon:"⊕",name:"Bit Manipulation (XOR)",desc:"XOR cancels duplicates — find unique element among pairs, or missing numbers.",template:"int xr = 0;\nfor(int x : arr) xr ^= x;\n// xr = unique element",problems:[9,12],difficulty:"Easy"},
    {icon:"⇅",name:"Merge Sort Applications",desc:"Count inversions/reverse pairs during merge step of merge sort.",template:"// During merge:\nif(left[i] > right[j]) {\n    count += left.size() - i;\n    merged.push(right[j++]);\n} else merged.push(left[i++]);",problems:[35,36],difficulty:"Hard"}
  ],
  "Binary Search": [
    {icon:"◎",name:"Standard Binary Search",desc:"Search sorted array by halving search space. O(log n) time.",template:"int lo=0, hi=n-1;\nwhile(lo <= hi) {\n    int mid = lo+(hi-lo)/2;\n    if(arr[mid]==target) return mid;\n    else if(arr[mid]<target) lo=mid+1;\n    else hi=mid-1;\n}\nreturn -1;",problems:[39,42],difficulty:"Easy"},
    {icon:"⤒",name:"Lower / Upper Bound",desc:"Find first element ≥ target or last ≤ target. Foundation for BS variants.",template:"int lo=0, hi=n-1, ans=n;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]>=target) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}",problems:[40,41,43,44,45],difficulty:"Easy"},
    {icon:"↻",name:"Rotated Array Search",desc:"One half is always sorted in a rotated array. Use that to decide direction.",template:"if(arr[lo]<=arr[mid]) {\n    if(arr[lo]<=target && target<=arr[mid]) hi=mid-1;\n    else lo=mid+1;\n} else { /* right half sorted */ }",problems:[47,48,49,51],difficulty:"Medium"},
    {icon:"◈",name:"Binary Search on Answer",desc:"When answer lies in range [lo,hi], binary search for min/max valid answer.",template:"int lo=min_ans, hi=max_ans, ans=-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    if(isPossible(mid)) {ans=mid; hi=mid-1;}\n    else lo=mid+1;\n}",problems:[57,58,59,60,62,63,64,65],difficulty:"Hard"},
    {icon:"△",name:"Peak Finding",desc:"Move towards the increasing side — a peak must exist there.",template:"int lo=0, hi=n-1;\nwhile(lo<hi) {\n    int mid=lo+(hi-lo)/2;\n    if(arr[mid]<arr[mid+1]) lo=mid+1;\n    else hi=mid;\n}\nreturn lo;",problems:[46,55],difficulty:"Medium"},
    {icon:"▦",name:"2D Matrix Search",desc:"Flatten sorted 2D matrix or use staircase search from top-right corner.",template:"int lo=0, hi=n*m-1;\nwhile(lo<=hi) {\n    int mid=lo+(hi-lo)/2;\n    int val=matrix[mid/m][mid%m];\n    // standard BS\n}",problems:[52,53,54,56],difficulty:"Medium"}
  ],
  "Strings": [
    {icon:"#",name:"Frequency Counting",desc:"Count character frequencies using hashmaps or arrays [26].",template:"unordered_map<char,int> freq;\nfor(char c : s) freq[c]++;\n// or int arr[26] = {0};",problems:[76,77],difficulty:"Easy"},
    {icon:"↻",name:"String Reversal / Rotation",desc:"s+s contains all rotations. Reverse words by reversing each word then the whole string.",template:"if(s.size()==t.size() && (s+s).find(t)!=npos)\n    return true;",problems:[71,75],difficulty:"Easy"},
    {icon:"{}",name:"HashMap on Strings",desc:"Map characters between strings for isomorphic checks or sliding window on substrings.",template:"unordered_map<char,char> mp1, mp2;\nfor(int i=0; i<n; i++) {\n    if(mp1[s[i]]!=t[i]) return false;\n    mp1[s[i]]=t[i]; mp2[t[i]]=s[i];\n}",problems:[74,81],difficulty:"Medium"},
    {icon:"[]",name:"Stack-Based Parsing",desc:"Stack/counter for bracket matching, nesting depth, expression parsing.",template:"int depth=0, maxD=0;\nfor(char c:s) {\n    if(c=='(') {depth++; maxD=max(maxD,depth);}\n    else if(c==')') depth--;\n}",problems:[70,78],difficulty:"Easy"}
  ]
};

// ═══ CORE SUBJECTS DATA ═══
const SUBJECTS = [
  {id:'os',icon:'OS',name:'Operating Systems',nodes:[
    {title:'Process Management',desc:'Processes, threads, process states, PCB, context switching.',topics:['Process vs Thread','Process States','PCB','Context Switching','IPC'],questions:['Difference between process and thread?','What is a zombie process?','Explain context switching overhead.','What are different IPC mechanisms?','User-level vs Kernel-level threads?']},
    {title:'CPU Scheduling',desc:'FCFS, SJF, Priority, Round Robin, MLFQ algorithms.',topics:['FCFS','SJF','Round Robin','Priority','MLFQ'],questions:['Preemptive vs non-preemptive?','What is starvation?','Calculate avg waiting time for RR.','What is convoy effect?','Explain MLFQ scheduling.']},
    {title:'Deadlocks',desc:'Conditions, prevention, avoidance (Banker\'s), detection & recovery.',topics:['4 Conditions','Prevention','Avoidance','Banker\'s Algo','Detection'],questions:['4 necessary conditions for deadlock?','Explain Banker\'s algorithm.','Deadlock vs Starvation?','How does deadlock detection work?','Resource Allocation Graph?']},
    {title:'Memory Management',desc:'Paging, segmentation, page tables, TLB, virtual memory.',topics:['Paging','Segmentation','Page Tables','TLB','Fragmentation'],questions:['Internal vs External fragmentation?','How does paging work?','What is a TLB?','Paging vs Segmentation?','Multi-level page tables — why?']},
    {title:'Virtual Memory',desc:'Demand paging, page replacement (FIFO, LRU, Optimal), thrashing.',topics:['Demand Paging','Page Fault','FIFO','LRU','Thrashing'],questions:['What is demand paging?','Compare LRU, FIFO, Optimal.','What causes thrashing?','Belady\'s anomaly?','Working set model?']},
    {title:'File Systems',desc:'File allocation methods, directory structures, disk scheduling.',topics:['Contiguous','Linked','Indexed','I-nodes','RAID'],questions:['Compare file allocation methods.','What are i-nodes?','Explain RAID 0,1,5.','Hard vs Soft link?','Journaling file systems?']}
  ]},
  {id:'dbms',icon:'DB',name:'DBMS',nodes:[
    {title:'ER & Relational Model',desc:'ER diagrams, relational algebra, keys, constraints.',topics:['Entities','Relationships','Keys (PK/FK)','ER Diagrams','Relational Algebra'],questions:['Superkey vs candidate key?','Types of relationships?','Convert ER to tables.','Referential integrity?','Selection, projection, join?']},
    {title:'SQL',desc:'DDL, DML, joins, subqueries, aggregates, GROUP BY, HAVING.',topics:['DDL/DML','JOIN types','Subqueries','Aggregation','GROUP BY'],questions:['INNER vs LEFT vs RIGHT JOIN?','Correlated vs non-correlated subquery?','WHERE vs HAVING?','SQL: 2nd highest salary.','UNION vs UNION ALL?']},
    {title:'Normalization',desc:'1NF through BCNF, functional dependencies, decomposition.',topics:['1NF','2NF','3NF','BCNF','Functional Dependencies'],questions:['Explain normal forms with examples.','Functional dependencies?','Lossless decomposition?','Denormalization — when?','Anomalies in unnormalized tables?']},
    {title:'Transactions & Concurrency',desc:'ACID properties, serializability, locking, isolation levels.',topics:['ACID','Serializability','2PL','Deadlock','Isolation Levels'],questions:['Explain ACID.','What is serializability?','Two-Phase Locking?','Phantom reads?','Compare isolation levels.']},
    {title:'Indexing & Hashing',desc:'B-trees, B+ trees, hashing, clustered vs non-clustered.',topics:['B-Tree','B+ Tree','Hashing','Clustered Index','Dense/Sparse'],questions:['B-Tree vs B+ Tree?','Clustered vs Non-clustered?','When to use indexing?','How does hashing work?','Why B+ Tree for DBs?']}
  ]},
  {id:'cn',icon:'CN',name:'Computer Networks',nodes:[
    {title:'OSI & TCP/IP Model',desc:'Layer architecture, protocols, encapsulation.',topics:['7 Layers','TCP/IP Model','Encapsulation','PDUs','Protocols'],questions:['OSI vs TCP/IP?','What happens at each layer?','What is encapsulation?','Routers vs Switches layer?','Why layers?']},
    {title:'Application Layer',desc:'HTTP, HTTPS, DNS, SMTP, FTP.',topics:['HTTP/HTTPS','DNS','SMTP','FTP','REST'],questions:['How does DNS work?','HTTP vs HTTPS?','Persistent vs Non-persistent?','HTTP status codes?','SMTP email delivery?']},
    {title:'Transport Layer',desc:'TCP vs UDP, 3-way handshake, flow & congestion control.',topics:['TCP vs UDP','3-Way Handshake','Flow Control','Congestion Control','Ports'],questions:['TCP vs UDP — when?','3-way handshake?','Sliding window?','Congestion control?','What is a socket?']},
    {title:'Network Layer',desc:'IP addressing, subnetting, routing, NAT.',topics:['IPv4/IPv6','Subnetting','CIDR','Routing','NAT'],questions:['Classful vs Classless?','Subnetting how?','Distance-vector vs link-state?','What is NAT?','IPv4 vs IPv6?']},
    {title:'Data Link & Physical',desc:'MAC addressing, ARP, error detection, Ethernet.',topics:['MAC Address','ARP','CRC','Ethernet','Wi-Fi'],questions:['How does ARP work?','CSMA/CD vs CSMA/CA?','MAC address?','CRC error detection?','Hub vs Switch vs Router?']},
    {title:'Network Security',desc:'Encryption, SSL/TLS, firewalls, VPN.',topics:['Symmetric/Asymmetric','SSL/TLS','Firewalls','VPN','Digital Signatures'],questions:['Symmetric vs Asymmetric?','How does TLS work?','Digital certificate?','Network attacks?','How does VPN work?']}
  ]},
  {id:'oops',icon:'OO',name:'OOPs',nodes:[
    {title:'Classes & Objects',desc:'Blueprint vs instance, constructors, destructors, access modifiers.',topics:['Class vs Object','Constructors','Destructors','this','Static'],questions:['Class vs Object?','Types of constructors?','When is destructor called?','this pointer?','Static vs instance?']},
    {title:'Inheritance',desc:'Single, multiple, multilevel, hierarchical — IS-A relationship.',topics:['Single','Multiple','Multilevel','Hierarchical','Diamond'],questions:['Types of inheritance?','Diamond problem?','Method overriding?','Inheritance vs Composition?','Protected vs Private?']},
    {title:'Polymorphism',desc:'Compile-time (overloading) and runtime (overriding). Virtual functions.',topics:['Compile-time','Runtime','Overloading','Operator Overloading','Virtual'],questions:['Compile vs Runtime polymorphism?','Virtual functions?','Pure virtual & abstract?','vTable/vPtr?','Overloading vs Overriding?']},
    {title:'Abstraction & Encapsulation',desc:'Hide complexity, bundle data with methods, access control.',topics:['Abstract Classes','Interfaces','Data Hiding','Getters/Setters','Access Modifiers'],questions:['Abstraction vs Encapsulation?','Abstract class vs Interface?','Why encapsulation?','Access modifiers?','Real-world example?']},
    {title:'SOLID Principles',desc:'Five design principles for maintainable OOP code.',topics:['Single Responsibility','Open/Closed','Liskov Substitution','Interface Segregation','Dependency Inversion'],questions:['Explain each SOLID principle.','SRP violation examples?','OCP in practice?','Liskov — what can go wrong?','DI with examples?']}
  ]},
  {id:'sd',icon:'SD',name:'System Design',nodes:[
    {title:'Basics & Estimation',desc:'Capacity estimation, latency numbers, back-of-envelope.',topics:['Latency Numbers','QPS','Storage','Bandwidth','SLOs'],questions:['How to estimate QPS?','Key latency numbers?','Storage for 1B users?','What are SLOs?','Back-of-envelope Twitter?']},
    {title:'Load Balancing',desc:'Distribute traffic. L4 vs L7, algorithms, health checks.',topics:['Round Robin','Weighted','Least Connections','L4 vs L7','Health Checks'],questions:['What is a load balancer?','L4 vs L7?','LB algorithms?','Server failure?','Sticky sessions?']},
    {title:'Caching',desc:'Reduce latency and DB load. Eviction, write policies, CDNs.',topics:['Cache-aside','Write-through','Write-back','LRU','CDN'],questions:['Cache-aside vs Write-through?','Cache invalidation?','LRU implementation?','When does caching hurt?','How does CDN work?']},
    {title:'Database Design',desc:'SQL vs NoSQL, sharding, replication, CAP theorem.',topics:['SQL vs NoSQL','Sharding','Replication','CAP','Consistent Hashing'],questions:['SQL vs NoSQL — when?','CAP theorem?','Horizontal vs Vertical?','Sharding how?','Consistent hashing?']},
    {title:'Message Queues',desc:'Async communication, decoupling. Kafka, RabbitMQ.',topics:['Pub/Sub','Point-to-Point','Kafka','Event-Driven','Dead Letter Queue'],questions:['Why message queues?','Kafka vs RabbitMQ?','At-least-once vs exactly-once?','Dead letter queue?','Event-driven benefits?']},
    {title:'Microservices',desc:'Decompose into services. API Gateway, circuit breaker, saga.',topics:['Monolith vs Microservices','API Gateway','Service Discovery','Circuit Breaker','Saga'],questions:['Monolith vs Micro tradeoffs?','API Gateway?','Service discovery?','Circuit breaker?','Saga pattern?']}
  ]}
];

// ═══ TAG DEFINITIONS ═══
const TAG_TYPES = [
  { key: 'revisit', label: 'R', title: 'Revisit' },
  { key: 'tricky', label: '!', title: 'Tricky' },
  { key: 'key', label: 'K', title: 'Key Concept' },
  { key: 'important', label: 'I', title: 'Important' }
];

// ═══════════════════════════════════════════════
// STATE & STORAGE
// ═══════════════════════════════════════════════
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

// ═══════════════════════════════════════════════
// TAB SWITCHING
// ═══════════════════════════════════════════════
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
  });
});

// ═══════════════════════════════════════════════
// DSA TRACKER
// ═══════════════════════════════════════════════
// Section icons are now CSS-styled dots, no emojis needed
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
    html += `<div class="section-nav-item${i===0?' active':''}" onclick="scrollToSection('sec-${i}',this)">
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
          `<button class="tag-btn${pTags.includes(t.key)?' active':''}" data-tag="${t.key}" title="${t.title}" onclick="event.stopPropagation();toggleTag(${p.id},'${t.key}',this)">${t.label}</button>`
        ).join('');
        html += `<div class="problem-row${isSolved?' solved':''}${hasNote?' has-note':''}" data-id="${p.id}" data-diff="${p.difficulty.toLowerCase()}" data-name="${p.name.toLowerCase()}" data-tags="${pTags.join(',')}">
          <div class="check-btn" onclick="toggleSolved(${p.id},this)"></div>
          <span class="problem-num">${idx}</span>
          <span class="problem-name" onclick="openModal(${p.id})">${p.name}</span>
          <span class="diff-badge diff-${p.difficulty}">${p.difficulty}</span>
          <div class="links">${links}</div>
          ${tagBtns}
          <button class="code-btn" onclick="openModal(${p.id})">{ }</button>
          <button class="note-btn" onclick="toggleNote(${p.id})">N</button>
        </div>
        <div class="note-panel" id="note-${p.id}"><textarea class="note-area" placeholder="Your notes..." oninput="saveNote(${p.id},this.value)">${notes[p.id]||''}</textarea></div>`;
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
  document.getElementById(id)?.scrollIntoView({ behavior:'smooth', block:'start' });
}

function toggleSection(header) { header.parentElement.classList.toggle('collapsed'); }

function toggleSolved(id, el) {
  const row = el.closest('.problem-row');
  if (solved[id]) { delete solved[id]; row.classList.remove('solved'); }
  else { solved[id] = true; row.classList.add('solved'); }
  localStorage.setItem('a2z_solved', JSON.stringify(solved));
  updateStats();
  logStreak();
}

function toggleTag(id, tagKey, el) {
  if (!tags[id]) tags[id] = [];
  const idx = tags[id].indexOf(tagKey);
  if (idx >= 0) { tags[id].splice(idx, 1); el.classList.remove('active'); }
  else { tags[id].push(tagKey); el.classList.add('active'); }
  if (tags[id].length === 0) delete tags[id];
  localStorage.setItem('cv_tags', JSON.stringify(tags));
  // Update data-tags attribute
  const row = el.closest('.problem-row');
  if (row) row.dataset.tags = (tags[id] || []).join(',');
}

function toggleNote(id) { document.getElementById('note-'+id)?.classList.toggle('open'); }

function saveNote(id, val) {
  const row = document.querySelector(`.problem-row[data-id="${id}"]`);
  if (val.trim()) { notes[id] = val; if(row) row.classList.add('has-note'); }
  else { delete notes[id]; if(row) row.classList.remove('has-note'); }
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

document.getElementById('searchInput').addEventListener('input', function() {
  currentSearch = this.value;
  applyFilters();
});

// Modal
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

// ═══════════════════════════════════════════════
// STREAK SYSTEM
// ═══════════════════════════════════════════════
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
    const diff = (new Date(allDays[i]) - new Date(allDays[i-1])) / 86400000;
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
        const prevVal = idx > 0 ? streakData.log[sortedDays[idx-1]] : 0;
        const daySolved = Math.max(0, val - prevVal);
        if (daySolved >= 10) level = 'level-4';
        else if (daySolved >= 5) level = 'level-3';
        else if (daySolved >= 2) level = 'level-2';
        else if (daySolved >= 1) level = 'level-1';
      }
      html += `<div class="cal-day ${level} ${isToday?'today':''}" title="${dateStr}"><span class="cal-tooltip">${dateStr}</span></div>`;
    }
  }
  grid.innerHTML = html;
}

function renderMilestones(cs) {
  const ms = [{d:7,i:'7',l:'1 Week'},{d:14,i:'14',l:'2 Weeks'},{d:30,i:'30',l:'1 Month'},{d:60,i:'60',l:'2 Months'},{d:100,i:'100',l:'100 Days'},{d:200,i:'200',l:'200 Days'},{d:365,i:'365',l:'1 Year'}];
  document.getElementById('milestonesGrid').innerHTML = ms.map(m =>
    `<div class="milestone ${cs>=m.d?'achieved':''}"><div class="ms-icon">${m.i}</div><div class="ms-days">${m.d}d</div><div class="ms-label">${m.l}</div></div>`
  ).join('');
}

document.getElementById('goalInput').addEventListener('change', function() {
  streakData.goal = Math.max(1, Math.min(50, parseInt(this.value) || 3));
  saveStreak();
  renderStreakTab();
});

// ═══════════════════════════════════════════════
// CONCEPT REVISION
// ═══════════════════════════════════════════════
let currentRevisionTopic = 'All';
let revisionDetailOpen = false;

function renderRevisionTab() {
  if (revisionDetailOpen) return;
  const topics = ['All', ...Object.keys(PATTERNS)];
  document.getElementById('topicSelector').innerHTML = topics.map(t =>
    `<button class="topic-chip ${t===currentRevisionTopic?'active':''}" onclick="selectRevisionTopic('${t}')">${t}</button>`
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
    `<div class="pattern-card" onclick="openPatternDetail('${p.topic}','${p.name}')">
      <div class="p-icon">${p.icon}</div><div class="p-name">${p.name}</div>
      <div class="p-desc">${p.desc}</div>
      <div class="p-tags"><span class="p-tag ${p.difficulty==='Easy'?'easy':p.difficulty==='Medium'?'med':'hard'}">${p.difficulty}</span>
      <span class="p-tag" style="background:rgba(14,165,233,0.1);color:var(--accent2)">${p.topic}</span></div>
      <div class="p-problems">${p.problems.length} related problem${p.problems.length!==1?'s':''}</div></div>`
  ).join('');
}

function selectRevisionTopic(topic) { currentRevisionTopic = topic; revisionDetailOpen = false; renderRevisionTab(); }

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

function escapeHtml(t) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// ═══════════════════════════════════════════════
// CORE SUBJECTS
// ═══════════════════════════════════════════════
let currentSubject = 'os';

function renderSubjectsTab() {
  document.getElementById('subjectTabs').innerHTML = SUBJECTS.map(s =>
    `<div class="subject-tab ${s.id===currentSubject?'active':''}" onclick="selectSubject('${s.id}')">
      <div class="st-icon">${s.icon}</div><div class="st-name">${s.name}</div>
      <div class="st-prog">${getSubjectProgress(s.id)}%</div></div>`
  ).join('');
  renderRoadmap();
}

function selectSubject(id) { currentSubject = id; renderSubjectsTab(); }

function getSubjectProgress(sid) {
  const s = SUBJECTS.find(s => s.id === sid);
  if (!s) return 0;
  const done = s.nodes.filter((_, i) => subjectProgress[sid+'-'+i]).length;
  return s.nodes.length ? Math.round(done / s.nodes.length * 100) : 0;
}

function renderRoadmap() {
  const subject = SUBJECTS.find(s => s.id === currentSubject);
  if (!subject) return;
  document.getElementById('roadmapContainer').innerHTML = `<div class="roadmap-flow">${subject.nodes.map((node, i) => {
    const key = currentSubject+'-'+i;
    const completed = !!subjectProgress[key];
    const qKey = currentSubject+'-q-'+i;
    const qData = subjectProgress[qKey] || {};
    const isLast = i === subject.nodes.length - 1;
    return `<div class="roadmap-node">
      <div class="rm-marker"><div class="rm-dot ${completed?'completed':''}" onclick="toggleSubjectNode('${key}')" title="Mark complete"></div>
      ${!isLast?`<div class="rm-line ${completed?'completed':''}"></div>`:''}</div>
      <div class="rm-card ${completed?'completed':''}" onclick="toggleRoadmapQuestions(this)">
        <h4>${node.title} ${completed?'<span style="color:var(--easy);font-size:12px">✓</span>':''}</h4>
        <p>${node.desc}</p>
        <div class="rm-topics">${node.topics.map(t => `<span class="rm-topic">${t}</span>`).join('')}</div>
        <div style="font-size:11px;color:var(--accent2);font-family:var(--mono)">▸ ${node.questions.length} Questions</div>
        <div class="rm-questions"><h5>Interview Questions</h5>
        ${node.questions.map((q, qi) => `<div class="rm-q-item">
          <div class="rm-q-check ${qData[qi]?'done':''}" onclick="event.stopPropagation();toggleSubjectQ('${currentSubject}',${i},${qi},this)"></div>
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
  const qKey = sid+'-q-'+ni;
  if (!subjectProgress[qKey]) subjectProgress[qKey] = {};
  subjectProgress[qKey][qi] = !subjectProgress[qKey][qi];
  el.classList.toggle('done');
  saveSubjectProgress();
}

// ═══════════════════════════════════════════════
// COMPANY QUESTIONS
// ═══════════════════════════════════════════════
let currentCompanyGroup = 'All';
let currentCompany = null;
let companySearchTerm = '';

function renderCompaniesTab() {
  if (currentCompany) return; // don't re-render if detail is open
  // Group tabs
  const groups = ['All', ...Object.keys(COMPANY_GROUPS)];
  document.getElementById('companyGroupTabs').innerHTML = groups.map(g =>
    `<button class="company-group-tab ${g===currentCompanyGroup?'active':''}" onclick="selectCompanyGroup('${g}')">${g}</button>`
  ).join('');

  // Get companies for current group
  let companies;
  if (currentCompanyGroup === 'All') {
    companies = Object.keys(COMPANY_PROBLEMS).sort();
  } else {
    companies = (COMPANY_GROUPS[currentCompanyGroup] || []).filter(c => COMPANY_PROBLEMS[c]);
  }

  // Filter by search
  const search = companySearchTerm.toLowerCase();
  const filtered = search ? companies.filter(c => c.toLowerCase().includes(search)) : companies;

  // Render cards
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

document.getElementById('companySearchInput').addEventListener('input', function() {
  companySearchTerm = this.value;
  if (!currentCompany) renderCompaniesTab();
});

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
      ${probs.map((p, i) => `<div class="cd-prob-row">
        <span class="cd-prob-num">${i+1}</span>
        <span class="diff-badge diff-${p.d}">${p.d}</span>
        <a href="${p.l}" target="_blank" class="cd-prob-link">${p.t}</a>
      </div>`).join('')}
    </div>`;
}

function closeCompanyDetail() {
  currentCompany = null;
  document.getElementById('companyGroupTabs').style.display = '';
  document.querySelector('.company-search-row').style.display = '';
  document.getElementById('companyDetail').classList.remove('active');
  renderCompaniesTab();
}

// ═══════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════
// ═══ THEME TOGGLE ═══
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
const grouped = groupProblems();
renderSidebar(grouped);
renderContent(grouped);
updateStats();
logStreak();
updateStreakBadge();

