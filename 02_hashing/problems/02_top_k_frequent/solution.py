# Top K Frequent Elements - O(n) time, O(n) space using bucket sort
# Frequencies are bounded by n, so we can index buckets directly.

from typing import List
from collections import Counter


class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        freq = Counter(nums)
        buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
        for val, f in freq.items():
            buckets[f].append(val)

        result: list[int] = []
        for f in range(len(buckets) - 1, 0, -1):
            for val in buckets[f]:
                result.append(val)
                if len(result) == k:
                    return result
        return result
