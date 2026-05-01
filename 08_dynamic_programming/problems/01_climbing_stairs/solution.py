# Climbing Stairs - O(n) time, O(1) space
# f(i) = f(i-1) + f(i-2). Track last two values.


class Solution:
    def climbStairs(self, n: int) -> int:
        a, b = 1, 1                 # f(0), f(1)
        for _ in range(2, n + 1):
            a, b = b, a + b
        return b
