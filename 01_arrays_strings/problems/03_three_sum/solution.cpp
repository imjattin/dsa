// 3Sum — O(n^2) time, O(1) extra space (excluding output)
// Approach: sort, then for each i, two-pointer the suffix for sum = -nums[i]; skip duplicates.
// Invariant: outer — every triplet with first-value in nums[0..i) has been considered.
//            inner — answer (if any for current target) is in nums[left..right] (sorted).
// Why O(n^2): O(n log n) sort + n outer iterations × O(n) inner two-pointer.
// Library: std::sort (introsort: median-of-3 quicksort, falls to heapsort at depth 2 log n; O(n log n) worst, unstable).
// See: README.md · ../../notes/02_two_pointers.md

#include <vector>
#include <algorithm>

class Solution {
public:
    std::vector<std::vector<int>> threeSum(std::vector<int>& nums) {
        std::vector<std::vector<int>> result;
        std::sort(nums.begin(), nums.end());
        int n = (int)nums.size();

        for (int i = 0; i < n - 2; ++i) {
            if (nums[i] > 0) break;                           // no triplet sums to 0 once smallest > 0
            if (i > 0 && nums[i] == nums[i - 1]) continue;    // skip value-duplicate first

            int left = i + 1, right = n - 1;
            int target = -nums[i];
            while (left < right) {
                int sum = nums[left] + nums[right];
                if (sum == target) {
                    result.push_back({nums[i], nums[left], nums[right]});
                    while (left < right && nums[left] == nums[left + 1]) ++left;
                    while (left < right && nums[right] == nums[right - 1]) --right;
                    ++left; --right;
                } else if (sum < target) {
                    ++left;
                } else {
                    --right;
                }
            }
        }
        return result;
    }
};
