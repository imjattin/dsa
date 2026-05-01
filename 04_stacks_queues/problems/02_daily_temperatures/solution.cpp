// Daily Temperatures - O(n) time, O(n) space
// Monotonic decreasing stack of indices. Pop and resolve when a warmer day appears.

#include <vector>

class Solution {
public:
    std::vector<int> dailyTemperatures(std::vector<int>& temps) {
        int n = (int)temps.size();
        std::vector<int> answer(n, 0);
        std::vector<int> stack;                 // indices, values decreasing
        for (int i = 0; i < n; ++i) {
            while (!stack.empty() && temps[stack.back()] < temps[i]) {
                int j = stack.back();
                stack.pop_back();
                answer[j] = i - j;
            }
            stack.push_back(i);
        }
        return answer;
    }
};
