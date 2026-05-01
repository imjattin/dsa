// Counting Bits - O(n) time, O(n) space
// f[i] = f[i >> 1] + (i & 1).

#include <vector>

class Solution {
public:
    std::vector<int> countBits(int n) {
        std::vector<int> f(n + 1, 0);
        for (int i = 1; i <= n; ++i) {
            f[i] = f[i >> 1] + (i & 1);
        }
        return f;
    }
};
