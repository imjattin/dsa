// Longest Increasing Subsequence - O(n log n) time, O(n) space
// Patience sort: tails[k] = smallest possible tail of an increasing subseq of length k+1.

/**
 * @param {number[]} nums
 * @return {number}
 */
function lengthOfLIS(nums) {
    const tails = [];
    for (const x of nums) {
        // bisect_left
        let lo = 0, hi = tails.length;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (tails[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        if (lo === tails.length) tails.push(x);
        else tails[lo] = x;
    }
    return tails.length;
}

module.exports = { lengthOfLIS };
