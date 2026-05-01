// Container With Most Water — O(n) time, O(1) space
// Approach: opposite-ends two pointers; record area, advance the shorter side (it is dominated).
// Invariant: best ≥ best container using any pair we've already discarded.
// Why O(n): one pointer moves per iteration; monovariant (right − left) drops by 1; ≤ n iterations.
// Library: std::min/std::max (function templates from <algorithm>; expands to one compare + cmov; O(1)).
// See: README.md · ../../notes/02_two_pointers.md

#include <vector>
#include <algorithm>

class Solution {
public:
    int maxArea(std::vector<int>& height) {
        int left = 0, right = (int)height.size() - 1;
        int best = 0;
        while (left < right) {
            int h = std::min(height[left], height[right]);
            best = std::max(best, h * (right - left));
            if (height[left] < height[right]) ++left;       // discard shorter
            else --right;
        }
        return best;
    }
};
