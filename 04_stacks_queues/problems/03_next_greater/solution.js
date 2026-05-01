// Next Greater Element II (Circular) - O(n) time, O(n) space
// Iterate 2n times with i % n. Push only during the first pass.

/**
 * @param {number[]} nums
 * @return {number[]}
 */
function nextGreaterElements(nums) {
    const n = nums.length;
    const res = new Array(n).fill(-1);
    const stack = [];
    for (let i = 0; i < 2 * n; i++) {
        const idx = i % n;
        while (stack.length && nums[stack[stack.length - 1]] < nums[idx]) {
            res[stack.pop()] = nums[idx];
        }
        if (i < n) stack.push(idx);
    }
    return res;
}

module.exports = { nextGreaterElements };
