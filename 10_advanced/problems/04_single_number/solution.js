// Single Number - O(n) time, O(1) space
// XOR everything; pairs cancel, the unique survives.

/**
 * @param {number[]} nums
 * @return {number}
 */
function singleNumber(nums) {
    let result = 0;
    for (const x of nums) result ^= x;
    return result;
}

module.exports = { singleNumber };
