# Trapping Rain Water — O(n) time, O(1) space
# Approach: opposite-ends two pointers with running maxes; process the side whose max is the bottleneck.
# Invariant: cols outside [left, right] credited correctly; left_max = max(h[0..left−1]); right_max = max(h[right+1..]).
# Why O(n): one pointer moves per iteration; monovariant (right − left) drops by 1; ≤ n iterations.
# Library: none — only primitive arithmetic and comparison.
# See: README.md · ../../notes/02_two_pointers.md

from typing import List


class Solution:
    def trap(self, height: List[int]) -> int:
        left, right = 0, len(height) - 1
        left_max = right_max = 0
        water = 0
        while left < right:
            if height[left] < height[right]:
                if height[left] >= left_max:
                    left_max = height[left]
                else:
                    water += left_max - height[left]
                left += 1
            else:
                if height[right] >= right_max:
                    right_max = height[right]
                else:
                    water += right_max - height[right]
                right -= 1
        return water
