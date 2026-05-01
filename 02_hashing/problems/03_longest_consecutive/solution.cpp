// Longest Consecutive Sequence - O(n) time, O(n) space
// Use a set; only start counting at sequence-starts (v with v-1 not in set).

#include <vector>
#include <unordered_set>
#include <algorithm>

class Solution {
public:
    int longestConsecutive(std::vector<int>& nums) {
        std::unordered_set<int> s(nums.begin(), nums.end());
        int best = 0;
        for (int v : s) {
            if (s.count(v - 1)) continue;       // not a sequence-start
            int len = 1;
            int cur = v;
            while (s.count(cur + 1)) {
                ++cur;
                ++len;
            }
            best = std::max(best, len);
        }
        return best;
    }
};
