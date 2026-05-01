# Longest Consecutive Sequence - O(n) time, O(n) space
# Use a set; only start counting at sequence-starts (v with v-1 not in set).

from typing import List


class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        s = set(nums)
        best = 0
        for v in s:
            if v - 1 in s:
                continue                        # not a sequence-start
            length = 1
            cur = v
            while cur + 1 in s:
                cur += 1
                length += 1
            best = max(best, length)
        return best
