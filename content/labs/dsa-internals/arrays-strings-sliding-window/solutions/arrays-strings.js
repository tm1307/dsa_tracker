function longestUniqueSubstring(s) {
  const str = String(s || '');
  const lastSeen = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < str.length; right += 1) {
    const ch = str[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    const winLen = right - left + 1;
    if (winLen > best) best = winLen;
  }
  return best;
}

function twoSumSorted(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left += 1;
    else right -= 1;
  }
  return null;
}

function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i += 1) {
    out[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i -= 1) {
    out[i] *= suffix;
    suffix *= nums[i];
  }
  return out;
}

module.exports = { longestUniqueSubstring, twoSumSorted, productExceptSelf };
