# Longest Increasing Subsequence - O(n log n) time, O(n) space
# Patience sort: tails[k] = smallest possible tail of an increasing subseq of length k+1.

import bisect
from typing import List


class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        tails: list[int] = []
        for x in nums:
            idx = bisect.bisect_left(tails, x)
            if idx == len(tails):
                tails.append(x)
            else:
                tails[idx] = x
        return len(tails)
