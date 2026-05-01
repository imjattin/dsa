// 3Sum — O(n^2) time, O(1) extra space (excluding output)
// Approach: sort, then for each i, two-pointer the suffix for sum = -nums[i]; skip duplicates.
// Invariant: outer — every triplet with first-value in nums[0..i) has been considered.
//            inner — answer (if any for current target) is in nums[left..right] (sorted).
// Why O(n^2): O(n log n) sort + n outer iterations × O(n) inner two-pointer.
// Library: Array.sort with numeric comparator (V8 Timsort; O(n log n)). Default sort is LEXICOGRAPHIC — must pass (a,b)=>a-b.
// See: README.md · ../../notes/02_two_pointers.md

/**
 * @param {number[]} nums
 * @return {number[][]}
 */
function threeSum(nums) {
    nums.sort((a, b) => a - b);                             // numeric, not lexicographic
    const result = [];
    const n = nums.length;

    for (let i = 0; i < n - 2; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] === nums[i - 1]) continue;     // skip value-duplicate first

        let left = i + 1, right = n - 1;
        const target = -nums[i];
        while (left < right) {
            const sum = nums[left] + nums[right];
            if (sum === target) {
                result.push([nums[i], nums[left], nums[right]]);
                while (left < right && nums[left] === nums[left + 1]) left++;
                while (left < right && nums[right] === nums[right - 1]) right--;
                left++;
                right--;
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
    }
    return result;
}

module.exports = { threeSum };
