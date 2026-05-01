# Jump Game - O(n) time, O(1) space
# Greedy: track farthest reachable. If i passes farthest, we're stuck.

from typing import List


class Solution:
    def canJump(self, nums: List[int]) -> bool:
        farthest = 0
        for i, x in enumerate(nums):
            if i > farthest:
                return False
            farthest = max(farthest, i + x)
        return True
