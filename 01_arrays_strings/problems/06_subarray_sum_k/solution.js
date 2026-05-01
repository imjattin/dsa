// Subarray Sum Equals K — O(n) time, O(n) space
// Approach: prefix sums + hash; for each running prefix s, count earlier prefixes equal to s−k.
// Invariant: count[v] = #{l ∈ [0, r] : P[l] = v} at the top of iteration r.
// Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected insert.
// Library: Map (engine-defined hash table; O(1) avg). JS Number is safe to 2^53 — fine for this problem.
// See: README.md · ../../notes/04_prefix_sums.md · ../../../02_hashing/notes/01_how_hashing_works.md

/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */
function subarraySum(nums, k) {
    const count = new Map();
    count.set(0, 1);                                   // seed: empty-prefix sum = 0, occurs once
    let s = 0, answer = 0;
    for (const x of nums) {
        s += x;
        if (count.has(s - k)) answer += count.get(s - k);    // lookup before record
        count.set(s, (count.get(s) || 0) + 1);
    }
    return answer;
}

module.exports = { subarraySum };
