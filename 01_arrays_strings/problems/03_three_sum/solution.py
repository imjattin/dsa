# 3Sum — O(n^2) time, O(1) extra space (excluding output)
# Approach: sort, then for each i, two-pointer the suffix for sum = -nums[i]; skip duplicates.
# Invariant: outer — every triplet with first-value in nums[0..i) has been considered.
#            inner — answer (if any for current target) is in nums[left..right] (sorted).
# Why O(n^2): O(n log n) sort + n outer iterations × O(n) inner two-pointer.
# Library: list.sort (Timsort: stable hybrid merge+insertion; O(n log n) worst, O(n) on run-rich input).
# See: README.md · ../../notes/02_two_pointers.md

from typing import List


class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        nums.sort()
        n = len(nums)
        result: List[List[int]] = []

        for i in range(n - 2):
            if nums[i] > 0:
                break                                       # all later sums positive
            if i > 0 and nums[i] == nums[i - 1]:
                continue                                    # skip value-duplicate first

            left, right = i + 1, n - 1
            target = -nums[i]
            while left < right:
                s = nums[left] + nums[right]
                if s == target:
                    result.append([nums[i], nums[left], nums[right]])
                    while left < right and nums[left] == nums[left + 1]:
                        left += 1
                    while left < right and nums[right] == nums[right - 1]:
                        right -= 1
                    left += 1
                    right -= 1
                elif s < target:
                    left += 1
                else:
                    right -= 1
        return result
