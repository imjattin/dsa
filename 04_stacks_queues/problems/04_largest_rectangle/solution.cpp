// Largest Rectangle in Histogram - O(n) time, O(n) space
// Monotonic increasing stack of indices, with a 0-sentinel to flush the stack.

#include <vector>
#include <algorithm>

class Solution {
public:
    int largestRectangleArea(std::vector<int>& heights) {
        std::vector<int> h(heights);
        h.push_back(0);                                     // sentinel
        std::vector<int> stack;
        int best = 0;
        for (int i = 0; i < (int)h.size(); ++i) {
            while (!stack.empty() && h[stack.back()] > h[i]) {
                int top = stack.back();
                stack.pop_back();
                int left = stack.empty() ? -1 : stack.back();
                int width = i - left - 1;
                best = std::max(best, h[top] * width);
            }
            stack.push_back(i);
        }
        return best;
    }
};
