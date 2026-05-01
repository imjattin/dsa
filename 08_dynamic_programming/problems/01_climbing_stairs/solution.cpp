// Climbing Stairs - O(n) time, O(1) space
// f(i) = f(i-1) + f(i-2). Track last two values.

class Solution {
public:
    int climbStairs(int n) {
        int a = 1, b = 1;       // f(0), f(1)
        for (int i = 2; i <= n; ++i) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
};
