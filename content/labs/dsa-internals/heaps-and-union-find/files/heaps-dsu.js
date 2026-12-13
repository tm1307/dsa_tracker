function createMinHeap() {
  // TODO: implement push, pop, peek, size
  return { push: () => {}, pop: () => undefined, peek: () => undefined, size: () => 0 };
}

function kSmallest(nums, k) {
  // TODO: return k smallest elements in ascending order
  return [];
}

function createUnionFind(n) {
  // TODO: implement find, union, connected, components
  return {
    find: (x) => x,
    union: () => false,
    connected: () => false,
    components: () => n,
  };
}

module.exports = { createMinHeap, kSmallest, createUnionFind };
