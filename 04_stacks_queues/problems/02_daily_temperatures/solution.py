# Daily Temperatures - O(n) time, O(n) space
# Monotonic decreasing stack of indices. Pop and resolve when a warmer day appears.

from typing import List


class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        n = len(temperatures)
        answer = [0] * n
        stack: list[int] = []                       # indices, values decreasing
        for i, t in enumerate(temperatures):
            while stack and temperatures[stack[-1]] < t:
                j = stack.pop()
                answer[j] = i - j
            stack.append(i)
        return answer
