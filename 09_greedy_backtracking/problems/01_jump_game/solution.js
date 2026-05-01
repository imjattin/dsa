// Jump Game - O(n) time, O(1) space
// Greedy: track farthest reachable. If i passes farthest, we're stuck.

/**
 * @param {number[]} nums
 * @return {boolean}
 */
function canJump(nums) {
    let farthest = 0;
    for (let i = 0; i < nums.length; i++) {
        if (i > farthest) return false;
        farthest = Math.max(farthest, i + nums[i]);
    }
    return true;
}

module.exports = { canJump };
