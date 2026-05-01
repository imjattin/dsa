// Next Greater Element II (Circular) - O(n) time, O(n) space
// Iterate 2n times with i % n. Push only during the first pass.

#include <vector>

class Solution {
public:
    std::vector<int> nextGreaterElements(std::vector<int>& nums) {
        int n = (int)nums.size();
        std::vector<int> res(n, -1);
        std::vector<int> stack;
        for (int i = 0; i < 2 * n; ++i) {
            int idx = i % n;
            while (!stack.empty() && nums[stack.back()] < nums[idx]) {
                res[stack.back()] = nums[idx];
                stack.pop_back();
            }
            if (i < n) stack.push_back(idx);
        }
        return res;
    }
};
