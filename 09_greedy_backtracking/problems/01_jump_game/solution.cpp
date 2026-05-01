// Jump Game - O(n) time, O(1) space
// Greedy: track farthest reachable. If i passes farthest, we're stuck.

#include <vector>
#include <algorithm>

class Solution {
public:
    bool canJump(std::vector<int>& nums) {
        int farthest = 0;
        for (int i = 0; i < (int)nums.size(); ++i) {
            if (i > farthest) return false;
            farthest = std::max(farthest, i + nums[i]);
        }
        return true;
    }
};
