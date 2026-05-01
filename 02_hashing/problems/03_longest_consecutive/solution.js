// Longest Consecutive Sequence - O(n) time, O(n) space
// Use a set; only start counting at sequence-starts (v with v-1 not in set).

/**
 * @param {number[]} nums
 * @return {number}
 */
function longestConsecutive(nums) {
    const s = new Set(nums);
    let best = 0;
    for (const v of s) {
        if (s.has(v - 1)) continue;             // not a sequence-start
        let length = 1, cur = v;
        while (s.has(cur + 1)) {
            cur++;
            length++;
        }
        if (length > best) best = length;
    }
    return best;
}

module.exports = { longestConsecutive };
