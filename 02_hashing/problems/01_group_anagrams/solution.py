# Group Anagrams - O(n * k) time, O(n * k) space
# Key = tuple of letter counts. Anagrams have identical count tuples.

from typing import List
from collections import defaultdict


class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups: dict[tuple, List[str]] = defaultdict(list)
        for s in strs:
            counts = [0] * 26
            for c in s:
                counts[ord(c) - ord('a')] += 1
            groups[tuple(counts)].append(s)
        return list(groups.values())
