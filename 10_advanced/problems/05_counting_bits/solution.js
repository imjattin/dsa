// Counting Bits - O(n) time, O(n) space
// f[i] = f[i >> 1] + (i & 1).

/**
 * @param {number} n
 * @return {number[]}
 */
function countBits(n) {
    const f = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
        f[i] = f[i >> 1] + (i & 1);
    }
    return f;
}

module.exports = { countBits };
