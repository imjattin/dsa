// Subsets - O(2^n * n) time, O(n) recursion + output
// Backtracking with `start` index to avoid duplicates.

/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function subsets(nums) {
    const result = [];
    const cur = [];
    const backtrack = (start) => {
        result.push([...cur]);              // snapshot
        for (let i = start; i < nums.length; i++) {
            cur.push(nums[i]);
            backtrack(i + 1);
            cur.pop();
        }
    };
    backtrack(0);
    return result;
}

module.exports = { subsets };
