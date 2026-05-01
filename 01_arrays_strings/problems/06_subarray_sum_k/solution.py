# Subarray Sum Equals K — O(n) time, O(n) space
# Approach: prefix sums + hash; for each running prefix s, count earlier prefixes equal to s−k.
# Invariant: count[v] = #{l ∈ [0, r] : P[l] = v} at the top of iteration r.
# Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected insert.
# Library: defaultdict(int) (CPython dict subclass; auto-init missing keys to 0; O(1) avg get/set).
# See: README.md · ../../notes/04_prefix_sums.md · ../../../02_hashing/notes/01_how_hashing_works.md

from typing import List
from collections import defaultdict


class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        count = defaultdict(int)
        count[0] = 1                            # seed: empty-prefix sum = 0, occurs once
        s = 0
        answer = 0
        for x in nums:
            s += x
            answer += count[s - k]              # lookup before record (k = 0 case)
            count[s] += 1
        return answer
