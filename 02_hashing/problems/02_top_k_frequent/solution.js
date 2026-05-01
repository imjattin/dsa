// Top K Frequent Elements - O(n) time, O(n) space using bucket sort
// Frequencies are bounded by n, so we can index buckets directly.

/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number[]}
 */
function topKFrequent(nums, k) {
    const freq = new Map();
    for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);

    const buckets = Array.from({ length: nums.length + 1 }, () => []);
    for (const [val, f] of freq) buckets[f].push(val);

    const result = [];
    for (let f = buckets.length - 1; f >= 1 && result.length < k; f--) {
        for (const val of buckets[f]) {
            result.push(val);
            if (result.length === k) return result;
        }
    }
    return result;
}

module.exports = { topKFrequent };
