// Two Sum — O(n) time, O(n) space
// Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
// Invariant: at the top of iteration i, `seen` = {nums[j]: j for j in [0, i)}.
// Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected hash insert.
// Library: std::unordered_map (chained hash table; O(1) avg, O(n) worst on bad hash; iterator-invalidates on rehash).
// See: README.md · ../../notes/02_two_pointers.md · ../../../02_hashing/notes/01_how_hashing_works.md

#include <vector>
#include <unordered_map>

class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); ++i) {
            int complement = target - nums[i];
            auto it = seen.find(complement);          // lookup before insert — see README pitfall
            if (it != seen.end()) {
                return {it->second, i};
            }
            seen[nums[i]] = i;
        }
        return {};                                    // unreachable on valid input
    }
};
