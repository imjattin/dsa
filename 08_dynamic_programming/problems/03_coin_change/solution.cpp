// Coin Change - O(amount * coins) time, O(amount) space
// Unbounded knapsack: f[a] = min coins to make a. f[a] = 1 + min(f[a-c] for c in coins).

#include <vector>
#include <algorithm>
#include <climits>

class Solution {
public:
    int coinChange(std::vector<int>& coins, int amount) {
        const int INF = amount + 1;                 // safe sentinel (≥ any real answer)
        std::vector<int> f(amount + 1, INF);
        f[0] = 0;
        for (int a = 1; a <= amount; ++a) {
            for (int c : coins) {
                if (c <= a) f[a] = std::min(f[a], f[a - c] + 1);
            }
        }
        return f[amount] >= INF ? -1 : f[amount];
    }
};
