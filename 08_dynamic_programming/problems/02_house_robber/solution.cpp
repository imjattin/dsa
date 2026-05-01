// House Robber - O(n) time, O(1) space
// f(i) = max(f(i-1), f(i-2) + nums[i]). Roll to two variables.

#include <vector>
#include <algorithm>

class Solution {
public:
    int rob(std::vector<int>& nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = std::max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
};
