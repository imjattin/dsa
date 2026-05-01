# Largest Rectangle in Histogram - O(n) time, O(n) space
# Monotonic increasing stack of indices, with a 0-sentinel to flush the stack.

from typing import List


class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        h = heights + [0]                                   # sentinel
        stack: list[int] = []
        best = 0
        for i, x in enumerate(h):
            while stack and h[stack[-1]] > x:
                top = stack.pop()
                left = stack[-1] if stack else -1
                width = i - left - 1
                best = max(best, h[top] * width)
            stack.append(i)
        return best
