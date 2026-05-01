// Permutations - O(n * n!) time, O(n) extra space
// Backtracking: track "used" indices, try each unused.

#include <vector>

class Solution {
    void backtrack(std::vector<int>& nums, std::vector<bool>& used,
                   std::vector<int>& cur,
                   std::vector<std::vector<int>>& result) {
        if ((int)cur.size() == (int)nums.size()) {
            result.push_back(cur);
            return;
        }
        for (int i = 0; i < (int)nums.size(); ++i) {
            if (used[i]) continue;
            used[i] = true;
            cur.push_back(nums[i]);
            backtrack(nums, used, cur, result);
            cur.pop_back();
            used[i] = false;
        }
    }

public:
    std::vector<std::vector<int>> permute(std::vector<int>& nums) {
        std::vector<std::vector<int>> result;
        std::vector<int> cur;
        std::vector<bool> used(nums.size(), false);
        backtrack(nums, used, cur, result);
        return result;
    }
};
