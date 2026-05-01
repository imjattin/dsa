// Maximum Subarray (Kadane's) - O(n) time, O(1) space
// f(i) = max(nums[i], f(i-1) + nums[i]). Answer = max f(i).

#include <vector>
#include <algorithm>

class Solution {
public:
    int maxSubArray(std::vector<int>& nums) {
        int best = nums[0];
        int running = nums[0];
        for (int i = 1; i < (int)nums.size(); ++i) {
            running = std::max(nums[i], running + nums[i]);
            best = std::max(best, running);
        }
        return best;
    }
};
