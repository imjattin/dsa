// Merge Intervals - O(n log n) time, O(n) space
// Sort by start, then sweep. Overlap iff cur.start <= last.end.

#include <vector>
#include <algorithm>

class Solution {
public:
    std::vector<std::vector<int>> merge(std::vector<std::vector<int>>& intervals) {
        std::sort(intervals.begin(), intervals.end(),
                  [](auto& a, auto& b) { return a[0] < b[0]; });
        std::vector<std::vector<int>> result;
        for (auto& it : intervals) {
            if (!result.empty() && it[0] <= result.back()[1]) {
                result.back()[1] = std::max(result.back()[1], it[1]);
            } else {
                result.push_back(it);
            }
        }
        return result;
    }
};
