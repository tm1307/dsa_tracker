function createMinHeap() {
  const data = [];

  function siftUp(idx) {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (data[parent] <= data[i]) break;
      const tmp = data[parent];
      data[parent] = data[i];
      data[i] = tmp;
      i = parent;
    }
  }

  function siftDown(idx) {
    let i = idx;
    const len = data.length;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < len && data[left] < data[smallest]) smallest = left;
      if (right < len && data[right] < data[smallest]) smallest = right;
      if (smallest === i) break;
      const tmp = data[i];
      data[i] = data[smallest];
      data[smallest] = tmp;
      i = smallest;
    }
  }

  return {
    push(val) {
      data.push(val);
      siftUp(data.length - 1);
    },
    pop() {
      if (data.length === 0) return undefined;
      const top = data[0];
      const last = data.pop();
      if (data.length > 0) {
        data[0] = last;
        siftDown(0);
      }
      return top;
    },
    peek() {
      return data.length > 0 ? data[0] : undefined;
    },
    size() {
      return data.length;
    },
  };
}

function kSmallest(nums, k) {
  const heap = createMinHeap();
  for (const n of nums || []) heap.push(n);
  const out = [];
  const limit = Math.max(0, Math.min(k, heap.size()));
  for (let i = 0; i < limit; i += 1) {
    out.push(heap.pop());
  }
  return out;
}

function createUnionFind(n) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);
  let count = n;

  function find(x) {
    if (parent[x] !== x) {
      parent[x] = find(parent[x]);
    }
    return parent[x];
  }

  return {
    find,
    union(a, b) {
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) {
        parent[ra] = rb;
      } else if (rank[ra] > rank[rb]) {
        parent[rb] = ra;
      } else {
        parent[rb] = ra;
        rank[ra] += 1;
      }
      count -= 1;
      return true;
    },
    connected(a, b) {
      return find(a) === find(b);
    },
    components() {
      return count;
    },
  };
}

module.exports = { createMinHeap, kSmallest, createUnionFind };
