# Container With Most Water — O(n) time, O(1) space
# Approach: opposite-ends two pointers; record area, advance the shorter side (it is dominated).
# Invariant: best ≥ best container using any pair we've already discarded.
# Why O(n): one pointer moves per iteration; monovariant (right − left) drops by 1; ≤ n iterations.
# Library: min/max (CPython built-ins; for 2 args, single compiled comparison; O(1)).
# See: README.md · ../../notes/02_two_pointers.md

from typing import List


class Solution:
    def maxArea(self, height: List[int]) -> int:
        left, right = 0, len(height) - 1
        best = 0
        while left < right:
            h = min(height[left], height[right])
            best = max(best, h * (right - left))
            if height[left] < height[right]:    # discard shorter — it is dominated
                left += 1
            else:
                right -= 1
        return best
