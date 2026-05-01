// Two Sum — O(n) time, O(n) space
// Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
// Invariant: at the top of iteration i, `seen` = {nums[j]: j for j in [0, i)}.
// Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected hash insert.
// Library: Map (engine-defined hash table with real key identity, no string-coercion of numeric keys; O(1) avg).
// See: README.md · ../../notes/02_two_pointers.md · ../../../02_hashing/notes/01_how_hashing_works.md

/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {                   // lookup before insert — see README pitfall
            return [seen.get(complement), i];
        }
        seen.set(nums[i], i);
    }
    return [];                                        // unreachable on valid input
}

module.exports = { twoSum };
