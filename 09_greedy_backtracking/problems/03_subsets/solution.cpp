// Subsets - O(2^n * n) time, O(n) recursion + output
// Backtracking with `start` index to avoid duplicates.

#include <vector>

class Solution {
    void backtrack(std::vector<int>& nums, int start,
                   std::vector<int>& cur,
                   std::vector<std::vector<int>>& result) {
        result.push_back(cur);
        for (int i = start; i < (int)nums.size(); ++i) {
            cur.push_back(nums[i]);
            backtrack(nums, i + 1, cur, result);
            cur.pop_back();
        }
    }

public:
    std::vector<std::vector<int>> subsets(std::vector<int>& nums) {
        std::vector<std::vector<int>> result;
        std::vector<int> cur;
        backtrack(nums, 0, cur, result);
        return result;
    }
};
