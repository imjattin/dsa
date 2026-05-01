// Permutations - O(n * n!) time, O(n) extra space
// Backtracking: track "used" indices, try each unused.

/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function permute(nums) {
    const result = [];
    const cur = [];
    const used = new Array(nums.length).fill(false);
    const backtrack = () => {
        if (cur.length === nums.length) {
            result.push([...cur]);
            return;
        }
        for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            cur.push(nums[i]);
            backtrack();
            cur.pop();
            used[i] = false;
        }
    };
    backtrack();
    return result;
}

module.exports = { permute };
