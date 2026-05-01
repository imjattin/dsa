# Coin Change - O(amount * coins) time, O(amount) space
# Unbounded knapsack: f[a] = min coins to make a.

from typing import List


class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        INF = amount + 1
        f = [INF] * (amount + 1)
        f[0] = 0
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a and f[a - c] + 1 < f[a]:
                    f[a] = f[a - c] + 1
        return -1 if f[amount] >= INF else f[amount]
