# Two Sum — O(n) time, O(n) space
# Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
# Invariant: at the top of iteration i, `seen` = {nums[j]: j for j in [0, i)}.
# Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected hash insert.
# Library: dict (CPython open-addressing hash table with random seed; O(1) avg get/set, O(n) worst case under collisions).
# See: README.md · ../../notes/02_two_pointers.md · ../../../02_hashing/notes/01_how_hashing_works.md

from typing import List


class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen: dict[int, int] = {}
        for i, x in enumerate(nums):
            complement = target - x
            if complement in seen:        # lookup before insert — see README pitfall
                return [seen[complement], i]
            seen[x] = i
        return []                         # unreachable on valid input
