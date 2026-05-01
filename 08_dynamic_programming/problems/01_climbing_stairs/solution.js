// Climbing Stairs - O(n) time, O(1) space
// f(i) = f(i-1) + f(i-2). Track last two values.

/**
 * @param {number} n
 * @return {number}
 */
function climbStairs(n) {
    let a = 1, b = 1;
    for (let i = 2; i <= n; i++) {
        const c = a + b;
        a = b;
        b = c;
    }
    return b;
}

module.exports = { climbStairs };
