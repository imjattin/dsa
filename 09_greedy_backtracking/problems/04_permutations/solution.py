# Permutations - O(n * n!) time, O(n) extra space
# Backtracking: track "used" indices, try each unused.

from typing import List


class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        result: List[List[int]] = []
        cur: List[int] = []
        used = [False] * len(nums)

        def backtrack() -> None:
            if len(cur) == len(nums):
                result.append(cur[:])
                return
            for i in range(len(nums)):
                if used[i]:
                    continue
                used[i] = True
                cur.append(nums[i])
                backtrack()
                cur.pop()
                used[i] = False

        backtrack()
        return result
