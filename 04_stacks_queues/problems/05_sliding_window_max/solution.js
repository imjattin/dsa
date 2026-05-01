// Sliding Window Maximum - O(n) time, O(k) space
// Monotonic decreasing deque (here just an array used as deque) of indices.

/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number[]}
 */
function maxSlidingWindow(nums, k) {
    const dq = [];                                          // indices, values decreasing
    const result = [];
    let head = 0;                                           // virtual front (avoid shift())
    for (let i = 0; i < nums.length; i++) {
        if (head < dq.length && dq[head] <= i - k) head++;
        while (head < dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
        dq.push(i);
        if (i >= k - 1) result.push(nums[dq[head]]);
    }
    return result;
}

module.exports = { maxSlidingWindow };
