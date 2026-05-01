// Coin Change - O(amount * coins) time, O(amount) space
// Unbounded knapsack: f[a] = min coins to make a.

/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
function coinChange(coins, amount) {
    const INF = amount + 1;
    const f = new Array(amount + 1).fill(INF);
    f[0] = 0;
    for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
            if (c <= a && f[a - c] + 1 < f[a]) {
                f[a] = f[a - c] + 1;
            }
        }
    }
    return f[amount] >= INF ? -1 : f[amount];
}

module.exports = { coinChange };
