// Maximum Subarray (Kadane's) - O(n) time, O(1) space
// f(i) = max(nums[i], f(i-1) + nums[i]). Answer = max f(i).

/**
 * @param {number[]} nums
 * @return {number}
 */
function maxSubArray(nums) {
    let best = nums[0];
    let running = nums[0];
    for (let i = 1; i < nums.length; i++) {
        running = Math.max(nums[i], running + nums[i]);
        if (running > best) best = running;
    }
    return best;
}

module.exports = { maxSubArray };
