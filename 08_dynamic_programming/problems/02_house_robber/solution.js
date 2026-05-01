// House Robber - O(n) time, O(1) space
// f(i) = max(f(i-1), f(i-2) + nums[i]). Roll to two variables.

/**
 * @param {number[]} nums
 * @return {number}
 */
function rob(nums) {
    let prev2 = 0, prev1 = 0;
    for (const x of nums) {
        const cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

module.exports = { rob };
