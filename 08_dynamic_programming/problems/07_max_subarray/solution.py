# Maximum Subarray (Kadane's) - O(n) time, O(1) space
# f(i) = max(nums[i], f(i-1) + nums[i]). Answer = max f(i).

from typing import List


class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        best = running = nums[0]
        for x in nums[1:]:
            running = max(x, running + x)
            best = max(best, running)
        return best
