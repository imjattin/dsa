# Next Greater Element II (Circular) - O(n) time, O(n) space
# Iterate 2n times with i % n. Push only during the first pass.

from typing import List


class Solution:
    def nextGreaterElements(self, nums: List[int]) -> List[int]:
        n = len(nums)
        res = [-1] * n
        stack: list[int] = []
        for i in range(2 * n):
            idx = i % n
            while stack and nums[stack[-1]] < nums[idx]:
                res[stack.pop()] = nums[idx]
            if i < n:
                stack.append(idx)
        return res
