# Subsets - O(2^n * n) time, O(n) recursion + output
# Backtracking with `start` index to avoid duplicates.

from typing import List


class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        result: List[List[int]] = []
        cur: List[int] = []

        def backtrack(start: int) -> None:
            result.append(cur[:])           # snapshot
            for i in range(start, len(nums)):
                cur.append(nums[i])
                backtrack(i + 1)
                cur.pop()

        backtrack(0)
        return result
